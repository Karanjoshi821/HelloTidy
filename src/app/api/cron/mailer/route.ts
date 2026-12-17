import { mailerConfig } from "@/lib/env";
import { recordRunError, runMailer } from "@/lib/mailer/runner";
import { safeEqual } from "@/lib/security/crypto";

/**
 * The mailer's worker (src/lib/mailer/runner.ts), called every 10 minutes by
 * the crontab on the database server:
 *   curl -fsS -X POST -H "Authorization: Bearer $MAILER_CRON_SECRET" https://hellotidy.in/api/cron/mailer
 * Only POST: GET answers 405.
 */

const NO_STORE = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  const secret = mailerConfig().cronSecret;
  if (!secret) return Response.json({ configured: false }, { status: 503, headers: NO_STORE });
  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!token || !safeEqual(token, secret)) {
    return Response.json({ error: "unauthorized" }, { status: 401, headers: NO_STORE });
  }
  try {
    const summary = await runMailer();
    return Response.json({ ok: true, ...summary }, { headers: NO_STORE });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("[mailer] worker run failed:", error);
    await recordRunError(message).catch(() => undefined);
    return Response.json(
      { ok: false, error: "The run failed. See the server logs." },
      { status: 500, headers: NO_STORE },
    );
  }
}
