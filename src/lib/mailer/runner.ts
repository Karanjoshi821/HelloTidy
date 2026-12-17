import "server-only";
import { and, asc, count, eq, gte, inArray, isNull, lt, lte, sql } from "drizzle-orm";
import { getDb, type Executor } from "../db";
import { mailerCampaigns, mailerSends, mailerSettings, type MailerCampaign } from "../db/schema";
import { UserError } from "../orders/errors";
import { refreshCampaignCounts } from "./audience";
import { sendBrevoEmail, type OutgoingEmail } from "./brevo";
import { startCampaign } from "./campaigns";
import { contactVars, type MergeVars } from "./merge";
import { renderEmail } from "./render";
import { getMailerSettings, mailerBrand, mailerEnvStatus, mailerFooter, type MailerSettingsView } from "./settings";
import { suppressedSet, unsubscribeOneClickUrl, unsubscribePageUrl } from "./suppression";
import { allowanceThisRun, capToday, istClock, istDayStartOf, inSendWindow } from "./warmup";

/*
 * The mailer's worker, called every 10 minutes by a crontab on the server
 * (POST /api/cron/mailer). Each run:
 *   1. starts scheduled campaigns whose time has come (queues their sends),
 *   2. puts rows stuck in "sending" for 10 minutes back in the queue,
 *   3. sends, one email at a time, within the warm-up allowance (today's
 *      limit, the India-time sending window, spread across the day),
 *   4. closes campaigns with nothing left waiting.
 * Rows are claimed with FOR UPDATE SKIP LOCKED, so two overlapping runs never
 * send the same email.
 */

export const MAX_ATTEMPTS = 3;
const STUCK_MS = 10 * 60_000;
/** Wait before try 2 and try 3 after a temporary failure. */
export const BACKOFF_MS = [2 * 60_000, 15 * 60_000];
/** Stop starting new sends after this long, so the request finishes in time. */
const BUDGET_MS = 50_000;
const CLAIM_MAX = 50;

export interface MailerRunSummary {
  configured: boolean;
  missing?: string[];
  paused: boolean;
  inWindow: boolean;
  started: number;
  sent: number;
  failed: number;
  retrying: number;
  skipped: number;
  finished: number;
  capToday: number;
  sentToday: number;
  allowedThisRun: number;
}

type ClaimedRow = { id: string; email: string; name: string | null; vars: unknown; attempts: number };

type CampaignContent = Pick<MailerCampaign, "id" | "subject" | "preheader" | "bodyHtml">;

/** The email for one person: rendered, with one-click unsubscribe headers. */
export function buildEmail(
  campaign: CampaignContent,
  settings: MailerSettingsView,
  to: { email: string; name?: string | null },
  vars: MergeVars,
  tag: string = campaign.id,
): OutgoingEmail {
  const footer = mailerFooter(settings);
  const rendered = renderEmail({
    subject: campaign.subject,
    preheader: campaign.preheader,
    bodyHtml: campaign.bodyHtml,
    vars,
    brand: mailerBrand(),
    footer,
    unsubscribeUrl: unsubscribePageUrl(to.email),
  });
  return {
    sender: { name: settings.fromName, email: settings.fromEmail },
    to: { email: to.email, name: to.name?.trim() || undefined },
    replyTo: settings.replyTo || null,
    subject: rendered.subject,
    html: rendered.html,
    text: rendered.text,
    headers: {
      "List-Unsubscribe": `<${unsubscribeOneClickUrl(to.email)}>, <mailto:${footer.contactEmail}?subject=unsubscribe>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
    tags: [tag],
  };
}

function rowsOf<T>(result: unknown): T[] {
  return ((result as { rows?: T[] }).rows ?? []) as T[];
}

async function claim(db: Executor, campaignId: string, limit: number, now: Date): Promise<ClaimedRow[]> {
  const at = now.toISOString();
  const result = await db.execute(sql`
    UPDATE mailer_sends SET status = 'sending', claimed_at = ${at}::timestamptz, attempts = attempts + 1
    WHERE id IN (
      SELECT id FROM mailer_sends
      WHERE campaign_id = ${campaignId} AND status = 'pending' AND next_attempt_at <= ${at}::timestamptz
      ORDER BY created_at, id
      LIMIT ${limit}
      FOR UPDATE SKIP LOCKED
    )
    RETURNING id, email, name, vars, attempts`);
  return rowsOf<ClaimedRow>(result).map((r) => ({ ...r, attempts: Number(r.attempts) }));
}

/** Emails sent since the start of today, India time. */
export async function sentTodayCount(now: Date, db?: Executor): Promise<number> {
  const conn = db ?? (await getDb());
  const [row] = await conn
    .select({ n: count() })
    .from(mailerSends)
    .where(and(gte(mailerSends.sentAt, istDayStartOf(now)), lte(mailerSends.sentAt, now)));
  return Number(row?.n ?? 0);
}

async function heartbeat(db: Executor, now: Date, error: string | null) {
  await db
    .update(mailerSettings)
    .set({ lastRunAt: now, lastRunError: error?.slice(0, 500) ?? null })
    .where(eq(mailerSettings.id, "global"));
}

/** Records a failed run, so the Sending page shows it. */
export async function recordRunError(error: string): Promise<void> {
  await heartbeat(await getDb(), new Date(), error);
}

export async function runMailer(now = new Date()): Promise<MailerRunSummary> {
  const db = await getDb();
  const settings = await getMailerSettings(db);
  const env = mailerEnvStatus();
  const summary: MailerRunSummary = {
    configured: env.canSend,
    paused: settings.paused,
    inWindow: inSendWindow(settings, now),
    started: 0,
    sent: 0,
    failed: 0,
    retrying: 0,
    skipped: 0,
    finished: 0,
    capToday: capToday(settings, now),
    sentToday: 0,
    allowedThisRun: 0,
  };

  if (!env.canSend) {
    summary.missing = [!env.apiKey && "BREVO_API_KEY", !env.secret && "MAILER_SECRET"].filter(Boolean) as string[];
    await heartbeat(db, now, null);
    return summary;
  }
  if (settings.paused) {
    summary.sentToday = await sentTodayCount(now, db);
    await heartbeat(db, now, null);
    return summary;
  }

  // 1. Scheduled campaigns whose time has come.
  const due = await db
    .select({ id: mailerCampaigns.id })
    .from(mailerCampaigns)
    .where(and(eq(mailerCampaigns.status, "scheduled"), lte(mailerCampaigns.scheduledAt, now)));
  for (const c of due) {
    try {
      if (await startCampaign(c.id, { now, fromStatus: ["scheduled"] })) summary.started++;
    } catch (error) {
      if (!(error instanceof UserError)) throw error;
      // Not sendable any more (e.g. emptied): back to draft so the owner sees it.
      await db
        .update(mailerCampaigns)
        .set({ status: "draft", scheduledAt: null })
        .where(and(eq(mailerCampaigns.id, c.id), eq(mailerCampaigns.status, "scheduled")));
    }
  }

  // 2. Rows a crashed run left in "sending" go back in the queue.
  await db
    .update(mailerSends)
    .set({ status: "pending", claimedAt: null })
    .where(and(eq(mailerSends.status, "sending"), lt(mailerSends.claimedAt, new Date(now.getTime() - STUCK_MS))));

  // 3. Send within today's allowance, oldest campaign first.
  summary.sentToday = await sentTodayCount(now, db);
  let allowance = allowanceThisRun(settings, now, summary.sentToday);
  summary.allowedThisRun = allowance;
  const begin = Date.now();
  if (allowance > 0) {
    const live = await db
      .select()
      .from(mailerCampaigns)
      .where(eq(mailerCampaigns.status, "sending"))
      .orderBy(asc(mailerCampaigns.startedAt));
    for (const campaign of live) {
      while (allowance > 0 && Date.now() - begin < BUDGET_MS) {
        const rows = await claim(db, campaign.id, Math.min(allowance, CLAIM_MAX), now);
        if (rows.length === 0) break;
        if (!settings.warmupStartedOn) {
          // The warm-up starts with the first email that goes out.
          const ymd = istClock(now).ymd;
          await db
            .update(mailerSettings)
            .set({ warmupStartedOn: ymd })
            .where(and(eq(mailerSettings.id, "global"), isNull(mailerSettings.warmupStartedOn)));
          settings.warmupStartedOn = ymd;
        }
        // Someone may have unsubscribed since the campaign was queued.
        const off = await suppressedSet(
          rows.map((r) => r.email),
          db,
        );
        const skip = rows.filter((r) => off.has(r.email));
        if (skip.length) {
          await db
            .update(mailerSends)
            .set({ status: "skipped", error: "Unsubscribed before it was sent", claimedAt: null })
            .where(
              inArray(
                mailerSends.id,
                skip.map((r) => r.id),
              ),
            );
          summary.skipped += skip.length;
        }
        for (const r of rows) {
          if (off.has(r.email)) continue;
          const vars =
            r.vars && typeof r.vars === "object"
              ? (r.vars as MergeVars)
              : contactVars({ email: r.email, name: r.name });
          const outcome = await sendBrevoEmail(buildEmail(campaign, settings, { email: r.email, name: r.name }, vars));
          allowance--;
          if (outcome.ok) {
            summary.sent++;
            await db
              .update(mailerSends)
              .set({ status: "sent", providerMessageId: outcome.id, sentAt: now, error: null, claimedAt: null })
              .where(eq(mailerSends.id, r.id));
          } else if (outcome.transient && r.attempts < MAX_ATTEMPTS) {
            summary.retrying++;
            const wait = BACKOFF_MS[Math.min(r.attempts - 1, BACKOFF_MS.length - 1)];
            await db
              .update(mailerSends)
              .set({
                status: "pending",
                error: outcome.error,
                claimedAt: null,
                nextAttemptAt: new Date(now.getTime() + wait),
              })
              .where(eq(mailerSends.id, r.id));
          } else {
            summary.failed++;
            await db
              .update(mailerSends)
              .set({ status: "failed", error: outcome.error, claimedAt: null })
              .where(eq(mailerSends.id, r.id));
          }
        }
      }
      if (allowance <= 0 || Date.now() - begin >= BUDGET_MS) break;
    }
  }
  summary.sentToday += summary.sent;

  // 4. Close campaigns with nothing left waiting.
  const open = await db
    .select({ id: mailerCampaigns.id })
    .from(mailerCampaigns)
    .where(eq(mailerCampaigns.status, "sending"));
  for (const c of open) {
    const counts = await refreshCampaignCounts(c.id, db);
    if (counts.waiting > 0) continue;
    const closed = await db
      .update(mailerCampaigns)
      .set({ status: counts.sent === 0 && counts.failed > 0 ? "failed" : "sent", completedAt: now })
      .where(and(eq(mailerCampaigns.id, c.id), eq(mailerCampaigns.status, "sending")))
      .returning({ id: mailerCampaigns.id });
    summary.finished += closed.length;
  }

  await heartbeat(db, now, null);
  return summary;
}

/** A test of a campaign (or an unsaved draft) to one address, filled in with a contact's values or samples. */
export async function sendTestEmail(opts: {
  campaign: Omit<CampaignContent, "id">;
  to: string;
  vars: MergeVars;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const env = mailerEnvStatus();
  if (!env.canSend) {
    return { ok: false, error: "Add BREVO_API_KEY and MAILER_SECRET to the server first (see Sending)." };
  }
  const settings = await getMailerSettings();
  const email = buildEmail(
    { ...opts.campaign, id: "test", subject: `[Test] ${opts.campaign.subject}` },
    settings,
    { email: opts.to },
    opts.vars,
    "test",
  );
  const r = await sendBrevoEmail(email);
  return r.ok ? { ok: true } : { ok: false, error: r.error };
}
