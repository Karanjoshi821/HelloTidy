import { getAdmin } from "@/lib/auth/dal";
import { previewHtml, previewResponse } from "@/lib/email-preview";

/**
 * One customer email rendered as HTML, for the preview pop-up on the order
 * page (staff only). Built from the order as it is now; nothing is sent.
 */
export async function GET(_request: Request, { params }: RouteContext<"/admin/orders/[id]/emails/[kind]">) {
  const user = await getAdmin();
  if (!user || user.mustChangePassword) return new Response("Unauthorized", { status: 401 });
  const { id, kind } = await params;
  const html = await previewHtml(["order", id, kind]);
  return html ? previewResponse(html) : new Response("Not found", { status: 404 });
}
