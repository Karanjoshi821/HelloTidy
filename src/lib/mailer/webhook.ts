import "server-only";
import { eq } from "drizzle-orm";
import { getDb } from "../db";
import { mailerSends } from "../db/schema";
import { refreshCampaignCounts } from "./audience";
import { suppress } from "./suppression";

/*
 * Brevo's transactional webhook events, matched to a send by "message-id"
 * (the messageId Brevo returned when the email was sent). Hard bounces,
 * invalid and blocked addresses, spam reports and unsubscribes put the
 * address on the do-not-email list, which protects the domain's reputation.
 */

export interface BrevoEvent {
  event?: string;
  email?: string;
  "message-id"?: string;
  ts_epoch?: number;
  ts_event?: number;
  reason?: string;
}

type Column = "deliveredAt" | "openedAt" | "clickedAt" | "scannedAt" | "bouncedAt" | "complainedAt";

/**
 * A click this soon after sending is a link checker at the recipient's
 * company (hotel chains and big firms run one), not a person: they open every
 * link in a real browser before the email reaches the inbox. Seen: 10 s to
 * 107 s after sending.
 */
export const SCANNER_CLICK_MS = 3 * 60_000;

function eventTime(e: BrevoEvent): Date {
  const ms = typeof e.ts_epoch === "number" ? e.ts_epoch : typeof e.ts_event === "number" ? e.ts_event * 1000 : NaN;
  const d = new Date(ms);
  return Number.isNaN(d.getTime()) ? new Date() : d;
}

/** Applies one event. Unknown messages and event types are ignored (a test event, or not ours). */
export async function applyBrevoEvent(e: BrevoEvent): Promise<"applied" | "ignored"> {
  const messageId = typeof e["message-id"] === "string" ? e["message-id"].trim() : "";
  const type = typeof e.event === "string" ? e.event : "";
  if (!messageId || !type) return "ignored";

  let column: Column | null = null;
  let suppressAs: "bounced" | "complained" | "unsubscribed" | null = null;
  switch (type) {
    case "delivered":
      column = "deliveredAt";
      break;
    case "opened":
    case "unique_opened":
    case "proxy_open":
    case "unique_proxy_open":
      column = "openedAt";
      break;
    case "click":
      column = "clickedAt";
      break;
    case "hard_bounce":
    case "invalid_email":
    case "blocked":
      column = "bouncedAt";
      suppressAs = "bounced";
      break;
    case "spam":
    case "complaint":
      column = "complainedAt";
      suppressAs = "complained";
      break;
    case "unsubscribed":
      suppressAs = "unsubscribed";
      break;
    default:
      // soft_bounce, request, deferred, error and anything new.
      return "ignored";
  }

  const db = await getDb();
  const [send] = await db.select().from(mailerSends).where(eq(mailerSends.providerMessageId, messageId)).limit(1);
  if (!send) return "ignored";

  const when = eventTime(e);
  if (column === "clickedAt" && send.sentAt && when.getTime() - send.sentAt.getTime() < SCANNER_CLICK_MS)
    column = "scannedAt";
  if (column && !send[column]) {
    const patch: Partial<typeof mailerSends.$inferInsert> = { [column]: when };
    if (column === "bouncedAt")
      patch.error = `Bounced (${type.replace(/_/g, " ")})${e.reason ? `: ${e.reason}` : ""}`.slice(0, 500);
    if (column === "complainedAt") patch.error = "Marked as spam";
    await db.update(mailerSends).set(patch).where(eq(mailerSends.id, send.id));
  }
  if (suppressAs) {
    await suppress(
      send.email,
      suppressAs,
      { campaignId: send.campaignId, note: `Brevo: ${type.replace(/_/g, " ")}` },
      db,
    );
  }
  await refreshCampaignCounts(send.campaignId, db);
  return "applied";
}
