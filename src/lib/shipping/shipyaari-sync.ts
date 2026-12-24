import "server-only";
import { and, eq, isNull, lt, or, sql } from "drizzle-orm";
import { siteConfig } from "@/config/site";
import { getDb } from "../db";
import { orderEvents, orders, packs } from "../db/schema";
import { shipyaariConfig } from "../env";
import { getOrderById } from "../orders/service";
import type { SyncResult } from "./order-sync";
import { createShipyaariDraft, ShipyaariError } from "./shipyaari";
import { nextShipyaariRef, shipyaariDraftPayload } from "./shipyaari-order";

const SKIP_STATUSES = new Set(["pending_payment", "cancelled"]);
/** A send that never finished (a server restart) stops blocking the next one after this long. */
const CLAIM_MS = 2 * 60 * 1000;

async function log(orderId: string, message: string, actor: string) {
  const db = await getDb();
  await db.insert(orderEvents).values({ orderId, type: "shipyaari", message: message.slice(0, 1000), actor });
}

/**
 * Creates the order in Shipyaari as a draft: no courier is booked and nothing
 * is charged.
 *
 * Runs by itself when an order is confirmed, on the live site only
 * (`syncOrders`), and then only once per order. Shipyaari can't change a draft
 * through its API, so an admin sending again (`manual`) makes a second draft.
 * `lastRef` is the draft the admin's page showed: if it is out of date,
 * nothing is sent.
 */
export async function sendOrderToShipyaari(
  orderId: string,
  opts: { actor?: string; manual?: { lastRef: string | null } } = {},
): Promise<SyncResult> {
  const actor = opts.actor ?? "system";
  const skip = (message: string): SyncResult => {
    console.info(`[shipyaari] not sent (${orderId}): ${message}`);
    return { ok: false, message };
  };
  const config = shipyaariConfig();
  if (!config) return skip("Shipyaari isn't set up.");
  if (config.missing.length) return skip(`Shipyaari isn't set up yet. Check ${config.missing.join(", ")}.`);
  if (!opts.manual && !config.syncOrders) return skip("Automatic sending is off here.");

  const order = await getOrderById(orderId);
  if (!order) return skip("Order not found.");
  if (SKIP_STATUSES.has(order.status))
    return skip(`Only confirmed orders go to Shipyaari (this one is ${order.status}).`);
  if (order.shipyaariRef && order.shipyaariRef !== opts.manual?.lastRef) {
    return skip(`Already sent to Shipyaari as ${order.shipyaariRef}. Refresh the page to see it.`);
  }

  const db = await getDb();
  const [claimed] = await db
    .update(orders)
    .set({ shipyaariClaimedAt: new Date() })
    .where(
      and(
        eq(orders.id, orderId),
        sql`${orders.shipyaariRef} is not distinct from ${order.shipyaariRef}`,
        or(isNull(orders.shipyaariClaimedAt), lt(orders.shipyaariClaimedAt, new Date(Date.now() - CLAIM_MS))),
      ),
    )
    .returning({ id: orders.id });
  if (!claimed) return skip("This order is already being sent. Wait a minute, then refresh the page.");

  const ref = nextShipyaariRef(order.orderNumber, order.shipyaariRef);
  try {
    const weights = await db.select({ id: packs.id, weightGrams: packs.weightGrams }).from(packs);
    await createShipyaariDraft(
      shipyaariDraftPayload(order, {
        ref,
        pickup: config.pickup,
        weightGramsByPack: new Map(weights.map((w) => [w.id, w.weightGrams])),
        brandName: siteConfig.name,
      }),
    );
    await db
      .update(orders)
      .set({ shipyaariRef: ref, shipyaariSyncedAt: new Date(), shipyaariError: null, shipyaariClaimedAt: null })
      .where(eq(orders.id, orderId));
    const message = `Sent to Shipyaari as draft ${ref}`;
    await log(orderId, message, actor);
    return { ok: true, message };
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    const unsure = error instanceof ShipyaariError && error.unsure;
    const message = unsure
      ? `Shipyaari gave no clear answer, so draft ${ref} may or may not be there. Look for it in Shipyaari before sending again.`
      : `Shipyaari said: ${reason}`;
    await db
      .update(orders)
      .set({
        shipyaariError: message.slice(0, 300),
        shipyaariClaimedAt: null,
        // It may have been used, so the next send must not reuse it.
        ...(unsure ? { shipyaariRef: ref } : {}),
      })
      .where(eq(orders.id, orderId));
    await log(orderId, `Not sent to Shipyaari. ${message}`, actor);
    console.error(`[shipyaari] send failed for ${order.orderNumber}:`, reason);
    return { ok: false, message };
  }
}

const OUTDATED = {
  address: (ref: string) =>
    `Draft ${ref} in Shipyaari still has the old customer details. Delete it there, then send again.`,
  cancelled: (ref: string) => `This order is cancelled. Delete draft ${ref} in Shipyaari so nobody books it.`,
  prepaid: (ref: string) =>
    `Draft ${ref} in Shipyaari still says Cash on Delivery, but this order is now paid. Delete it there, then send again.`,
} as const;

/**
 * Shipyaari can't change or delete a draft through its API, so when an order
 * changes after it was sent, this says on the order what to do there by hand.
 * Returns that text, or null when the order has no draft.
 */
export async function flagOutdatedDraft(
  orderId: string,
  change: keyof typeof OUTDATED,
  actor = "system",
): Promise<string | null> {
  const order = await getOrderById(orderId);
  if (!order?.shipyaariRef) return null;
  const message = OUTDATED[change](order.shipyaariRef);
  const db = await getDb();
  await db.update(orders).set({ shipyaariError: message }).where(eq(orders.id, orderId));
  await log(orderId, message, actor);
  return message;
}
