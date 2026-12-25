import "server-only";
import { and, asc, count, eq, gte, isNull, lt, lte, sql } from "drizzle-orm";
import { getDb, type Database, type Executor } from "../db";
import { mailerCampaigns, mailerSends, mailerSettings, type MailerCampaign } from "../db/schema";
import { UserError } from "../orders/errors";
import { refreshCampaignCounts } from "./audience";
import { PAUSED_ITSELF, pauseItself, troubleWithLastEmails } from "./auto-pause";
import { sendBrevoEmail, type OutgoingEmail, type SendProblem } from "./brevo";
import { startCampaign } from "./campaigns";
import { contactVars, type MergeVars } from "./merge";
import { renderEmail } from "./render";
import { getMailerSettings, mailerBrand, mailerEnvStatus, mailerFooter, type MailerSettingsView } from "./settings";
import { unsubscribeOneClickUrl, unsubscribePageUrl } from "./suppression";
import { allowanceThisRun, capToday, istClock, istDayStartOf, inSendWindow } from "./warmup";

/*
 * The mailer's worker, called every 10 minutes by a crontab on the server
 * (POST /api/cron/mailer). Each run:
 *   1. gives up on an email that a crashed run was sending: it may have gone out,
 *   2. pauses everything when too many of the last emails went wrong (auto-pause.ts),
 *   3. starts scheduled campaigns whose time has come (queues their sends),
 *   4. sends, one email at a time, within the warm-up allowance (today's
 *      limit, the India-time sending window, spread across the day),
 *   5. closes campaigns with nothing left waiting.
 * Nobody gets an email twice: each row is claimed right before it's sent, with
 * FOR UPDATE SKIP LOCKED, and one that may have gone out is never sent again.
 */

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

/** Tries for one email while Brevo is busy or down. */
export const MAX_ATTEMPTS = 10;
/** Wait before try 2, 3, ... 10: a bit over 3 days in all, so an outage doesn't use up the list. */
export const BACKOFF_MS = [
  10 * MINUTE,
  30 * MINUTE,
  HOUR,
  2 * HOUR,
  4 * HOUR,
  8 * HOUR,
  16 * HOUR,
  24 * HOUR,
  24 * HOUR,
];
/** A claim this old belongs to a run that crashed. */
const STUCK_MS = 10 * MINUTE;
/** On the row of an email that nobody can say went out or not. */
export const MAY_HAVE_BEEN_SENT = "May have been sent, so it isn't sent again.";
/** Stop starting new sends after this long, so the request finishes in time. */
const BUDGET_MS = 50_000;

export interface MailerRunSummary {
  configured: boolean;
  missing?: string[];
  paused: boolean;
  inWindow: boolean;
  started: number;
  sent: number;
  failed: number;
  /** No clear answer, so they may have been sent. */
  unsure: number;
  retrying: number;
  skipped: number;
  finished: number;
  capToday: number;
  sentToday: number;
  allowedThisRun: number;
  /** Why it stopped early or paused everything; the Sending page shows it. */
  problem?: string;
}

type ClaimedRow = {
  id: string;
  email: string;
  name: string | null;
  vars: unknown;
  attempts: number;
  /** On the do-not-email list by now. */
  off: boolean;
};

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

/** Takes a campaign's next email off the queue. One at a time, so a crash leaves only one in doubt. */
async function claimNext(db: Executor, campaignId: string, now: Date): Promise<ClaimedRow | undefined> {
  const at = now.toISOString();
  const result = await db.execute(sql`
    UPDATE mailer_sends SET status = 'sending', claimed_at = ${at}::timestamptz, attempts = attempts + 1
    WHERE id = (
      SELECT id FROM mailer_sends
      WHERE campaign_id = ${campaignId} AND status = 'pending' AND next_attempt_at <= ${at}::timestamptz
      ORDER BY created_at, id
      LIMIT 1
      FOR UPDATE SKIP LOCKED
    )
    RETURNING id, email, name, vars, attempts,
      EXISTS (SELECT 1 FROM mailer_suppressions s WHERE s.email = mailer_sends.email) AS off`);
  const [row] = rowsOf<ClaimedRow>(result);
  return row && { ...row, attempts: Number(row.attempts) };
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

/**
 * Says the worker ran, and what the Sending page shows about it. The reason it
 * paused itself stays there until someone resumes, whatever any other run says.
 */
async function heartbeat(db: Executor, now: Date, error: string | null) {
  const { paused, lastRunError } = mailerSettings;
  await db
    .update(mailerSettings)
    .set({
      lastRunAt: now,
      lastRunError: sql`case when ${paused} and ${lastRunError} like ${`${PAUSED_ITSELF}%`} then ${lastRunError}
        else ${error?.slice(0, 500) ?? null} end`,
    })
    .where(eq(mailerSettings.id, "global"));
}

/** Records a failed run, so the Sending page shows it. */
export async function recordRunError(error: string): Promise<void> {
  await heartbeat(await getDb(), new Date(), error);
}

/** The database's own words: drizzle's message is the whole query with its values. */
function reasonOf(error: unknown): string {
  const e = error instanceof Error && error.cause instanceof Error ? error.cause : error;
  return e instanceof Error ? e.message : String(e);
}

/**
 * Sends what's due, oldest campaign first, until the run's allowance or time
 * is used up. Stops at the first problem that isn't about one email, and
 * returns it.
 */
async function sendDue(
  db: Database,
  settings: MailerSettingsView,
  now: Date,
  summary: MailerRunSummary,
): Promise<{ problem: SendProblem; error: string } | null> {
  const begin = Date.now();
  let left = summary.allowedThisRun;
  const live = await db
    .select()
    .from(mailerCampaigns)
    .where(eq(mailerCampaigns.status, "sending"))
    .orderBy(asc(mailerCampaigns.startedAt));
  for (const campaign of live) {
    while (left > 0 && Date.now() - begin < BUDGET_MS) {
      const row = await claimNext(db, campaign.id, now);
      if (!row) break;
      const settle = (patch: Partial<typeof mailerSends.$inferInsert>) =>
        db
          .update(mailerSends)
          .set({ claimedAt: null, ...patch })
          .where(eq(mailerSends.id, row.id));

      // Someone may have unsubscribed since the campaign was queued.
      if (row.off) {
        await settle({ status: "skipped", error: "Unsubscribed before it was sent" });
        summary.skipped++;
        continue;
      }

      const vars =
        row.vars && typeof row.vars === "object"
          ? (row.vars as MergeVars)
          : contactVars({ email: row.email, name: row.name });
      const outcome = await sendBrevoEmail(buildEmail(campaign, settings, row, vars));
      left--;
      if (outcome.ok) {
        await settle({ status: "sent", providerMessageId: outcome.id, sentAt: now, error: null });
        summary.sent++;
        summary.sentToday++;
        if (!settings.warmupStartedOn) {
          // The warm-up starts with the first email that goes out.
          settings.warmupStartedOn = istClock(now).ymd;
          await db
            .update(mailerSettings)
            .set({ warmupStartedOn: settings.warmupStartedOn })
            .where(and(eq(mailerSettings.id, "global"), isNull(mailerSettings.warmupStartedOn)));
        }
        continue;
      }

      const { problem, error } = outcome;
      if (problem === "refused") {
        await settle({ status: "failed", error });
        summary.failed++;
        continue;
      }
      if (problem === "unsure") {
        // The time of sending makes it count in today's limit and in the auto-pause.
        await settle({ status: "failed", error: `${MAY_HAVE_BEEN_SENT} ${error}.`, sentAt: now });
        summary.unsure++;
        summary.sentToday++;
      } else if (problem === "account") {
        // Not this email's fault: it keeps its place and all its tries.
        await settle({ status: "pending", error, attempts: row.attempts - 1 });
      } else if (row.attempts < MAX_ATTEMPTS) {
        const wait = BACKOFF_MS[row.attempts - 1];
        await settle({ status: "pending", error, nextAttemptAt: new Date(now.getTime() + wait) });
        summary.retrying++;
      } else {
        await settle({ status: "failed", error });
        summary.failed++;
      }
      return { problem, error };
    }
  }
  return null;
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
    unsure: 0,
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

  // 1. An email a crashed run was sending may have gone out.
  const inDoubt = await db
    .update(mailerSends)
    .set({
      status: "failed",
      error: `${MAY_HAVE_BEEN_SENT} The run stopped while it was being sent.`,
      sentAt: sql`${mailerSends.claimedAt}`,
      claimedAt: null,
    })
    .where(and(eq(mailerSends.status, "sending"), lt(mailerSends.claimedAt, new Date(now.getTime() - STUCK_MS))))
    .returning({ id: mailerSends.id });
  summary.unsure += inDoubt.length;

  // 2. Too many bounces, spam reports or missing answers: stop before anything else goes out.
  const trouble = await troubleWithLastEmails(db);
  if (trouble) {
    summary.paused = true;
    summary.problem = await pauseItself(db, trouble);
    summary.sentToday = await sentTodayCount(now, db);
    await heartbeat(db, now, null);
    return summary;
  }

  // 3. Scheduled campaigns whose time has come.
  const due = await db
    .select({ id: mailerCampaigns.id, name: mailerCampaigns.name })
    .from(mailerCampaigns)
    .where(and(eq(mailerCampaigns.status, "scheduled"), lte(mailerCampaigns.scheduledAt, now)));
  for (const c of due) {
    try {
      if (await startCampaign(c.id, { now, fromStatus: ["scheduled"] })) summary.started++;
    } catch (error) {
      if (error instanceof UserError) {
        // Not sendable any more (e.g. emptied): back to draft so the owner sees it.
        await db
          .update(mailerCampaigns)
          .set({ status: "draft", scheduledAt: null })
          .where(and(eq(mailerCampaigns.id, c.id), eq(mailerCampaigns.status, "scheduled")));
        continue;
      }
      // Nothing was queued and it's still scheduled, so the next run tries again. The others carry on.
      summary.problem = `"${c.name}" couldn't start, so it's tried again in 10 minutes. ${reasonOf(error)}`;
      console.error(`[mailer] ${summary.problem}`);
    }
  }

  // 4. Send within today's allowance.
  summary.sentToday = await sentTodayCount(now, db);
  summary.allowedThisRun = allowanceThisRun(settings, now, summary.sentToday);
  const stopped = summary.allowedThisRun > 0 ? await sendDue(db, settings, now, summary) : null;
  if (stopped?.problem === "account") {
    summary.paused = true;
    summary.problem = await pauseItself(
      db,
      // On one line and long enough for the link in it: the phone alert stops at a line break.
      `Brevo refused to send (${stopped.error.replace(/\s+/g, " ").slice(0, 300)}). The waiting emails are still in the queue.`,
    );
  } else if (stopped) {
    summary.problem = stopped.error;
  }

  // 5. Close campaigns with nothing left waiting.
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

  // Pausing has already put its reason on the Sending page.
  await heartbeat(db, now, summary.paused ? null : (summary.problem ?? null));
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
