import { getAdmin } from "@/lib/auth/dal";
import { CUSTOMER_EMAILS, previewCustomerEmail, type CustomerEmail } from "@/lib/notify/email";
import { getOrderById } from "@/lib/orders/service";

/**
 * One customer email rendered as HTML, for the preview pop-up on the order
 * page (staff only). Built from the order as it is now; nothing is sent.
 */
export async function GET(_request: Request, { params }: RouteContext<"/admin/orders/[id]/emails/[kind]">) {
  const user = await getAdmin();
  if (!user || user.mustChangePassword) return new Response("Unauthorized", { status: 401 });
  const { id, kind } = await params;
  if (!(kind in CUSTOMER_EMAILS)) return new Response("Not found", { status: 404 });
  const order = await getOrderById(id);
  if (!order) return new Response("Not found", { status: 404 });

  // Shown in a sandboxed srcdoc frame, so links must open a new tab.
  const { html } = previewCustomerEmail(order, kind as CustomerEmail);
  const withBase = html.replace(/<head([^>]*)>/i, '<head$1><base target="_blank">');
  return new Response(withBase, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
