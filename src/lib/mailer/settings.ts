import "server-only";
import { eq } from "drizzle-orm";
import { absoluteUrl, formattedAddress, siteConfig } from "@/config/site";
import { getDb, type Executor } from "../db";
import { mailerSettings, type MailerSettings } from "../db/schema";
import { mailerConfig } from "../env";
import type { MailerBrand, MailerFooter } from "./render";

const DEFAULTS: Omit<MailerSettings, "updatedAt"> & { updatedAt: Date | null } = {
  id: "global",
  paused: false,
  footerName: "Hello Tidy",
  footerAddress: null,
  fromName: "Hello Tidy",
  fromEmail: "contact@hellotidy.in",
  replyTo: "support@hellotidy.in",
  warmupStartedOn: null,
  warmupStartPerDay: 15,
  warmupGrowthPct: 40,
  maxPerDay: 280,
  sendHourStart: 10,
  sendHourEnd: 19,
  lastRunAt: null,
  lastRunError: null,
  updatedBy: null,
  updatedAt: null,
};

export type MailerSettingsView = typeof DEFAULTS;

/** The settings row (created by the migration), or the defaults if it's somehow missing. */
export async function getMailerSettings(db?: Executor): Promise<MailerSettingsView> {
  const conn = db ?? (await getDb());
  const [row] = await conn.select().from(mailerSettings).where(eq(mailerSettings.id, "global")).limit(1);
  return row ?? DEFAULTS;
}

export async function updateMailerSettings(
  patch: Partial<Omit<MailerSettings, "id" | "updatedAt">>,
  db?: Executor,
): Promise<void> {
  const conn = db ?? (await getDb());
  await conn
    .insert(mailerSettings)
    .values({ id: "global", ...patch })
    .onConflictDoUpdate({ target: mailerSettings.id, set: { ...patch, updatedAt: new Date() } });
}

export function mailerBrand(): MailerBrand {
  return { name: siteConfig.name, siteUrl: siteConfig.url, logoUrl: absoluteUrl("/email/logo.png") };
}

export function mailerFooter(s: Pick<MailerSettingsView, "footerName" | "footerAddress" | "replyTo" | "fromEmail">) {
  return {
    name: s.footerName,
    address: s.footerAddress?.trim() || formattedAddress(),
    contactEmail: s.replyTo || s.fromEmail,
  } satisfies MailerFooter;
}

/** Which environment variables are set. Only booleans: the values never leave the server. */
export function mailerEnvStatus() {
  const cfg = mailerConfig();
  return {
    apiKey: Boolean(cfg.apiKey),
    secret: Boolean(cfg.secret),
    cronSecret: Boolean(cfg.cronSecret),
    webhookSecret: Boolean(cfg.webhookSecret),
    /** Sending needs the API key and the unsubscribe secret. */
    canSend: Boolean(cfg.apiKey && cfg.secret),
  };
}
