import { getAdmin } from "@/lib/auth/dal";
import { invoiceResponse } from "@/lib/invoice/response";

/**
 * The order's invoice as a PDF, for any signed-in admin (owner or staff):
 * printed for the parcel or sent to the supplier who packs it.
 * ?download=1 saves it instead of opening it.
 */
export async function GET(request: Request, { params }: RouteContext<"/admin/orders/[id]/invoice">) {
  const user = await getAdmin();
  if (!user || user.mustChangePassword) return new Response("Unauthorized", { status: 401 });
  const { id } = await params;
  const download = new URL(request.url).searchParams.get("download") === "1";
  return invoiceResponse(id, { download });
}
