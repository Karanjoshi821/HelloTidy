import "server-only";
import { and, eq, inArray } from "drizzle-orm";
import { UserError } from "../orders/errors";
import { getDb } from "../db";
import { mailerCampaigns, mailerSends, type MailerCampaign } from "../db/schema";
import { countAudience, parseAudience, queueCampaignSends, refreshCampaignCounts } from "./audience";

/** Checks a draft (or scheduled) campaign can go out. Throws a UserError with what to fix. */
export function assertReady(c: MailerCampaign | undefined): asserts c is MailerCampaign {
  if (!c) throw new UserError("Campaign not found.");
  if (c.status !== "draft" && c.status !== "scheduled") throw new UserError("This campaign has already started.");
  if (!c.subject.trim()) throw new UserError("Add a subject line.");
  if (!c.bodyHtml.replace(/<[^>]+>/g, "").trim() && !/<img\b/i.test(c.bodyHtml)) {
    throw new UserError("The email is empty.");
  }
}

/**
 * Starts sending: the status change is the claim (only the call that flips
 * draft/scheduled to sending queues the rows), then one row per person. All in
 * one transaction, so a failure halfway leaves the campaign as it was.
 * `expected` is the number the owner confirmed; if the audience changed since,
 * nothing starts.
 */
export async function startCampaign(
  campaignId: string,
  opts: { now?: Date; expected?: number; fromStatus?: ("draft" | "scheduled")[] } = {},
): Promise<{ queued: number; skipped: number } | null> {
  const db = await getDb();
  const now = opts.now ?? new Date();
  const [c] = await db.select().from(mailerCampaigns).where(eq(mailerCampaigns.id, campaignId)).limit(1);
  assertReady(c);
  const audience = parseAudience(c.audience);
  if (opts.expected !== undefined) {
    const { reachable } = await countAudience(audience, db);
    if (reachable === 0) throw new UserError("Nobody in this audience can be emailed.");
    if (reachable !== opts.expected) {
      throw new UserError(`The audience is now ${reachable} people. Check it and confirm again.`);
    }
  }
  return db.transaction(async (tx) => {
    const flipped = await tx
      .update(mailerCampaigns)
      .set({ status: "sending", startedAt: now, scheduledAt: null })
      .where(
        and(
          eq(mailerCampaigns.id, campaignId),
          inArray(mailerCampaigns.status, opts.fromStatus ?? ["draft", "scheduled"]),
        ),
      )
      .returning({ id: mailerCampaigns.id });
    if (flipped.length !== 1) return null;
    const q = await queueCampaignSends(campaignId, audience, now, tx);
    await refreshCampaignCounts(campaignId, tx);
    return q;
  });
}

/** Stops a campaign that's sending: whatever hasn't gone out yet is skipped. */
export async function cancelCampaign(campaignId: string): Promise<{ sent: number } | null> {
  const db = await getDb();
  const r = await db
    .update(mailerCampaigns)
    .set({ status: "cancelled", completedAt: new Date() })
    .where(and(eq(mailerCampaigns.id, campaignId), eq(mailerCampaigns.status, "sending")))
    .returning({ id: mailerCampaigns.id });
  if (r.length !== 1) return null;
  // Rows a worker run is sending right now finish on their own; the rest stop.
  await db
    .update(mailerSends)
    .set({ status: "skipped", error: "Campaign cancelled" })
    .where(and(eq(mailerSends.campaignId, campaignId), eq(mailerSends.status, "pending")));
  const counts = await refreshCampaignCounts(campaignId, db);
  return { sent: counts.sent };
}
