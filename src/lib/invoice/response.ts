import "server-only";
import { getOrderById } from "../orders/service";
import { signLink, verifyLink } from "../security/signed-link";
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
 * A 15-minute link to one order's invoice, for the admin app: the app opens it
 * in the phone's browser, which can save or share the PDF.
 */
export function signedInvoicePath(orderId: string, now = Date.now()): { path: string; expiresAt: Date } {
  const { query, expiresAt } = signLink(`invoice:${orderId}`, now);
  return { path: `/api/invoice/${orderId}?${query}`, expiresAt };
}

export function verifyInvoiceLink(orderId: string, exp: string | null, sig: string | null, now = Date.now()): boolean {
  return verifyLink(`invoice:${orderId}`, exp, sig, now);
}
