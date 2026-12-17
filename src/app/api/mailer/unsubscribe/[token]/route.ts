import { suppress, verifyUnsubscribeToken } from "@/lib/mailer/suppression";

/*
 * One-click unsubscribe (RFC 8058): Gmail's and Yahoo's own "Unsubscribe"
 * button POSTs here, from the List-Unsubscribe headers on every email.
 * Deliberately no GET: link scanners open links, and opening one must never
 * unsubscribe anyone. The link in the email footer goes to /unsubscribe/<token>,
 * which asks first.
 */
export async function POST(_request: Request, { params }: RouteContext<"/api/mailer/unsubscribe/[token]">) {
  const email = verifyUnsubscribeToken((await params).token);
  if (!email)
    return Response.json({ error: "invalid link" }, { status: 404, headers: { "Cache-Control": "no-store" } });
  await suppress(email, "unsubscribed", { note: "One-click unsubscribe from the mail app" });
  return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
