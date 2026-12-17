import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { and, eq, inArray } from "drizzle-orm";
import { absoluteUrl } from "@/config/site";
import { getDb, type Executor } from "../db";
import { mailerSuppressions, type MailerSuppressionReason } from "../db/schema";
import { mailerConfig } from "../env";

/*
 * Unsubscribe links and the do-not-email list.
 *
 * A token is base64url(email) + "." + HMAC-SHA256(email, MAILER_SECRET), so it
 * can't be guessed or edited to unsubscribe someone else, and needs no row
 * per email.
 */

function sign(email: string, secret: string): Buffer {
  return createHmac("sha256", secret).update(email.toLowerCase()).digest();
}

/** Throws when MAILER_SECRET isn't set (the worker checks before sending). */
export function unsubscribeToken(email: string): string {
  const secret = mailerConfig().secret;
  if (!secret) throw new Error("MAILER_SECRET is not set");
  const e = email.toLowerCase();
  return `${Buffer.from(e).toString("base64url")}.${sign(e, secret).toString("base64url")}`;
}

/** The address a token is for, or null when it's malformed, tampered with, or the secret isn't set. */
export function verifyUnsubscribeToken(token: string): string | null {
  const secret = mailerConfig().secret;
  if (!secret || typeof token !== "string" || token.length > 600) return null;
  const [a, b, extra] = token.split(".");
  if (!a || !b || extra !== undefined) return null;
  const email = Buffer.from(a, "base64url").toString("utf8").toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  const given = Buffer.from(b, "base64url");
  const want = sign(email, secret);
  return given.length === want.length && timingSafeEqual(given, want) ? email : null;
}

/** The page people land on from the link in the email footer. */
export function unsubscribePageUrl(email: string): string {
  return absoluteUrl(`/unsubscribe/${unsubscribeToken(email)}`);
}

/** The endpoint mail apps call for one-click unsubscribe (RFC 8058). */
export function unsubscribeOneClickUrl(email: string): string {
  return absoluteUrl(`/api/mailer/unsubscribe/${unsubscribeToken(email)}`);
}

/** Adds an address to the do-not-email list. Keeps the first reason if it's already there. */
export async function suppress(
  email: string,
  reason: MailerSuppressionReason,
  extra: { campaignId?: string | null; note?: string | null; createdBy?: string | null } = {},
  db?: Executor,
): Promise<void> {
  const conn = db ?? (await getDb());
  await conn
    .insert(mailerSuppressions)
    .values({
      email: email.trim().toLowerCase(),
      reason,
      campaignId: extra.campaignId ?? null,
      note: extra.note?.slice(0, 300) ?? null,
      createdBy: extra.createdBy ?? null,
    })
    .onConflictDoNothing();
}

/** Undo for someone who unsubscribed by mistake. Bounces, spam reports and manual blocks stay. */
export async function resubscribe(email: string): Promise<boolean> {
  const db = await getDb();
  const rows = await db
    .delete(mailerSuppressions)
    .where(and(eq(mailerSuppressions.email, email.toLowerCase()), eq(mailerSuppressions.reason, "unsubscribed")))
    .returning({ email: mailerSuppressions.email });
  return rows.length > 0;
}

export async function suppressedSet(emails: string[], db?: Executor): Promise<Set<string>> {
  if (emails.length === 0) return new Set();
  const conn = db ?? (await getDb());
  const rows = await conn
    .select({ email: mailerSuppressions.email })
    .from(mailerSuppressions)
    .where(inArray(mailerSuppressions.email, emails));
  return new Set(rows.map((r) => r.email));
}

export async function suppressionReason(email: string): Promise<MailerSuppressionReason | null> {
  const db = await getDb();
  const [row] = await db
    .select({ reason: mailerSuppressions.reason })
    .from(mailerSuppressions)
    .where(eq(mailerSuppressions.email, email.toLowerCase()))
    .limit(1);
  return row?.reason ?? null;
}
