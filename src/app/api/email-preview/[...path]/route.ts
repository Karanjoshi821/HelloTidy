import { previewHtml, previewResponse, previewSubject } from "@/lib/email-preview";
import { verifyLink } from "@/lib/security/signed-link";

/**
 * One email as its reader sees it, through a signed link that expires after 15
 * minutes: order/<id>/<kind> or campaign/<id>. The admin app asks for the link
 * (POST orders/:id/email-link, POST mailer/campaigns/:id/email-link) and opens
 * it in the phone's browser. The signature covers the whole path.
 */
export async function GET(request: Request, { params }: RouteContext<"/api/email-preview/[...path]">) {
  const { path } = await params;
  const query = new URL(request.url).searchParams;
  if (!verifyLink(previewSubject(path.join("/")), query.get("exp"), query.get("sig"))) {
    return new Response("This link has expired. Open the email again from the app.", { status: 403 });
  }
  const html = await previewHtml(path);
  return html ? previewResponse(html) : new Response("Not found", { status: 404 });
}
