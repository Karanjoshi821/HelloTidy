import "server-only";
import { sendGa4Purchase } from "../analytics/ga4";
import { sendPurchaseEvent } from "../analytics/meta-capi";
import type { PaidResult } from "../orders/service";
import { sendOrderConfirmationEmail, sendOwnerAlertEmail, sendOwnerOrderEmail } from "./email";
import { pushAlert, pushNewMessage, pushNewOrder } from "./push";
import { alertTelegramMessage, newMessageTelegramMessage, newOrderTelegramMessage, sendTelegram } from "./telegram";
import type { OrderWithItems } from "./types";
import { sendOrderWebhook } from "./webhook";
import { syncOrderToShiprocket } from "../shipping/order-sync";
import { flagOutdatedDraft, sendOrderToShipyaari } from "../shipping/shipyaari-sync";

/**
 * Fan-out when an order becomes confirmed (COD placed or prepaid paid).
 * Each channel is independent: one failing never blocks the others or the
 * customer. Call it from `after()` so it runs once the response has been sent.
 */
export async function notifyOrderConfirmed(order: OrderWithItems): Promise<void> {
  const results = await Promise.allSettled([
    sendTelegram(newOrderTelegramMessage(order)),
    sendOrderWebhook(order),
    sendOrderConfirmationEmail(order),
    sendOwnerOrderEmail(order),
    sendPurchaseEvent(order),
    syncOrderToShiprocket(order.id),
    sendOrderToShipyaari(order.id),
    sendGa4Purchase(order),
    pushNewOrder(order),
  ]);
  const channels = [
    "telegram",
    "webhook",
    "customer-email",
    "owner-email",
    "meta-capi",
    "shiprocket",
    "shipyaari",
    "ga4",
    "app-push",
  ];
  results.forEach((result, i) => {
    if (result.status === "rejected") {
      console.error(`[notify] ${channels[i]} failed for ${order.orderNumber}:`, result.reason);
    }
  });
}

/** Something unusual that needs the owner (refunds, double payments, COD reversals). */
export async function notifyOwnerAlert(text: string, orderId?: string): Promise<void> {
  const results = await Promise.allSettled([
    sendTelegram(alertTelegramMessage(text, orderId)),
    sendOwnerAlertEmail(`⚠️ Store alert`, text),
    pushAlert(text, orderId),
  ]);
  results.forEach((r) => r.status === "rejected" && console.error("[notify] alert failed:", r.reason));
  console.warn(`[alert] ${text}`);
}

/** Notifications after an online payment, by outcome. */
export async function notifyPaid(result: PaidResult): Promise<void> {
  const { order, outcome } = result;
  if (outcome === "confirmed") return notifyOrderConfirmed(order);
  if (outcome === "reverted_from_cod") {
    // The COD switch already announced this order; only the payment mode changed.
    // Shiprocket still has it as COD, so update it there too.
    await syncOrderToShiprocket(order.id).catch((error) => console.error("[notify] shiprocket update failed:", error));
    const draft = await flagOutdatedDraft(order.id, "prepaid").catch((error) => {
      console.error("[notify] shipyaari note failed:", error);
      return null;
    });
    return notifyOwnerAlert(
      `Order ${order.orderNumber} was switched to Cash on Delivery, but the customer's online payment went through. It is now PREPAID, so make sure the courier does not collect cash.${draft ? ` ${draft}` : ""}`,
      order.id,
    );
  }
  return notifyOwnerAlert(
    `Payment received for CANCELLED order ${order.orderNumber}. Refund it in Razorpay, or reinstate the order.`,
    order.id,
  );
}

export async function notifyNewMessage(input: { name: string; topic: string; message: string }): Promise<void> {
  const results = await Promise.allSettled([sendTelegram(newMessageTelegramMessage(input)), pushNewMessage(input)]);
  results.forEach((r) => r.status === "rejected" && console.error("[notify] contact message alert failed:", r.reason));
}
