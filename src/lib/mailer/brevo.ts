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

/**
 * What went wrong, which decides what happens to the email next:
 * - refused: Brevo won't take this one email. Trying again won't help.
 * - busy: too many requests, Brevo is down, or we couldn't connect. Try again later.
 * - account: Brevo takes nothing from us now (wrong key, no credits, not allowed).
 * - unsure: no clear answer came back, so it may have been sent. Never send it again.
 */
export type SendProblem = "refused" | "busy" | "account" | "unsure";

export type SendOutcome = { ok: true; id: string } | { ok: false; error: string; problem: SendProblem };

function problemFor(status: number): SendProblem {
  // Accepted, but without a message id we can read.
  if (status >= 200 && status < 300) return "unsure";
  // The gateway in front of Brevo passed it on, but got no answer in time (504) or none it could read (520).
  if (status === 504 || status === 520) return "unsure";
  if (status === 401 || status === 402 || status === 403) return "account";
  if (status === 429 || status >= 500) return "busy";
  return "refused";
}

/** True when there was no working connection yet, so the email can't have gone out. */
function neverConnected(cause: unknown): boolean {
  const e = cause as { code?: unknown; syscall?: unknown; message?: unknown; errors?: unknown } | null | undefined;
  // One error per address tried.
  if (Array.isArray(e?.errors) && e.errors.length > 0) return e.errors.every(neverConnected);
  return (
    e?.syscall === "connect" ||
    e?.syscall === "getaddrinfo" ||
    e?.code === "UND_ERR_CONNECT_TIMEOUT" ||
    // Node's words when it drops during the handshake; the email only follows after that.
    /before secure TLS connection was established/.test(String(e?.message))
  );
}

function noAnswer(e: unknown): SendOutcome {
  const error = e instanceof Error ? e : new Error(String(e));
  const cause = error.cause as { code?: unknown; message?: unknown } | undefined;
  const detail = String(cause?.message || cause?.code || error.message);
  if (neverConnected(cause)) {
    return { ok: false, problem: "busy", error: `Couldn't reach Brevo: ${detail}`.slice(0, 500) };
  }
  return {
    ok: false,
    problem: "unsure",
    error:
      error.name === "TimeoutError"
        ? `Brevo didn't answer within ${TIMEOUT_MS / 1000} seconds`
        : `The connection to Brevo broke: ${detail}`.slice(0, 500),
  };
}

export async function sendBrevoEmail(m: OutgoingEmail): Promise<SendOutcome> {
  const cfg = mailerConfig();
  if (!cfg.apiKey) return { ok: false, error: "BREVO_API_KEY is not set.", problem: "account" };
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
  let res: Response;
  try {
    res = await fetch(`${cfg.baseUrl}/v3/smtp/email`, {
      method: "POST",
      headers: { "api-key": cfg.apiKey, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (e) {
    return noAnswer(e);
  }
  // The status alone says what happened, even when the rest of the answer is lost.
  const raw = await res.text().catch(() => "");
  let json: unknown = null;
  try {
    json = raw ? JSON.parse(raw) : null;
  } catch {
    // Keep the raw text for the error message.
  }
  const id = (json as { messageId?: unknown } | null)?.messageId;
  if (res.ok && typeof id === "string" && id) return { ok: true, id };
  const problem = problemFor(res.status);
  const message =
    json && typeof json === "object" && "message" in json ? String((json as { message: unknown }).message) : raw;
  return {
    ok: false,
    problem,
    error: res.ok
      ? "Brevo took it but its answer was cut short"
      : `Brevo ${res.status}${message ? `: ${message}` : ""}`.slice(0, 500),
  };
}
