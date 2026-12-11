import { invoiceResponse, verifyInvoiceLink } from "@/lib/invoice/response";

/**
 * An order's invoice through a signed link that expires after 15 minutes.
 * The admin app asks for the link (POST orders/:id/invoice-link) and opens it
 * in the phone's browser, which can then save or share the PDF.
 */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const url = new URL(request.url);
  if (!verifyInvoiceLink(id, url.searchParams.get("exp"), url.searchParams.get("sig"))) {
    return new Response("This invoice link has expired. Open the invoice again from the app.", { status: 403 });
  }
  return invoiceResponse(id, { download: url.searchParams.get("download") === "1" });
}
