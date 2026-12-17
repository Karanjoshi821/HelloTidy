import { mailerConfig } from "@/lib/env";
import { applyBrevoEvent, type BrevoEvent } from "@/lib/mailer/webhook";
import { safeEqual } from "@/lib/security/crypto";

/**
 * Brevo transactional webhook (Brevo → Transactional → Settings → Webhook).
 * URL: https://<your-domain>/api/mailer/webhook/<MAILER_WEBHOOK_SECRET>
 * Events: delivered, opened, clicked, hard bounce, invalid email, blocked,
 * spam, unsubscribed. Answers 200 for every event it can read, known or not,
 * so Brevo doesn't retry; 401 for a wrong secret.
 */

const NO_STORE = { "Cache-Control": "no-store" };

export async function POST(request: Request, { params }: RouteContext<"/api/mailer/webhook/[secret]">) {
  const expected = mailerConfig().webhookSecret;
  const { secret } = await params;
  if (!expected || !safeEqual(secret, expected)) {
    return Response.json({ error: "unauthorized" }, { status: 401, headers: NO_STORE });
  }
  const raw = await request.text();
  if (raw.length > 1_000_000) return Response.json({ error: "payload too large" }, { status: 413, headers: NO_STORE });
  let body: unknown;
  try {
    body = raw ? JSON.parse(raw) : null;
  } catch {
    return Response.json({ ok: true, ignored: true }, { headers: NO_STORE });
  }
  // Brevo sends one event per request, or an array when batching is switched on.
  const events = (Array.isArray(body) ? body : [body]).filter(
    (e): e is BrevoEvent => Boolean(e) && typeof e === "object",
  );
  let applied = 0;
  for (const event of events.slice(0, 500)) {
    try {
      if ((await applyBrevoEvent(event)) === "applied") applied++;
    } catch (error) {
      console.error("[mailer] webhook event failed:", error);
    }
  }
  return Response.json({ ok: true, applied }, { headers: NO_STORE });
}
