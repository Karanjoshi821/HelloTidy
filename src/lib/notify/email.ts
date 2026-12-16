import "server-only";
import { product } from "@/config/products";
import { absoluteUrl, formattedAddress, siteConfig, whatsappLink } from "@/config/site";
import { emailConfig } from "../env";
import { buildInvoice, invoiceBlocker, invoiceFileName } from "../invoice/invoice";
import { renderInvoicePdf } from "../invoice/invoice-pdf";
import { formatPaise } from "../money";
import { recordOrderEvent } from "../orders/service";
import {
  deliveryFailedEmail,
  orderCancelledEmail,
  orderConfirmedEmail,
  orderDeliveredEmail,
  orderShippedEmail,
  refundIssuedEmail,
  type BuiltEmail,
  type EmailBrand,
  type EmailOrder,
} from "./email-templates";
import type { Order } from "../db/schema";
import type { OrderWithItems } from "./types";

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

type Attachment = { filename: string; content: Buffer };

/** Sends one email through Resend. Returns false when email isn't configured; throws when Resend refuses it. */
async function sendEmail(input: {
  to: string;
  subject: string;
  html: string;
  text: string;
  attachments?: Attachment[];
  /** Resend drops a repeat with the same key for 24 hours, so a retried trigger can't email twice. */
  idempotencyKey?: string;
}): Promise<boolean> {
  const cfg = emailConfig();
  if (!cfg) return false;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.apiKey}`,
      "Content-Type": "application/json",
      ...(input.idempotencyKey ? { "Idempotency-Key": input.idempotencyKey } : {}),
    },
    body: JSON.stringify({
      from: cfg.from,
      to: [input.to],
      reply_to: siteConfig.contact.email,
      subject: input.subject,
      html: input.html,
      text: input.text,
      ...(input.attachments?.length
        ? {
            attachments: input.attachments.map((a) => ({
              filename: a.filename,
              content: a.content.toString("base64"),
            })),
          }
        : {}),
    }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) {
    const raw = await res.text().catch(() => "");
    // Resend answers with JSON like {"message":"API key is invalid",...}; show just the message.
    let detail = raw;
    try {
      const message = (JSON.parse(raw) as { message?: unknown }).message;
      if (typeof message === "string") detail = message;
    } catch {
      // Not JSON: keep the raw text.
    }
    throw new Error(`Resend responded ${res.status}${detail ? `: ${detail.slice(0, 200)}` : ""}`);
  }
  return true;
}

// ---------------------------------------------------------------- customer emails

export const CUSTOMER_EMAILS = {
  confirmation: "Order confirmation",
  shipped: "Shipping update",
  delivered: "Delivered",
  cancelled: "Cancellation",
  refund: "Refund issued",
  delivery_failed: "Couldn't deliver",
} as const;
export type CustomerEmail = keyof typeof CUSTOMER_EMAILS;
export const CUSTOMER_EMAIL_KINDS = Object.keys(CUSTOMER_EMAILS) as CustomerEmail[];

/** Why this email can't go to this order right now, or null when it can. */
export function customerEmailBlocker(
  order: Pick<Order, "email" | "status" | "refundedAmount">,
  kind: CustomerEmail,
): string | null {
  if (!order.email) return "This order has no email address.";
  switch (kind) {
    case "confirmation":
      if (order.status === "pending_payment") return "The order isn't paid or confirmed yet.";
      if (order.status === "cancelled") return "The order is cancelled.";
      return null;
    case "shipped":
      return order.status === "shipped" || order.status === "delivered" ? null : "The order hasn't shipped yet.";
    case "delivered":
      return order.status === "delivered" ? null : "The order isn't marked delivered.";
    case "cancelled":
      return order.status === "cancelled" ? null : "The order isn't cancelled.";
    case "refund":
      return order.refundedAmount > 0 ? null : "No refund has been recorded on this order.";
    case "delivery_failed":
      return order.status === "rto" ? null : "The order isn't marked returned to sender.";
  }
}

/** When each email goes out on its own, shown before it has been sent. */
const SENDS_WHEN: Record<CustomerEmail, string> = {
  confirmation: "Goes out when the order is paid or confirmed.",
  shipped: "Goes out when you mark the order shipped.",
  delivered: "Goes out when you mark the order delivered.",
  cancelled: "Goes out if you cancel the order.",
  refund: "Goes out when you record a refund.",
  delivery_failed: "Goes out if the order is returned to sender.",
};

export type CustomerEmailRow = {
  kind: CustomerEmail;
  label: string;
  /** sent: last attempt went out; failed: last attempt failed; ready: can send now; upcoming: not yet. */
  state: "sent" | "failed" | "ready" | "upcoming";
  /** When the last attempt happened, if any. */
  at: Date | null;
  detail: string;
  canSend: boolean;
};

/**
 * One row per customer email for the order page: whether it went out, when,
 * and whether it can be sent now. Cancellation, refund and couldn't-deliver
 * only appear once they apply (or were sent), so a normal order shows three.
 */
export function customerEmailRows(
  order: Pick<Order, "email" | "status" | "refundedAmount">,
  events: { type: string; message: string; createdAt: Date }[],
): CustomerEmailRow[] {
  const closed = order.status === "cancelled" || order.status === "rto";
  return CUSTOMER_EMAIL_KINDS.flatMap((kind): CustomerEmailRow[] => {
    const label = CUSTOMER_EMAILS[kind];
    const last = events
      .filter((e) => (e.type === "email_sent" || e.type === "email_failed") && e.message.startsWith(`${label} email `))
      .at(-1);
    const blocked = customerEmailBlocker(order, kind);
    const everyOrder = kind === "confirmation" || kind === "shipped" || kind === "delivered";
    if (!last && blocked && (!everyOrder || closed)) return [];
    if (last?.type === "email_sent") {
      return [
        {
          kind,
          label,
          state: "sent" as const,
          at: last.createdAt,
          detail: last.message.includes("invoice attached") ? "Invoice PDF attached" : "",
          canSend: !blocked,
        },
      ];
    }
    if (last) {
      const reason = last.message.split(" failed: ")[1] ?? "Unknown error";
      return [{ kind, label, state: "failed" as const, at: last.createdAt, detail: reason, canSend: !blocked }];
    }
    return [
      blocked
        ? { kind, label, state: "upcoming" as const, at: null, detail: SENDS_WHEN[kind], canSend: false }
        : { kind, label, state: "ready" as const, at: null, detail: "Not sent yet.", canSend: true },
    ];
  });
}

function emailBrand(order: OrderWithItems): EmailBrand {
  return {
    name: siteConfig.name,
    siteUrl: siteConfig.url,
    logoUrl: absoluteUrl("/email/logo.png"),
    orderUrl: absoluteUrl(`/order/${order.publicToken}`),
    trackUrl: absoluteUrl("/track"),
    supportEmail: siteConfig.contact.email,
    phoneDisplay: siteConfig.contact.phoneDisplay,
    whatsappUrl: whatsappLink(`Hi, this is about my order ${order.orderNumber}.`),
    legalName: siteConfig.legalName,
    addressLine: formattedAddress(),
    policies: {
      shipping: absoluteUrl("/policies/shipping"),
      refund: absoluteUrl("/policies/refund"),
      privacy: absoluteUrl("/policies/privacy"),
      terms: absoluteUrl("/policies/terms"),
    },
    claimWindowDays: siteConfig.shipping.claimWindowDays,
    refundDays: siteConfig.shipping.refundDays,
    deliveryWindow: [3, 8],
    transitWindow: [2, 6],
    howToUse: product.howToUse.map((s) => ({ title: s.title, text: s.text })),
    avoid: [...product.avoid],
  };
}

function emailOrder(order: OrderWithItems, refundAmount?: number): EmailOrder {
  const productName = product.name.replace(/^Hello Tidy\s+/i, "");
  return {
    orderNumber: order.orderNumber,
    customerName: order.customerName,
    phone: order.phone,
    address1: order.address1,
    address2: order.address2,
    landmark: order.landmark,
    city: order.city,
    state: order.state,
    pincode: order.pincode,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    items: order.items.map((i) => ({
      product: productName,
      pack: i.name,
      packCount: i.packCount,
      qty: i.qty,
      lineTotal: i.lineTotal,
      imageUrl: absoluteUrl("/email/product.jpg"),
    })),
    subtotal: order.subtotal,
    discount: order.discount,
    shippingFee: order.shippingFee,
    codFee: order.codFee,
    total: order.total,
    couponCode: order.couponCode,
    courierName: order.courierName,
    awbCode: order.awbCode,
    trackingUrl: order.trackingUrl,
    cancelReason: order.cancelReason,
    refundedAmount: refundAmount ?? (order.refundedAmount || null),
    placedAt: order.confirmedAt ?? order.paidAt ?? order.createdAt,
  };
}

function build(order: OrderWithItems, kind: CustomerEmail, refundAmount?: number): BuiltEmail {
  const o = emailOrder(order, refundAmount);
  const brand = emailBrand(order);
  switch (kind) {
    case "confirmation":
      return orderConfirmedEmail(o, brand);
    case "shipped":
      return orderShippedEmail(o, brand);
    case "delivered":
      return orderDeliveredEmail(o, brand);
    case "cancelled":
      return orderCancelledEmail(o, brand);
    case "refund":
      return refundIssuedEmail(o, brand);
    case "delivery_failed":
      return deliveryFailedEmail(o, brand);
  }
}

/**
 * The email as the customer sees it, rebuilt from the order as it is now (for
 * the admin preview). Nothing is sent.
 */
export function previewCustomerEmail(order: OrderWithItems, kind: CustomerEmail): BuiltEmail {
  return build(order, kind);
}

/** The invoice PDF for the confirmation email, or nothing if it can't be made. */
async function invoiceAttachment(order: OrderWithItems): Promise<Attachment[]> {
  if (invoiceBlocker(order)) return [];
  try {
    return [{ filename: invoiceFileName(order.orderNumber), content: await renderInvoicePdf(buildInvoice(order)) }];
  } catch (error) {
    console.error(`[email] invoice for ${order.orderNumber} failed, sending without it:`, error);
    return [];
  }
}

export type CustomerEmailResult = { ok: boolean; message: string };

/**
 * Sends one customer email and records the outcome on the order's timeline.
 *
 * Automatic sends (`manual: false`) stay quiet when email isn't set up or the
 * order has no address, and carry an idempotency key so the same event can't
 * email twice. Manual sends from the admin always go out and report why not.
 */
export async function sendCustomerEmail(
  order: OrderWithItems,
  kind: CustomerEmail,
  opts: { actor: string; manual?: boolean; refundAmount?: number },
): Promise<CustomerEmailResult> {
  const label = CUSTOMER_EMAILS[kind];
  if (!emailConfig()) {
    return { ok: false, message: "Email isn't set up: add RESEND_API_KEY and EMAIL_FROM in Vercel." };
  }
  const blocked = customerEmailBlocker(order, kind);
  if (blocked) return { ok: false, message: blocked };
  const to = order.email as string;

  const email = build(order, kind, opts.refundAmount);
  const attachments = kind === "confirmation" ? await invoiceAttachment(order) : [];
  const idempotencyKey = opts.manual
    ? undefined
    : `order-${order.id}-${kind}${kind === "refund" ? `-${order.refundedAmount}` : ""}`;
  try {
    await sendEmail({ to, subject: email.subject, html: email.html, text: email.text, attachments, idempotencyKey });
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    await recordOrderEvent(order.id, "email_failed", `${label} email to ${to} failed: ${reason}`, opts.actor).catch(
      () => undefined,
    );
    console.error(`[email] ${kind} for ${order.orderNumber} failed:`, error);
    return { ok: false, message: `Couldn't send the email: ${reason}` };
  }
  await recordOrderEvent(
    order.id,
    "email_sent",
    `${label} email sent to ${to}${attachments.length ? " (invoice attached)" : ""}`,
    opts.actor,
  ).catch((error) => console.error("[email] couldn't record the email event:", error));
  return { ok: true, message: `${label} email sent to ${to}.` };
}

/** Automatic send from an order event; never throws. */
async function autoSend(order: OrderWithItems, kind: CustomerEmail, actor = "system", refundAmount?: number) {
  if (!emailConfig() || !order.email) return;
  await sendCustomerEmail(order, kind, { actor, refundAmount });
}

export async function sendOrderConfirmationEmail(order: OrderWithItems, actor = "system"): Promise<void> {
  await autoSend(order, "confirmation", actor);
}

export async function sendShippedEmail(order: OrderWithItems, actor = "system"): Promise<void> {
  await autoSend(order, "shipped", actor);
}

export async function sendStatusEmail(
  order: OrderWithItems,
  kind: CustomerEmail,
  actor: string,
  refundAmount?: number,
) {
  await autoSend(order, kind, actor, refundAmount);
}

// ---------------------------------------------------------------- owner emails

export async function sendOwnerAlertEmail(subject: string, text: string): Promise<void> {
  const owner = emailConfig()?.ownerEmail;
  if (!owner) return;
  await sendEmail({
    to: owner,
    subject,
    html: `<pre style="font-family:Arial,Helvetica,sans-serif;white-space:pre-wrap">${escapeHtml(text)}</pre>`,
    text,
  });
}

export async function sendOwnerOrderEmail(order: OrderWithItems): Promise<void> {
  const owner = emailConfig()?.ownerEmail;
  if (!owner) return;
  const lines = order.items.map((i) => `${i.qty} × ${i.name} (${i.packCount} sponges): ${formatPaise(i.lineTotal)}`);
  const text = [
    `New order ${order.orderNumber}: ${formatPaise(order.total)} (${order.paymentMethod.toUpperCase()})`,
    ...lines,
    `${order.customerName}, ${order.city}, ${order.state} ${order.pincode}`,
    absoluteUrl(`/admin/orders/${order.id}`),
  ].join("\n");
  await sendEmail({
    to: owner,
    subject: `🛒 New order ${order.orderNumber}: ${formatPaise(order.total)}`,
    html: `<pre style="font-family:Arial,Helvetica,sans-serif">${escapeHtml(text)}</pre>`,
    text,
    idempotencyKey: `owner-order-${order.id}`,
  });
}
