import "server-only";
import { appSecret } from "../env";
import { getOrderById } from "../orders/service";
import { hmacSha256Hex, safeEqual } from "../security/crypto";
import { buildInvoice, invoiceBlocker, invoiceFileName } from "./invoice";
import { renderInvoicePdf } from "./invoice-pdf";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The invoice PDF for an order, or a plain-text error. Callers check who is asking first. */
export async function invoiceResponse(orderId: string, opts: { download?: boolean } = {}): Promise<Response> {
  if (!UUID.test(orderId)) return new Response("Order not found", { status: 404 });
  const order = await getOrderById(orderId);
  if (!order) return new Response("Order not found", { status: 404 });
  const blocked = invoiceBlocker(order);
  if (blocked) return new Response(blocked, { status: 409 });

  const pdf = await renderInvoicePdf(buildInvoice(order));
  const name = invoiceFileName(order.orderNumber);
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${opts.download ? "attachment" : "inline"}; filename="${name}"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}

/**
 * A short-lived link to one order's invoice, for the admin app: the app opens
 * it in the phone's browser, which can save or share the PDF. The link holds
 * no session, only an HMAC of the order id and expiry.
 */
const LINK_TTL_MS = 15 * 60_000;

function signature(orderId: string, expires: number): string {
  return hmacSha256Hex(appSecret(), `invoice:${orderId}:${expires}`);
}

export function signedInvoicePath(orderId: string, now = Date.now()): { path: string; expiresAt: Date } {
  const expires = now + LINK_TTL_MS;
  return {
    path: `/api/invoice/${orderId}?exp=${expires}&sig=${signature(orderId, expires)}`,
    expiresAt: new Date(expires),
  };
}

export function verifyInvoiceLink(orderId: string, exp: string | null, sig: string | null, now = Date.now()): boolean {
  const expires = Number(exp);
  if (!Number.isSafeInteger(expires) || expires < now || expires > now + LINK_TTL_MS) return false;
  if (!sig || !/^[0-9a-f]{64}$/.test(sig)) return false;
  return safeEqual(sig, signature(orderId, expires));
}
