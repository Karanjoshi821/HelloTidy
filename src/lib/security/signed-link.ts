import "server-only";
import { appSecret } from "../env";
import { hmacSha256Hex, safeEqual } from "./crypto";

/**
 * Links that stop working after 15 minutes, for the admin app: it opens an
 * invoice or an email preview in the phone's browser, which has no admin
 * session. The link holds no session either, only an HMAC of what it opens
 * and when it expires.
 */
const LINK_TTL_MS = 15 * 60_000;

function signature(subject: string, expires: number): string {
  return hmacSha256Hex(appSecret(), `${subject}:${expires}`);
}

/** `subject` names exactly one thing, e.g. "invoice:<order id>". `query` goes on the end of its URL. */
export function signLink(subject: string, now = Date.now()): { query: string; expiresAt: Date } {
  const expires = now + LINK_TTL_MS;
  return { query: `exp=${expires}&sig=${signature(subject, expires)}`, expiresAt: new Date(expires) };
}

export function verifyLink(subject: string, exp: string | null, sig: string | null, now = Date.now()): boolean {
  const expires = Number(exp);
  if (!Number.isSafeInteger(expires) || expires < now || expires > now + LINK_TTL_MS) return false;
  if (!sig || !/^[0-9a-f]{64}$/.test(sig)) return false;
  return safeEqual(sig, signature(subject, expires));
}
