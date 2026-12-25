"use server";

import { and, eq, inArray, not, sql } from "drizzle-orm";
import { z } from "zod";
import type { ActionResult } from "@/lib/action-result";
import { failure } from "@/lib/admin-actions";
import { refreshAdminView as refresh } from "@/lib/admin-refresh";
import { recordAudit } from "@/lib/audit";
import { requireOwner } from "@/lib/auth/dal";
import { getDb } from "@/lib/db";
import { mailerCampaigns, mailerContacts, mailerSuppressions } from "@/lib/db/schema";
import { firstIssue, formObject, intField, istDateTimeField, optionalTextField, textField } from "@/lib/form";
import { audienceSchema, countAudience } from "@/lib/mailer/audience";
import { assertReady, cancelCampaign, startCampaign } from "@/lib/mailer/campaigns";
import { looksLikeEmail, normaliseTag } from "@/lib/mailer/csv";
import { contactVars, fieldKey, SAMPLE_VARS } from "@/lib/mailer/merge";
import { sendTestEmail } from "@/lib/mailer/runner";
import { getMailerSettings, updateMailerSettings } from "@/lib/mailer/settings";
import { suppress } from "@/lib/mailer/suppression";
import { istClock } from "@/lib/mailer/warmup";
import { UserError } from "@/lib/orders/errors";

/*
 * Write side of /admin/mailer. Owner only. Like every admin action: check the
 * owner, validate with zod, return failures as messages, write the audit log.
 */

export type MailerResult = { ok: boolean; message: string; id?: string };

const uuid = z.uuid("Invalid request");
const email = z.string().trim().toLowerCase().max(254).pipe(z.email("Enter a valid email address"));
const tag = z.string().transform(normaliseTag).pipe(z.string().min(1).max(40));

async function audit(actor: string, action: string, entityId: string | null, summary: string) {
  await recordAudit(await getDb(), { actor, action: `mailer.${action}`, entityType: "mailer", entityId, summary });
}

function fail(error: unknown, fallback: string): MailerResult {
  if (error instanceof z.ZodError) return { ok: false, message: firstIssue(error) };
  return failure(error, fallback) ?? { ok: false, message: fallback };
}

// ---------------------------------------------------------------- campaigns

const campaignInput = z.object({
  id: uuid.optional(),
  name: textField("Campaign name", 1, 100),
  subject: z.string().trim().max(200, "Subject is too long (max 200 characters)"),
  preheader: z.string().trim().max(200, "Preview text is too long (max 200 characters)"),
  bodyHtml: z.string().max(200_000, "The email is too long"),
  audience: audienceSchema,
});

/** Saves a draft. Only drafts (and scheduled campaigns, which go back to draft) can change. */
export async function saveCampaignAction(input: z.input<typeof campaignInput>): Promise<MailerResult> {
  const user = await requireOwner();
  try {
    const c = campaignInput.parse(input);
    const db = await getDb();
    const data = {
      name: c.name,
      subject: c.subject,
      preheader: c.preheader || null,
      bodyHtml: c.bodyHtml,
      audience: c.audience,
    };
    if (c.id) {
      const r = await db
        .update(mailerCampaigns)
        .set({ ...data, status: "draft", scheduledAt: null })
        .where(and(eq(mailerCampaigns.id, c.id), inArray(mailerCampaigns.status, ["draft", "scheduled"])))
        .returning({ id: mailerCampaigns.id });
      if (r.length !== 1) return { ok: false, message: "This campaign has already started, so it can't be changed." };
      await audit(user.email, "campaign.updated", c.id, `Saved campaign "${c.name}"`);
      refresh();
      return { ok: true, id: c.id, message: "Draft saved." };
    }
    const [row] = await db
      .insert(mailerCampaigns)
      .values({ ...data, createdBy: user.email })
      .returning({ id: mailerCampaigns.id });
    await audit(user.email, "campaign.created", row.id, `Created campaign "${c.name}"`);
    return { ok: true, id: row.id, message: "Draft saved." };
  } catch (error) {
    return fail(error, "Couldn't save the campaign.");
  }
}

export type AudienceCount =
  { ok: true; matched: number; suppressed: number; reachable: number } | { ok: false; message: string };

export async function previewAudienceAction(raw: unknown): Promise<AudienceCount> {
  await requireOwner();
  const parsed = audienceSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, message: firstIssue(parsed.error) };
  return { ok: true, ...(await countAudience(parsed.data)) };
}

/** Sends the editor's current content (saved or not) to one address, filled in as `asContact` would see it. */
export async function sendCampaignTestAction(input: {
  subject: string;
  preheader?: string;
  bodyHtml: string;
  to: string;
  asContact?: string;
}): Promise<MailerResult> {
  const user = await requireOwner();
  try {
    const p = z
      .object({
        to: email,
        asContact: z.union([email, z.literal("")]).optional(),
        subject: textField("Subject", 1, 200),
        preheader: z.string().trim().max(200).optional(),
        bodyHtml: z.string().max(200_000),
      })
      .parse(input);
    const db = await getDb();
    const [contact] = p.asContact
      ? await db.select().from(mailerContacts).where(eq(mailerContacts.email, p.asContact)).limit(1)
      : [];
    if (p.asContact && !contact) return { ok: false, message: `${p.asContact} isn't one of your contacts.` };
    const r = await sendTestEmail({
      to: p.to,
      vars: contact ? contactVars(contact) : { ...SAMPLE_VARS, email: p.to },
      campaign: { subject: p.subject, preheader: p.preheader ?? null, bodyHtml: p.bodyHtml },
    });
    await audit(
      user.email,
      "campaign.test",
      null,
      `Sent a test of "${p.subject}" to ${p.to}${r.ok ? "" : " (failed)"}`,
    );
    return r.ok
      ? { ok: true, message: `Test sent to ${p.to}. Check the inbox and spam.` }
      : { ok: false, message: r.error };
  } catch (error) {
    return fail(error, "Couldn't send the test.");
  }
}

/** Starts sending now. `expected` is the number the owner confirmed. */
export async function startCampaignAction(campaignId: string, expected: number): Promise<MailerResult> {
  const user = await requireOwner();
  try {
    const id = uuid.parse(campaignId);
    const q = await startCampaign(id, { expected: z.number().int().min(0).parse(expected) });
    if (!q) return { ok: false, message: "This campaign has already started." };
    await audit(user.email, "campaign.started", id, `Started sending to ${q.queued} people (${q.skipped} skipped)`);
    refresh();
    return { ok: true, id, message: `Queued for ${q.queued} people. Emails go out in small batches through the day.` };
  } catch (error) {
    return fail(error, "Couldn't start the campaign.");
  }
}

/** Schedules a saved draft. `at` is a datetime-local value, India time. */
export async function scheduleCampaignAction(campaignId: string, at: string): Promise<MailerResult> {
  const user = await requireOwner();
  try {
    const id = uuid.parse(campaignId);
    const when = istDateTimeField.parse(at);
    if (!when) return { ok: false, message: "Pick a date and time." };
    if (when.getTime() < Date.now() + 60_000) return { ok: false, message: "Pick a time at least a minute from now." };
    const db = await getDb();
    const [c] = await db.select().from(mailerCampaigns).where(eq(mailerCampaigns.id, id)).limit(1);
    assertReady(c);
    await db
      .update(mailerCampaigns)
      .set({ status: "scheduled", scheduledAt: when })
      .where(and(eq(mailerCampaigns.id, id), inArray(mailerCampaigns.status, ["draft", "scheduled"])));
    await audit(user.email, "campaign.scheduled", id, `Scheduled "${c.name}" for ${at.replace("T", " ")} IST`);
    refresh();
    return { ok: true, id, message: "Scheduled. Who gets it is worked out when it starts." };
  } catch (error) {
    return fail(error, "Couldn't schedule the campaign.");
  }
}

export async function unscheduleCampaignAction(campaignId: string): Promise<MailerResult> {
  const user = await requireOwner();
  try {
    const id = uuid.parse(campaignId);
    const db = await getDb();
    const r = await db
      .update(mailerCampaigns)
      .set({ status: "draft", scheduledAt: null })
      .where(and(eq(mailerCampaigns.id, id), eq(mailerCampaigns.status, "scheduled")))
      .returning({ name: mailerCampaigns.name });
    if (r.length !== 1) return { ok: false, message: "It isn't scheduled any more." };
    await audit(user.email, "campaign.unscheduled", id, `Unscheduled "${r[0].name}"`);
    refresh();
    return { ok: true, id, message: "Back to draft. Nothing will be sent." };
  } catch (error) {
    return fail(error, "Couldn't unschedule the campaign.");
  }
}

export async function cancelCampaignAction(campaignId: string): Promise<MailerResult> {
  const user = await requireOwner();
  try {
    const id = uuid.parse(campaignId);
    const r = await cancelCampaign(id);
    if (!r) return { ok: false, message: "It isn't sending any more." };
    await audit(user.email, "campaign.cancelled", id, `Stopped a campaign after ${r.sent} sent`);
    refresh();
    return { ok: true, id, message: `Stopped. ${r.sent} had already been sent.` };
  } catch (error) {
    return fail(error, "Couldn't stop the campaign.");
  }
}

export async function duplicateCampaignAction(campaignId: string): Promise<MailerResult> {
  const user = await requireOwner();
  try {
    const db = await getDb();
    const [c] = await db
      .select()
      .from(mailerCampaigns)
      .where(eq(mailerCampaigns.id, uuid.parse(campaignId)))
      .limit(1);
    if (!c) throw new UserError("Campaign not found.");
    const [row] = await db
      .insert(mailerCampaigns)
      .values({
        name: `${c.name} (copy)`.slice(0, 100),
        subject: c.subject,
        preheader: c.preheader,
        bodyHtml: c.bodyHtml,
        audience: c.audience,
        createdBy: user.email,
      })
      .returning({ id: mailerCampaigns.id });
    await audit(user.email, "campaign.duplicated", row.id, `Copied "${c.name}" to a new draft`);
    return { ok: true, id: row.id, message: "Copied to a new draft." };
  } catch (error) {
    return fail(error, "Couldn't copy the campaign.");
  }
}

export async function deleteCampaignAction(campaignId: string): Promise<MailerResult> {
  const user = await requireOwner();
  try {
    const id = uuid.parse(campaignId);
    const db = await getDb();
    const [c] = await db.select().from(mailerCampaigns).where(eq(mailerCampaigns.id, id)).limit(1);
    if (!c) throw new UserError("Campaign not found.");
    if (c.status === "sending" || c.status === "scheduled") {
      return { ok: false, message: "Stop or unschedule it first." };
    }
    await db.delete(mailerCampaigns).where(eq(mailerCampaigns.id, id));
    await audit(user.email, "campaign.deleted", id, `Deleted campaign "${c.name}" (${c.status})`);
    return { ok: true, message: `${c.name} deleted.` };
  } catch (error) {
    return fail(error, "Couldn't delete the campaign.");
  }
}

// ---------------------------------------------------------------- contacts

const contactRow = z.object({
  email: z.string().max(320),
  name: z.string().max(200).optional(),
  company: z.string().max(200).optional(),
  city: z.string().max(100).optional(),
  tags: z.array(z.string().max(60)).max(20).optional(),
  fields: z.record(z.string().max(80), z.string().max(1000)).optional(),
});

const importInput = z.object({
  rows: z.array(contactRow).max(1000),
  tags: z.array(tag).max(20).default([]),
  tagExisting: z.boolean().default(true),
  source: z.enum(["manual", "paste", "import"]),
});

export type ImportResult =
  | { ok: true; message: string; added: number; tagged: number; existing: number; invalid: number }
  | { ok: false; message: string };

const textArray = (values: string[]) =>
  sql`ARRAY[${sql.join(
    values.map((v) => sql`${v}`),
    sql`, `,
  )}]::text[]`;

/**
 * Adds contacts (up to 1,000 per call; the import dialog sends big files in
 * chunks). New addresses are created; existing ones only get the new tags
 * when `tagExisting` is on.
 */
export async function importContactsAction(input: z.input<typeof importInput>): Promise<ImportResult> {
  const user = await requireOwner();
  try {
    const { rows, tags, tagExisting, source } = importInput.parse(input);
    const seen = new Map<string, z.infer<typeof contactRow>>();
    let invalid = 0;
    for (const r of rows) {
      const e = r.email.trim().toLowerCase();
      if (!looksLikeEmail(e) || e.length > 254) {
        invalid++;
        continue;
      }
      if (!seen.has(e)) seen.set(e, r);
    }
    const emails = [...seen.keys()];
    const db = await getDb();
    const existing = new Set(
      emails.length
        ? (
            await db
              .select({ email: mailerContacts.email })
              .from(mailerContacts)
              .where(inArray(mailerContacts.email, emails))
          ).map((c) => c.email)
        : [],
    );
    const fresh = emails.filter((e) => !existing.has(e));
    const created = fresh.length
      ? await db
          .insert(mailerContacts)
          .values(
            fresh.map((e) => {
              const r = seen.get(e)!;
              const fields = Object.fromEntries(
                Object.entries(r.fields ?? {})
                  .map(([k, v]) => [fieldKey(k), v.trim()] as const)
                  .filter(([k, v]) => k && v),
              );
              const rowTags = (r.tags ?? []).map(normaliseTag).filter(Boolean);
              return {
                email: e,
                name: r.name?.trim() || null,
                company: r.company?.trim() || null,
                city: r.city?.trim() || null,
                tags: [...new Set([...tags, ...rowTags])].slice(0, 30),
                fields: Object.keys(fields).length ? fields : null,
                source,
              };
            }),
          )
          .onConflictDoNothing()
          .returning({ id: mailerContacts.id })
      : [];
    let tagged = 0;
    if (tagExisting && tags.length && existing.size) {
      const r = await db
        .update(mailerContacts)
        .set({ tags: sql`array(select distinct unnest(${mailerContacts.tags} || ${textArray(tags)}))` })
        .where(
          and(inArray(mailerContacts.email, [...existing]), not(sql`${mailerContacts.tags} @> ${textArray(tags)}`)),
        )
        .returning({ id: mailerContacts.id });
      tagged = r.length;
    }
    await audit(
      user.email,
      "contacts.imported",
      null,
      `${source === "import" ? "Imported" : "Added"} ${created.length} contacts (${existing.size} already there, ${invalid} invalid)${tags.length ? `, tags: ${tags.join(", ")}` : ""}`,
    );
    refresh();
    return {
      ok: true,
      message: "Contacts added.",
      added: created.length,
      tagged,
      existing: existing.size,
      invalid,
    };
  } catch (error) {
    const r = fail(error, "Couldn't add the contacts.");
    return { ok: false, message: r.message };
  }
}

const contactEdit = z.object({
  id: uuid,
  name: z.string().trim().max(200),
  company: z.string().trim().max(200),
  city: z.string().trim().max(100),
  tags: z.array(tag).max(30),
});

export async function updateContactAction(input: z.input<typeof contactEdit>): Promise<MailerResult> {
  const user = await requireOwner();
  try {
    const c = contactEdit.parse(input);
    const db = await getDb();
    const [row] = await db
      .update(mailerContacts)
      .set({ name: c.name || null, company: c.company || null, city: c.city || null, tags: [...new Set(c.tags)] })
      .where(eq(mailerContacts.id, c.id))
      .returning({ email: mailerContacts.email });
    if (!row) return { ok: false, message: "Contact not found." };
    await audit(user.email, "contacts.updated", c.id, `Edited ${row.email}`);
    refresh();
    return { ok: true, message: "Contact saved." };
  } catch (error) {
    return fail(error, "Couldn't save the contact.");
  }
}

export async function deleteContactsAction(ids: string[]): Promise<MailerResult> {
  const user = await requireOwner();
  try {
    const list = z.array(uuid).min(1).max(500).parse(ids);
    const db = await getDb();
    const r = await db
      .delete(mailerContacts)
      .where(inArray(mailerContacts.id, list))
      .returning({ email: mailerContacts.email });
    await audit(
      user.email,
      "contacts.deleted",
      null,
      `Deleted ${r.length} contact${r.length === 1 ? "" : "s"}${r.length <= 5 ? `: ${r.map((x) => x.email).join(", ")}` : ""}`,
    );
    refresh();
    return { ok: true, message: `${r.length} contact${r.length === 1 ? "" : "s"} deleted.` };
  } catch (error) {
    return fail(error, "Couldn't delete the contacts.");
  }
}

// ---------------------------------------------------------------- sending settings (forms)

const hour = (label: string, min: number, max: number) => intField(label, min, max);

export async function saveMailerSettingsAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const user = await requireOwner();
  const parsed = z
    .object({
      fromName: textField("Sender name", 1, 80),
      fromEmail: email,
      replyTo: email,
      footerName: textField("Footer name", 1, 80),
      footerAddress: optionalTextField("Footer address", 200),
      warmupStartPerDay: intField("First day's limit", 1, 300),
      warmupGrowthPct: intField("Daily growth", 0, 200),
      maxPerDay: intField("Most per day", 1, 300),
      sendHourStart: hour("Start hour", 0, 23),
      sendHourEnd: hour("End hour", 1, 24),
    })
    .refine((v) => v.sendHourEnd > v.sendHourStart, "The end hour must be after the start hour")
    .refine((v) => v.warmupStartPerDay <= v.maxPerDay, "The first day's limit can't be above the daily maximum")
    .safeParse(formObject(formData));
  if (!parsed.success) return { ok: false, message: firstIssue(parsed.error) };
  try {
    const before = await getMailerSettings();
    const changes = (Object.keys(parsed.data) as (keyof typeof parsed.data)[])
      .filter((k) => before[k] !== parsed.data[k])
      .map((k) => `${k}: ${String(before[k] ?? "default")} → ${String(parsed.data[k] ?? "default")}`);
    if (changes.length === 0) return { ok: true, message: "Nothing changed." };
    await updateMailerSettings({ ...parsed.data, updatedBy: user.email });
    await audit(user.email, "settings.updated", null, changes.join(", "));
  } catch (error) {
    return failure(error, "Couldn't save the settings.");
  }
  refresh();
  return { ok: true, message: "Saved." };
}

export async function setMailerPausedAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const user = await requireOwner();
  const paused = z.enum(["true", "false"]).safeParse(formData.get("paused"));
  if (!paused.success) return { ok: false, message: "Invalid request." };
  try {
    await updateMailerSettings({
      paused: paused.data === "true",
      // Resuming settles whatever made it pause itself.
      ...(paused.data === "false" ? { lastRunError: null } : {}),
      updatedBy: user.email,
    });
    await audit(
      user.email,
      paused.data === "true" ? "paused" : "resumed",
      null,
      paused.data === "true" ? "Paused all marketing email" : "Resumed marketing email",
    );
  } catch (error) {
    return failure(error, "Couldn't change it.");
  }
  refresh();
  return { ok: true, message: paused.data === "true" ? "All marketing email is paused." : "Sending resumed." };
}

/** Starts the warm-up again from day 0 (e.g. after a long break from sending). */
export async function restartWarmupAction(): Promise<ActionResult> {
  const user = await requireOwner();
  try {
    const today = istClock(new Date()).ymd;
    await updateMailerSettings({ warmupStartedOn: today, updatedBy: user.email });
    await audit(user.email, "warmup.restarted", null, `Restarted the warm-up from ${today}`);
  } catch (error) {
    return failure(error, "Couldn't restart the warm-up.");
  }
  refresh();
  return { ok: true, message: "Warm-up restarted. Today is day 1 again." };
}

// ---------------------------------------------------------------- do-not-email list (forms)

export async function addSuppressionsAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const user = await requireOwner();
  const raw = String(formData.get("emails") ?? "")
    .split(/[\s,;]+/)
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  const list = z
    .array(email)
    .min(1, "Enter at least one email address")
    .max(1000, "Up to 1,000 at a time")
    .safeParse([...new Set(raw)]);
  const note = optionalTextField("Note", 300).safeParse(String(formData.get("note") ?? ""));
  if (!list.success) return { ok: false, message: firstIssue(list.error) };
  if (!note.success) return { ok: false, message: firstIssue(note.error) };
  try {
    const db = await getDb();
    for (const e of list.data) await suppress(e, "manual", { note: note.data, createdBy: user.email }, db);
    await audit(
      user.email,
      "suppression.added",
      null,
      `Added ${list.data.length} to the do-not-email list${list.data.length <= 5 ? `: ${list.data.join(", ")}` : ""}`,
    );
  } catch (error) {
    return failure(error, "Couldn't add them.");
  }
  refresh();
  const n = list.data.length;
  return { ok: true, message: `${n} address${n === 1 ? "" : "es"} won't be emailed.` };
}

export async function removeSuppressionAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const user = await requireOwner();
  const parsed = email.safeParse(formData.get("email"));
  if (!parsed.success) return { ok: false, message: "Invalid request." };
  try {
    const db = await getDb();
    const r = await db
      .delete(mailerSuppressions)
      .where(eq(mailerSuppressions.email, parsed.data))
      .returning({ reason: mailerSuppressions.reason });
    if (!r.length) return { ok: false, message: "It isn't on the list any more." };
    await audit(
      user.email,
      "suppression.removed",
      null,
      `Removed ${parsed.data} from the do-not-email list (was ${r[0].reason})`,
    );
  } catch (error) {
    return failure(error, "Couldn't remove it.");
  }
  refresh();
  return { ok: true, message: `${parsed.data} can be emailed again.` };
}
