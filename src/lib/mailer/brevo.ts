import "server-only";
import { mailerConfig } from "../env";

/*
 * Brevo's transactional email API, just the part the mailer uses:
 * POST /v3/smtp/email, one email per request (volume is a few hundred a day).
 * MAILER_BREVO_BASE_URL points it at scripts/fake-brevo.mjs for local tests.
 * The API key comes from the environment only: never the database or the browser.
 */

const TIMEOUT_MS = 20_000;

export interface OutgoingEmail {
  sender: { name: string; email: string };
  to: { email: string; name?: string };
  replyTo?: string | null;
  subject: string;
  html: string;
  text: string;
  headers?: Record<string, string>;
  tags?: string[];
}

export type SendOutcome =
  { ok: true; id: string } | { ok: false; error: string; /** worth trying again later */ transient: boolean };

/** 429 and 5xx are worth retrying; any other 4xx is a problem with the email or the account. */
export const isTransient = (status: number) => status === 429 || status >= 500;

export async function sendBrevoEmail(m: OutgoingEmail): Promise<SendOutcome> {
  const cfg = mailerConfig();
  if (!cfg.apiKey) return { ok: false, error: "BREVO_API_KEY is not set.", transient: false };
  const body = {
    sender: { name: m.sender.name, email: m.sender.email },
    to: [m.to.name ? { email: m.to.email, name: m.to.name } : { email: m.to.email }],
    ...(m.replyTo ? { replyTo: { email: m.replyTo } } : {}),
    subject: m.subject,
    htmlContent: m.html,
    textContent: m.text,
    ...(m.headers ? { headers: m.headers } : {}),
    ...(m.tags?.length ? { tags: m.tags } : {}),
  };
  try {
    const res = await fetch(`${cfg.baseUrl}/v3/smtp/email`, {
      method: "POST",
      headers: { "api-key": cfg.apiKey, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const raw = await res.text();
    let json: unknown = null;
    try {
      json = raw ? JSON.parse(raw) : null;
    } catch {
      // Keep the raw text for the error message.
    }
    const id = (json as { messageId?: unknown } | null)?.messageId;
    if (res.status >= 200 && res.status < 300 && typeof id === "string" && id) return { ok: true, id };
    const message =
      json && typeof json === "object" && "message" in json ? String((json as { message: unknown }).message) : raw;
    return {
      ok: false,
      error: `Brevo ${res.status}${message ? `: ${message}` : ""}`.slice(0, 500),
      transient: res.ok ? false : isTransient(res.status),
    };
  } catch (e) {
    const reason = e instanceof Error ? e.message : String(e);
    return { ok: false, error: `Couldn't reach Brevo: ${reason}`.slice(0, 500), transient: true };
  }
}
