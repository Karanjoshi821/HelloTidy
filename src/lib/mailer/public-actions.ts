"use server";

import { z } from "zod";
import { resubscribe, suppress, verifyUnsubscribeToken } from "./suppression";

// The unsubscribe page's actions. Public on purpose: the signed token in the
// link is the permission, and it only ever acts on its own address.

const token = z.string().min(10).max(600);

export async function unsubscribeWithToken(raw: string): Promise<{ ok: boolean }> {
  const parsed = token.safeParse(raw);
  const email = parsed.success ? verifyUnsubscribeToken(parsed.data) : null;
  if (!email) return { ok: false };
  await suppress(email, "unsubscribed", { note: "Unsubscribe page" });
  return { ok: true };
}

/** Undo for someone who unsubscribed by mistake. Bounces and spam reports stay blocked. */
export async function resubscribeWithToken(raw: string): Promise<{ ok: boolean }> {
  const parsed = token.safeParse(raw);
  const email = parsed.success ? verifyUnsubscribeToken(parsed.data) : null;
  if (!email) return { ok: false };
  await resubscribe(email);
  return { ok: true };
}
