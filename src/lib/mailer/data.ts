import "server-only";
import { and, asc, count, desc, eq, ilike, inArray, isNotNull, or, sql, type SQL } from "drizzle-orm";
import { absoluteUrl } from "@/config/site";
import { getDb } from "../db";
import { mailerCampaigns, mailerContacts, mailerSends, mailerSuppressions } from "../db/schema";
import { mailerConfig } from "../env";
import { customFieldKeys, parseAudience, tagCounts } from "./audience";
import { SAMPLE_VARS } from "./merge";
import { renderEmail, type RenderedEmail } from "./render";
import { sentTodayCount } from "./runner";
import { getMailerSettings, mailerBrand, mailerEnvStatus, mailerFooter, type MailerSettingsView } from "./settings";
import { capSchedule, capToday } from "./warmup";

/** Read side of /admin/mailer. The pages check the owner before calling these. */

export const MAILER_PAGE_SIZE = 50;

const pages = (total: number) => Math.max(1, Math.ceil(total / MAILER_PAGE_SIZE));
const like = (q: string) => `%${q.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;

export async function getCampaignList() {
  const db = await getDb();
  const [campaigns, [contacts], [suppressed], settings] = await Promise.all([
    db.select().from(mailerCampaigns).orderBy(desc(mailerCampaigns.updatedAt)).limit(200),
    db.select({ n: count() }).from(mailerContacts),
    db.select({ n: count() }).from(mailerSuppressions),
    getMailerSettings(db),
  ]);
  return {
    campaigns,
    contacts: Number(contacts?.n ?? 0),
    suppressed: Number(suppressed?.n ?? 0),
    settings,
    env: mailerEnvStatus(),
  };
}

export async function getCampaign(id: string) {
  const db = await getDb();
  const [row] = await db.select().from(mailerCampaigns).where(eq(mailerCampaigns.id, id)).limit(1);
  return row ? { ...row, audience: parseAudience(row.audience) } : null;
}

/** The email as sent, filled in with sample values (each person sees their own name and fields). */
export async function renderCampaignPreview(
  c: { subject: string; preheader: string | null; bodyHtml: string },
  settings?: MailerSettingsView,
): Promise<RenderedEmail> {
  return renderEmail({
    subject: c.subject,
    preheader: c.preheader,
    bodyHtml: c.bodyHtml,
    vars: SAMPLE_VARS,
    brand: mailerBrand(),
    footer: mailerFooter(settings ?? (await getMailerSettings())),
    unsubscribeUrl: "#unsubscribe",
  });
}

/** Everything the campaign editor needs besides the campaign itself. */
export async function getEditorData() {
  const db = await getDb();
  const now = new Date();
  const [tags, fields, settings, sentToday] = await Promise.all([
    tagCounts(db),
    customFieldKeys(db),
    getMailerSettings(db),
    sentTodayCount(now, db),
  ]);
  return {
    tags,
    fields,
    brand: mailerBrand(),
    footer: mailerFooter(settings),
    sender: { name: settings.fromName, email: settings.fromEmail },
    env: mailerEnvStatus(),
    paused: settings.paused,
    capToday: capToday(settings, now),
    sentToday,
    schedule: capSchedule(settings, now, 30).map((d) => d.cap),
  };
}

export const SEND_FILTERS = {
  all: "Everyone",
  sent: "Sent",
  delivered: "Delivered",
  opened: "Opened",
  clicked: "Clicked",
  waiting: "Waiting",
  failed: "Failed",
  skipped: "Skipped",
  bounced: "Bounced",
  complained: "Spam",
} as const;
export type SendFilter = keyof typeof SEND_FILTERS;

function sendFilter(f: SendFilter): SQL | undefined {
  switch (f) {
    case "sent":
      return eq(mailerSends.status, "sent");
    case "delivered":
      return isNotNull(mailerSends.deliveredAt);
    case "opened":
      return isNotNull(mailerSends.openedAt);
    case "clicked":
      return isNotNull(mailerSends.clickedAt);
    case "waiting":
      return inArray(mailerSends.status, ["pending", "sending"]);
    case "failed":
      return eq(mailerSends.status, "failed");
    case "skipped":
      return eq(mailerSends.status, "skipped");
    case "bounced":
      return isNotNull(mailerSends.bouncedAt);
    case "complained":
      return isNotNull(mailerSends.complainedAt);
    default:
      return undefined;
  }
}

export async function getCampaignSends(campaignId: string, opts: { filter: SendFilter; q?: string; page: number }) {
  const db = await getDb();
  const where = and(
    eq(mailerSends.campaignId, campaignId),
    sendFilter(opts.filter),
    opts.q ? ilike(mailerSends.email, like(opts.q.toLowerCase())) : undefined,
  );
  const [rows, [total], [waiting]] = await Promise.all([
    db
      .select()
      .from(mailerSends)
      .where(where)
      .orderBy(sql`${mailerSends.sentAt} desc nulls last`, asc(mailerSends.email))
      .limit(MAILER_PAGE_SIZE)
      .offset((opts.page - 1) * MAILER_PAGE_SIZE),
    db.select({ n: count() }).from(mailerSends).where(where),
    db
      .select({ n: count() })
      .from(mailerSends)
      .where(and(eq(mailerSends.campaignId, campaignId), inArray(mailerSends.status, ["pending", "sending"]))),
  ]);
  const n = Number(total?.n ?? 0);
  return { rows, total: n, pageCount: pages(n), waiting: Number(waiting?.n ?? 0) };
}

export async function getContactsPage(opts: { q?: string; tag?: string; page: number }) {
  const db = await getDb();
  const q = opts.q?.trim();
  const where = and(
    opts.tag ? sql`${opts.tag} = any(${mailerContacts.tags})` : undefined,
    q
      ? or(
          ilike(mailerContacts.email, like(q.toLowerCase())),
          ilike(mailerContacts.name, like(q)),
          ilike(mailerContacts.company, like(q)),
          ilike(mailerContacts.city, like(q)),
        )
      : undefined,
  );
  const [rows, [total], [all], tags] = await Promise.all([
    db
      .select({
        id: mailerContacts.id,
        email: mailerContacts.email,
        name: mailerContacts.name,
        company: mailerContacts.company,
        city: mailerContacts.city,
        tags: mailerContacts.tags,
        fields: mailerContacts.fields,
        source: mailerContacts.source,
        createdAt: mailerContacts.createdAt,
        suppressed: mailerSuppressions.reason,
      })
      .from(mailerContacts)
      .leftJoin(mailerSuppressions, eq(mailerSuppressions.email, mailerContacts.email))
      .where(where)
      .orderBy(desc(mailerContacts.createdAt), asc(mailerContacts.email))
      .limit(MAILER_PAGE_SIZE)
      .offset((opts.page - 1) * MAILER_PAGE_SIZE),
    db.select({ n: count() }).from(mailerContacts).where(where),
    db.select({ n: count() }).from(mailerContacts),
    tagCounts(db),
  ]);
  const n = Number(total?.n ?? 0);
  return { rows, total: n, pageCount: pages(n), all: Number(all?.n ?? 0), tags };
}

export async function getSendingPage() {
  const db = await getDb();
  const now = new Date();
  const [settings, sentToday] = await Promise.all([getMailerSettings(db), sentTodayCount(now, db)]);
  const secret = mailerConfig().webhookSecret;
  return {
    settings,
    env: mailerEnvStatus(),
    footer: mailerFooter(settings),
    capToday: capToday(settings, now),
    sentToday,
    schedule: capSchedule(settings, now, 14),
    // The URL holds the secret; only the owner sees this page.
    webhookUrl: secret ? absoluteUrl(`/api/mailer/webhook/${secret}`) : null,
    cronUrl: absoluteUrl("/api/cron/mailer"),
    // It runs every 10 minutes; half an hour without a run means the crontab isn't working.
    workerStale: !settings.lastRunAt || now.getTime() - settings.lastRunAt.getTime() > 30 * 60_000,
  };
}

export const SUPPRESSION_REASONS = {
  unsubscribed: "Unsubscribed",
  bounced: "Bounced",
  complained: "Marked as spam",
  manual: "Added by hand",
} as const;

export async function getSuppressionPage(opts: { q?: string; reason?: string; page: number }) {
  const db = await getDb();
  const where = and(
    opts.q ? ilike(mailerSuppressions.email, like(opts.q.toLowerCase())) : undefined,
    opts.reason && opts.reason in SUPPRESSION_REASONS
      ? eq(mailerSuppressions.reason, opts.reason as keyof typeof SUPPRESSION_REASONS)
      : undefined,
  );
  const [rows, [total], byReason] = await Promise.all([
    db
      .select({
        email: mailerSuppressions.email,
        reason: mailerSuppressions.reason,
        note: mailerSuppressions.note,
        createdBy: mailerSuppressions.createdBy,
        createdAt: mailerSuppressions.createdAt,
        campaignName: mailerCampaigns.name,
      })
      .from(mailerSuppressions)
      .leftJoin(mailerCampaigns, eq(mailerCampaigns.id, mailerSuppressions.campaignId))
      .where(where)
      .orderBy(desc(mailerSuppressions.createdAt))
      .limit(MAILER_PAGE_SIZE)
      .offset((opts.page - 1) * MAILER_PAGE_SIZE),
    db.select({ n: count() }).from(mailerSuppressions).where(where),
    db
      .select({ reason: mailerSuppressions.reason, n: count() })
      .from(mailerSuppressions)
      .groupBy(mailerSuppressions.reason),
  ]);
  const n = Number(total?.n ?? 0);
  return {
    rows,
    total: n,
    pageCount: pages(n),
    byReason: Object.fromEntries(byReason.map((r) => [r.reason, Number(r.n)])) as Record<string, number>,
  };
}
