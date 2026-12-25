import "server-only";
import { and, arrayOverlaps, asc, count, eq, gt, isNotNull, not, sql, type SQL } from "drizzle-orm";
import { z } from "zod";
import { getDb, type Executor } from "../db";
import { mailerCampaigns, mailerContacts, mailerSends, mailerSuppressions, type MailerAudience } from "../db/schema";
import { contactVars } from "./merge";

/*
 * Who a campaign goes to: all contacts, or contacts with any of some tags,
 * minus contacts with any excluded tag. The do-not-email list always wins.
 */

const tag = z.string().trim().min(1).max(40);

export const audienceSchema = z.object({
  tags: z.array(tag).max(50).default([]),
  excludeTags: z.array(tag).max(50).default([]),
});

export function parseAudience(raw: unknown): MailerAudience {
  const r = audienceSchema.safeParse(raw ?? {});
  return r.success ? r.data : { tags: [], excludeTags: [] };
}

export function audienceWhere(a: MailerAudience): SQL | undefined {
  const parts: SQL[] = [];
  if (a.tags.length) parts.push(arrayOverlaps(mailerContacts.tags, a.tags));
  if (a.excludeTags.length) parts.push(not(arrayOverlaps(mailerContacts.tags, a.excludeTags)));
  return parts.length ? and(...parts) : undefined;
}

/** How many contacts match, how many of those are on the do-not-email list, and so how many would get it. */
export async function countAudience(
  a: MailerAudience,
  db?: Executor,
): Promise<{ matched: number; suppressed: number; reachable: number }> {
  const conn = db ?? (await getDb());
  const [row] = await conn
    .select({ matched: count(), suppressed: count(mailerSuppressions.email) })
    .from(mailerContacts)
    .leftJoin(mailerSuppressions, eq(mailerSuppressions.email, mailerContacts.email))
    .where(audienceWhere(a));
  const matched = Number(row?.matched ?? 0);
  const suppressed = Number(row?.suppressed ?? 0);
  return { matched, suppressed, reachable: matched - suppressed };
}

const PAGE = 1000;

/**
 * Turns the audience into one send row per person, a page at a time.
 * Suppressed addresses get a "skipped" row, so the log shows why they didn't
 * get it. Safe to call twice: (campaign_id, email) is unique.
 */
export async function queueCampaignSends(
  campaignId: string,
  a: MailerAudience,
  now = new Date(),
  db?: Executor,
): Promise<{ queued: number; skipped: number }> {
  const conn = db ?? (await getDb());
  const filter = audienceWhere(a);
  let cursor: string | null = null;
  let queued = 0;
  let skipped = 0;
  for (;;) {
    const page: {
      id: string;
      email: string;
      name: string | null;
      company: string | null;
      city: string | null;
      fields: Record<string, string> | null;
      off: string | null;
    }[] = await conn
      .select({
        id: mailerContacts.id,
        email: mailerContacts.email,
        name: mailerContacts.name,
        company: mailerContacts.company,
        city: mailerContacts.city,
        fields: mailerContacts.fields,
        off: mailerSuppressions.email,
      })
      .from(mailerContacts)
      .leftJoin(mailerSuppressions, eq(mailerSuppressions.email, mailerContacts.email))
      .where(and(filter, cursor ? gt(mailerContacts.id, cursor) : undefined))
      .orderBy(asc(mailerContacts.id))
      .limit(PAGE);
    if (page.length === 0) break;
    cursor = page[page.length - 1].id;
    await conn
      .insert(mailerSends)
      .values(
        page.map((c) => {
          if (c.off) skipped++;
          else queued++;
          return {
            campaignId,
            contactId: c.id,
            email: c.email,
            name: c.name,
            vars: contactVars(c),
            status: c.off ? ("skipped" as const) : ("pending" as const),
            error: c.off ? "On the do-not-email list" : null,
            nextAttemptAt: now,
          };
        }),
      )
      .onConflictDoNothing();
    if (page.length < PAGE) break;
  }
  return { queued, skipped };
}

/** Recomputes a campaign's counts from its sends; `waiting` is what's still queued. */
export async function refreshCampaignCounts(campaignId: string, db?: Executor) {
  const conn = db ?? (await getDb());
  // One after the other: a transaction has a single connection.
  const byStatus = await conn
    .select({ status: mailerSends.status, n: count() })
    .from(mailerSends)
    .where(eq(mailerSends.campaignId, campaignId))
    .groupBy(mailerSends.status);
  const [events] = await conn
    .select({
      delivered: count(mailerSends.deliveredAt),
      bounced: count(mailerSends.bouncedAt),
      complained: count(mailerSends.complainedAt),
      opened: count(mailerSends.openedAt),
      clicked: count(mailerSends.clickedAt),
    })
    .from(mailerSends)
    .where(eq(mailerSends.campaignId, campaignId));
  const n = (s: string) => Number(byStatus.find((b) => b.status === s)?.n ?? 0);
  const counts = {
    total: byStatus.reduce((t, b) => t + Number(b.n), 0),
    sent: n("sent"),
    failed: n("failed"),
    skipped: n("skipped"),
    delivered: Number(events?.delivered ?? 0),
    bounced: Number(events?.bounced ?? 0),
    complained: Number(events?.complained ?? 0),
    opened: Number(events?.opened ?? 0),
    clicked: Number(events?.clicked ?? 0),
  };
  await conn.update(mailerCampaigns).set(counts).where(eq(mailerCampaigns.id, campaignId));
  return { ...counts, waiting: n("pending") + n("sending") };
}

/** Every tag in use, with how many contacts have it. */
export async function tagCounts(db?: Executor): Promise<{ tag: string; count: number }[]> {
  const conn = db ?? (await getDb());
  const t = sql<string>`t`;
  const rows = await conn
    .select({ tag: t, n: count() })
    .from(sql`${mailerContacts}, unnest(${mailerContacts.tags}) as t`)
    .groupBy(t)
    .orderBy(t);
  return rows.map((r) => ({ tag: r.tag, count: Number(r.n) }));
}

/** Extra spreadsheet fields that contacts have, for the editor's merge-field menu. */
export async function customFieldKeys(db?: Executor): Promise<string[]> {
  const conn = db ?? (await getDb());
  const k = sql<string>`jsonb_object_keys(${mailerContacts.fields})`;
  const rows = await conn
    .selectDistinct({ key: k })
    .from(mailerContacts)
    .where(and(isNotNull(mailerContacts.fields), sql`jsonb_typeof(${mailerContacts.fields}) = 'object'`))
    .limit(50);
  return rows.map((r) => r.key).sort();
}
