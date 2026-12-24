import "server-only";
import { shipyaariConfig } from "../env";
import type { ShipyaariDraft } from "./shipyaari-order";

/**
 * Minimal Shipyaari seller API client (https://docs.shipyaari.com).
 *
 * It only logs in and creates DRAFT orders, which are free. Never add
 * `placeOrderApiV3` here: that one books a courier and spends the wallet.
 *
 * What Shipyaari can't do: a draft's id isn't returned, and drafts can't be
 * changed or deleted through the API. Both are done by hand in its panel.
 */

export class ShipyaariError extends Error {
  constructor(
    message: string,
    readonly status: number,
    /** True when the request went out but no clear answer came back, so the draft may exist. */
    readonly unsure = false,
  ) {
    super(message);
    this.name = "ShipyaariError";
  }
}

type Config = NonNullable<ReturnType<typeof shipyaariConfig>>;
type Reply = { success?: boolean; message?: string; data?: unknown } | null;

// Tokens last a day; keep one per server instance for a few hours.
let cachedToken: { value: string; expiresAt: number } | null = null;
const TOKEN_TTL_MS = 6 * 60 * 60 * 1000;

// Shipyaari answers a wrong password with HTTP 500, so any refused login waits
// the full pause: a bad setting costs one attempt every ten minutes.
let loginPausedUntil = 0;
let lastLoginError = "";
const LOGIN_PAUSE_MS = 10 * 60 * 1000;

function replyMessage(data: Reply, status: number): string {
  return typeof data?.message === "string" && data.message.trim() ? data.message.trim() : `HTTP ${status}`;
}

async function token(config: Config): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now()) return cachedToken.value;
  if (Date.now() < loginPausedUntil) {
    throw new ShipyaariError(`login paused for a few minutes after: ${lastLoginError}`, 0);
  }
  let res: Response;
  try {
    res = await fetch(`${config.apiUrl}/api/v1/seller/signIn`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: config.email, password: config.password }),
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new ShipyaariError("couldn't reach Shipyaari to log in. Try again in a minute", 0);
  }
  const data = (await res.json().catch(() => null)) as Reply;
  const session = (Array.isArray(data?.data) ? data.data[0] : data?.data) as { token?: unknown } | null | undefined;
  if (!res.ok || data?.success !== true || typeof session?.token !== "string" || !session.token) {
    lastLoginError = replyMessage(data, res.status);
    loginPausedUntil = Date.now() + LOGIN_PAUSE_MS;
    throw new ShipyaariError(`login failed: ${lastLoginError}`, res.status);
  }
  cachedToken = { value: session.token, expiresAt: Date.now() + TOKEN_TTL_MS };
  return session.token;
}

/** Creates one draft order. Shipyaari returns no id, so success is all there is to know. */
export async function createShipyaariDraft(draft: ShipyaariDraft, retry = true): Promise<void> {
  const config = shipyaariConfig();
  if (!config) throw new ShipyaariError("Shipyaari is not configured", 0);
  const bearer = await token(config);
  let res: Response;
  try {
    res = await fetch(`${config.apiUrl}/api/v1/order/placeDraftOrderApi`, {
      method: "POST",
      headers: { Authorization: `Bearer ${bearer}`, "Content-Type": "application/json" },
      body: JSON.stringify(draft),
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    throw new ShipyaariError("no reply", 0, true);
  }
  // Refused before anything was created, so a fresh login may try once more.
  if (res.status === 401 && retry) {
    cachedToken = null;
    return createShipyaariDraft(draft, false);
  }
  const data = (await res.json().catch(() => null)) as Reply;
  // Some of its APIs answer 200 with an error message, so check `success` too.
  if (res.ok && data?.success === true) return;
  // A gateway page or an unreadable 200 doesn't say whether the draft was made.
  const unsure = data === null && (res.ok || res.status >= 500);
  throw new ShipyaariError(replyMessage(data, res.status), res.status, unsure);
}
