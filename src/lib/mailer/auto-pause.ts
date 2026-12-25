import "server-only";
import { and, desc, eq, gt, isNotNull } from "drizzle-orm";
import { recordAudit } from "../audit";
import type { Database } from "../db";
import { auditLog, mailerSends, mailerSettings } from "../db/schema";
import { notifyOwnerAlert } from "../notify";

/*
 * Stops all marketing email by itself when carrying on could cost the Brevo
 * account or the domain's good name. It stays off until the owner presses
 * "Resume sending", which also starts the counting again.
 */

/** The last this many emails are looked at before every run. */
export const LOOK_BACK = 100;
/** Sending pauses when this many of them bounced (Brevo's own limit is 2%)... */
export const MAX_BOUNCED = 5;
/** ...were marked as spam... */
export const MAX_SPAM = 2;
/** ...or got no answer from Brevo. Those aren't sent again, so a silent Brevo would eat the list. */
export const MAX_NO_ANSWER = 3;

/** How the reason starts in `mailer_settings.last_run_error`, which tells it from a run that failed. */
export const PAUSED_ITSELF = "Paused by itself: ";

/** What went wrong with the last emails, when it's enough to stop. Null when all is well. */
export async function troubleWithLastEmails(db: Database): Promise<string | null> {
  const [resumed] = await db
    .select({ at: auditLog.createdAt })
    .from(auditLog)
    .where(and(eq(auditLog.entityType, "mailer"), eq(auditLog.action, "mailer.resumed")))
    .orderBy(desc(auditLog.createdAt))
    .limit(1);
  const last = await db
    .select({ status: mailerSends.status, bouncedAt: mailerSends.bouncedAt, complainedAt: mailerSends.complainedAt })
    .from(mailerSends)
    .where(and(isNotNull(mailerSends.sentAt), resumed ? gt(mailerSends.sentAt, resumed.at) : undefined))
    .orderBy(desc(mailerSends.sentAt), desc(mailerSends.id))
    .limit(LOOK_BACK);

  const bounced = last.filter((s) => s.bouncedAt).length;
  const spam = last.filter((s) => s.complainedAt).length;
  // "failed" with a time of sending: it may have been sent, but no answer came.
  const noAnswer = last.filter((s) => s.status === "failed").length;
  const ofLast = `of the last ${last.length} emails`;
  const trouble = [
    bounced >= MAX_BOUNCED && `${bounced} ${ofLast} bounced.`,
    spam >= MAX_SPAM && `${spam} ${ofLast} were marked as spam.`,
    noAnswer >= MAX_NO_ANSWER &&
      `${noAnswer} ${ofLast} got no answer from Brevo. They may have been sent, so they aren't sent again.`,
  ].filter(Boolean);
  return trouble.length ? trouble.join(" ") : null;
}

/** Pauses all marketing email, keeps the reason for the Sending page and alerts the owner. Returns what the page says. */
export async function pauseItself(db: Database, reason: string): Promise<string> {
  const text = `${PAUSED_ITSELF}${reason} Look into it, then press Resume sending.`;
  const switchedOff = await db.transaction(async (tx) => {
    const rows = await tx
      .update(mailerSettings)
      .set({ paused: true, lastRunError: text })
      .where(and(eq(mailerSettings.id, "global"), eq(mailerSettings.paused, false)))
      .returning({ id: mailerSettings.id });
    if (rows.length !== 1) return false;
    await recordAudit(tx, { actor: "system", action: "mailer.paused", entityType: "mailer", summary: text });
    return true;
  });
  // Already paused by someone else: they know.
  if (switchedOff) {
    await notifyOwnerAlert(
      `Marketing email paused itself. ${reason} Look into it, then press Resume sending in the Mailer.`,
    );
  }
  return text;
}
