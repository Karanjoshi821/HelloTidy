import { generateKeyPairSync, randomUUID } from "node:crypto";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { eq, sql } from "drizzle-orm";
import MailerSendingPage from "@/app/admin/(panel)/mailer/sending/page";
import { setMailerPausedAction } from "@/app/admin/mailer-actions";
import { POST as cronPost } from "@/app/api/cron/mailer/route";
import { POST as oneClickPost } from "@/app/api/mailer/unsubscribe/[token]/route";
import { POST as webhookPost } from "@/app/api/mailer/webhook/[secret]/route";
import { getDb } from "@/lib/db";
import {
  adminSessions,
  adminUsers,
  auditLog,
  mailerCampaigns,
  mailerContacts,
  mailerSends,
  mailerSettings,
  mailerSuppressions,
  type MailerSettings,
} from "@/lib/db/schema";
import { countAudience } from "@/lib/mailer/audience";
import { troubleWithLastEmails } from "@/lib/mailer/auto-pause";
import { startCampaign } from "@/lib/mailer/campaigns";
import { guessColumns, hasHeaderRow, parseCsv, parsePasted, splitTags } from "@/lib/mailer/csv";
import { contactVars, fieldKey, mergeHtml, mergeText } from "@/lib/mailer/merge";
import { BACKOFF_MS, buildEmail, MAX_ATTEMPTS, recordRunError, runMailer } from "@/lib/mailer/runner";
import { getMailerSettings } from "@/lib/mailer/settings";
import { suppress, unsubscribeToken, verifyUnsubscribeToken } from "@/lib/mailer/suppression";
import { applyBrevoEvent } from "@/lib/mailer/webhook";
import {
  allowanceThisRun,
  capForDay,
  capSchedule,
  capToday,
  inSendWindow,
  runsLeftInWindow,
  type PacingSettings,
} from "@/lib/mailer/warmup";
import { registerDevice } from "@/lib/mobile/devices";

vi.mock("@/lib/auth/dal", () => ({ requireOwner: async () => ({ email: "owner@hellotidy.test" }) }));

/** A moment on a given India date and time. */
const ist = (ymd: string, hhmm: string) => new Date(`${ymd}T${hhmm}:00+05:30`);
const DAY = "2027-01-05";

const pacing = (over: Partial<PacingSettings> = {}): PacingSettings => ({
  warmupStartedOn: null,
  warmupStartPerDay: 15,
  warmupGrowthPct: 40,
  maxPerDay: 280,
  sendHourStart: 10,
  sendHourEnd: 19,
  ...over,
});

function configure() {
  vi.stubEnv("BREVO_API_KEY", "test-brevo-key");
  vi.stubEnv("MAILER_SECRET", "test-mailer-secret");
  vi.stubEnv("MAILER_BREVO_BASE_URL", "https://brevo.test");
}

type Sent = { url: string; apiKey: string | null; body: Record<string, unknown> & { to: { email: string }[] } };

const answer = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });
/** What fetch throws when no answer comes in time. */
const silence = () => new DOMException("The operation was aborted due to timeout", "TimeoutError");
/** What fetch throws when the connection breaks, and when there never was one. */
const fetchFailed = (code: string, syscall?: string, message = code) =>
  new TypeError("fetch failed", { cause: Object.assign(new Error(message), { code, syscall }) });
const NOT_ENCRYPTED = "Client network socket disconnected before secure TLS connection was established";

/**
 * A fake Brevo: everyone gets 201 and a message id, unless `reply` says
 * otherwise. Pushes to the owner's phone land in `alerts`.
 */
function fakeBrevo(
  reply: (to: string) => Response | Error | undefined | Promise<Response | undefined> = () => undefined,
) {
  const sent: Sent[] = [];
  const alerts: string[] = [];
  let n = 0;
  const fetchMock = vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input);
    if (url === "https://oauth2.googleapis.com/token") return answer(200, { access_token: "t", expires_in: 3600 });
    const body = JSON.parse(String(init?.body));
    if (url.startsWith("https://fcm.googleapis.com/")) {
      // Takes a moment, so an alert that nobody waits for comes too late.
      await new Promise((r) => setTimeout(r, 100));
      alerts.push(body.message.notification.body);
      return answer(200, {});
    }
    sent.push({ url, apiKey: new Headers(init?.headers).get("api-key"), body });
    const r = await reply(body.to[0].email);
    if (r instanceof Error) throw r;
    return r ?? answer(201, { messageId: `<m${++n}@relay.test>` });
  });
  vi.stubGlobal("fetch", fetchMock);
  return { sent, alerts, fetchMock };
}

/** The owner's phone, signed in to the admin app with alerts on. */
async function ownerPhone() {
  const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  vi.stubEnv("FIREBASE_PROJECT_ID", "test");
  vi.stubEnv("FIREBASE_CLIENT_EMAIL", "push@test.iam.gserviceaccount.com");
  vi.stubEnv("FIREBASE_PRIVATE_KEY", privateKey.export({ type: "pkcs8", format: "pem" }).toString());
  const db = await getDb();
  const [user] = await db
    .insert(adminUsers)
    .values({ email: "owner@hellotidy.test", name: "Owner", passwordHash: "x", role: "owner" })
    .returning();
  const sessionId = randomUUID();
  const hour = new Date(Date.now() + 3_600_000);
  await db.insert(adminSessions).values({ id: sessionId, userId: user.id, expiresAt: hour });
  await registerDevice({
    userId: user.id,
    sessionId,
    token: "owner-phone",
    platform: "android",
    deviceName: null,
    prefs: { notifyOrders: true, notifyAlerts: true, notifyMessages: true },
  });
}

async function reset(settings: Partial<MailerSettings> = {}) {
  const db = await getDb();
  await db.delete(mailerSends);
  await db.delete(mailerSuppressions);
  await db.delete(mailerCampaigns);
  await db.delete(mailerContacts);
  await db.delete(auditLog);
  await db.delete(adminUsers);
  await db
    .update(mailerSettings)
    .set({
      paused: false,
      warmupStartedOn: null,
      warmupStartPerDay: 100,
      warmupGrowthPct: 40,
      maxPerDay: 280,
      sendHourStart: 0,
      sendHourEnd: 24,
      lastRunAt: null,
      lastRunError: null,
      ...settings,
    })
    .where(eq(mailerSettings.id, "global"));
}

async function contacts(...rows: { email: string; name?: string; company?: string; tags?: string[] }[]) {
  const db = await getDb();
  await db.insert(mailerContacts).values(rows.map((r) => ({ tags: [], ...r })));
}

async function campaign(over: Partial<typeof mailerCampaigns.$inferInsert> = {}) {
  const db = await getDb();
  const [row] = await db
    .insert(mailerCampaigns)
    .values({
      name: "Test campaign",
      subject: "Hi {{first_name|there}}",
      preheader: "Cleaner walls for {{company|your business}}",
      bodyHtml: "<p>Hello {{company|friend}}</p>",
      ...over,
    })
    .returning();
  return row;
}

async function sendRows(campaignId: string) {
  const db = await getDb();
  const rows = await db.select().from(mailerSends).where(eq(mailerSends.campaignId, campaignId));
  return Object.fromEntries(rows.map((r) => [r.email, r]));
}

async function campaignRow(id: string) {
  const db = await getDb();
  const [row] = await db.select().from(mailerCampaigns).where(eq(mailerCampaigns.id, id));
  return row;
}

beforeEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("merge fields", () => {
  it("fills in values, uses fallbacks and drops unknown fields", () => {
    const vars = contactVars({
      email: "Asha@Example.com",
      name: "  Asha Rao ",
      company: "Rao Interiors",
      city: "Noida",
      fields: { "Shop Area": "Sector 18", empty: null },
    });
    expect(vars).toMatchObject({ first_name: "Asha", name: "Asha Rao", company: "Rao Interiors", city: "Noida" });
    expect(vars.shop_area).toBe("Sector 18");
    expect(mergeText("Hi {{ first_name | there }}, {{city}} {{nope}}!", vars)).toBe("Hi Asha, Noida !");
    expect(mergeText("Hi {{first_name|there}}", contactVars({ email: "x@y.in" }))).toBe("Hi there");
    expect(mergeText("{{shop_area}}", vars)).toBe("Sector 18");
    expect(fieldKey(" First Name ")).toBe("first_name");
  });

  it("escapes contact values in HTML but not the owner's fallback", () => {
    const vars = contactVars({ email: "x@y.in", name: '<script>alert("x")</script>', company: "A & B" });
    expect(mergeHtml("<p>{{name}} from {{company}}</p>", vars)).toBe(
      "<p>&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; from A &amp; B</p>",
    );
    expect(mergeHtml("{{city|<b>your city</b>}}", vars)).toBe("<b>your city</b>");
  });
});

describe("unsubscribe tokens", () => {
  it("round-trips and refuses tampered or unsigned tokens", () => {
    configure();
    const token = unsubscribeToken("Priya@Example.com");
    expect(verifyUnsubscribeToken(token)).toBe("priya@example.com");

    const [, sig] = token.split(".");
    const forged = `${Buffer.from("someone@else.com").toString("base64url")}.${sig}`;
    expect(verifyUnsubscribeToken(forged)).toBeNull();
    expect(verifyUnsubscribeToken(`${token.slice(0, -2)}xx`)).toBeNull();
    expect(verifyUnsubscribeToken("not-a-token")).toBeNull();

    vi.stubEnv("MAILER_SECRET", "another-secret");
    expect(verifyUnsubscribeToken(token)).toBeNull();
    vi.stubEnv("MAILER_SECRET", "");
    expect(verifyUnsubscribeToken(token)).toBeNull();
  });
});

describe("rendering", () => {
  it("builds a branded email with the unsubscribe link, footer, plain text and one-click headers", async () => {
    configure();
    const settings = await getMailerSettings();
    const email = buildEmail(
      { id: "c1", subject: "Hi {{first_name|there}}", preheader: "For {{company}}", bodyHtml: "<p>Hello</p>" },
      { ...settings, footerAddress: null },
      { email: "asha@example.com", name: "Asha Rao" },
      contactVars({ email: "asha@example.com", name: "Asha Rao", company: "Rao Interiors" }),
    );
    const token = unsubscribeToken("asha@example.com");
    expect(email.subject).toBe("Hi Asha");
    expect(email.html).toContain(`/unsubscribe/${token}`);
    expect(email.html).toContain("/email/logo.png");
    expect(email.html).toContain("For Rao Interiors");
    expect(email.html).toContain("could help your business. Not interested?");
    expect(email.html).toContain(settings.replyTo);
    expect(email.text).toContain(`/unsubscribe/${token}`);
    expect(email.text).toContain("Hello");
    expect(email.headers?.["List-Unsubscribe"]).toContain(`/api/mailer/unsubscribe/${token}>`);
    expect(email.headers?.["List-Unsubscribe-Post"]).toBe("List-Unsubscribe=One-Click");
    expect(email.sender).toEqual({ name: settings.fromName, email: settings.fromEmail });
    expect(email.replyTo).toBe(settings.replyTo);
    expect(email.tags).toEqual(["c1"]);
    expect(`${email.html}${email.text}`).not.toContain(String.fromCharCode(0x2014));
  });
});

describe("warm-up maths", () => {
  it("grows from the first day's limit and stops at the maximum", () => {
    const s = pacing();
    expect(capForDay(s, 0)).toBe(15);
    expect(capForDay(s, 1)).toBe(21);
    expect(capForDay(s, 3)).toBe(41);
    expect(capForDay(s, 10)).toBe(280);
    expect(capForDay(s, 400)).toBe(280);
    expect(capToday(pacing({ warmupStartedOn: "2027-01-02" }), ist(DAY, "12:00"))).toBe(41);
    expect(capToday(pacing(), ist(DAY, "12:00"))).toBe(15);
    const schedule = capSchedule(pacing(), ist(DAY, "12:00"), 14);
    expect(schedule).toHaveLength(14);
    expect(schedule[0]).toEqual({ ymd: DAY, day: 0, cap: 15 });
    expect(schedule[13].cap).toBe(280);
  });

  it("only sends inside the India-time window and spreads the day's limit across runs", () => {
    const s = pacing();
    expect(inSendWindow(s, ist(DAY, "09:59"))).toBe(false);
    expect(inSendWindow(s, ist(DAY, "10:00"))).toBe(true);
    expect(inSendWindow(s, ist(DAY, "18:59"))).toBe(true);
    expect(inSendWindow(s, ist(DAY, "19:00"))).toBe(false);
    expect(runsLeftInWindow(s, ist(DAY, "10:00"))).toBe(54);
    expect(allowanceThisRun(s, ist(DAY, "10:00"), 0)).toBe(1);
    expect(allowanceThisRun(s, ist(DAY, "18:50"), 5)).toBe(10);
    expect(allowanceThisRun(s, ist(DAY, "12:00"), 15)).toBe(0);
    expect(allowanceThisRun(s, ist(DAY, "08:00"), 0)).toBe(0);
  });
});

describe("CSV and pasted lists", () => {
  it("parses quotes, other delimiters and a BOM, and guesses the columns", () => {
    const rows = parseCsv(
      '﻿Name;E-mail;Company;City;Tags\n"Rao, Asha";asha@example.com;"Rao ""Best"" Co";Noida;salon, b2b\n',
    );
    expect(rows).toEqual([
      ["Name", "E-mail", "Company", "City", "Tags"],
      ["Rao, Asha", "asha@example.com", 'Rao "Best" Co', "Noida", "salon, b2b"],
    ]);
    expect(hasHeaderRow(rows)).toBe(true);
    expect(guessColumns(rows[0], rows.slice(1))).toEqual({ email: 1, name: 0, company: 2, city: 3, tags: 4 });
    expect(guessColumns(["a", "b"], [["x", "p@q.in"]]).email).toBe(1);
    expect(splitTags("Salon Owners; b2b,b2b")).toEqual(["salon-owners", "b2b"]);
  });

  it("reads pasted lines in the common shapes", () => {
    expect(parsePasted("a@x.in\nAmit Verma <amit@x.in>\nPriya, priya@x.in\nnot an email")).toEqual([
      { email: "a@x.in", name: undefined },
      { email: "amit@x.in", name: "Amit Verma" },
      { email: "priya@x.in", name: "Priya" },
      { email: "not an email" },
    ]);
  });
});

describe("the worker", () => {
  it("sends, skips suppressed, and carries on after an address Brevo refuses", async () => {
    configure();
    await reset();
    const { sent } = fakeBrevo((to) =>
      to.startsWith("bad4") ? answer(400, { code: "invalid_parameter", message: "email is not valid" }) : undefined,
    );
    await contacts(
      { email: "asha@ok.test", name: "Asha Rao", company: "Rao Interiors", tags: ["salon"] },
      { email: "ben@ok.test", tags: ["salon"] },
      { email: "off@ok.test", tags: ["salon"] },
      { email: "bad4@ok.test", tags: ["salon"] },
      { email: "late@ok.test", tags: ["salon"] },
      { email: "other@ok.test", tags: ["gym"] },
    );
    await suppress("off@ok.test", "unsubscribed");
    const c = await campaign({ audience: { tags: ["salon"], excludeTags: [] } });
    expect(await countAudience({ tags: ["salon"], excludeTags: [] })).toEqual({
      matched: 5,
      suppressed: 1,
      reachable: 4,
    });

    const t0 = ist(DAY, "23:00");
    expect(await startCampaign(c.id, { now: t0, expected: 4 })).toEqual({ queued: 4, skipped: 1 });
    await suppress("late@ok.test", "unsubscribed"); // after queueing: re-checked before sending

    const run = await runMailer(t0);
    expect(run).toMatchObject({ configured: true, sent: 2, failed: 1, retrying: 0, skipped: 1, finished: 1 });
    expect(sent.map((s) => s.body.to[0].email).sort()).toEqual(["asha@ok.test", "bad4@ok.test", "ben@ok.test"]);
    const asha = sent.find((s) => s.body.to[0].email === "asha@ok.test")!;
    expect(asha.url).toBe("https://brevo.test/v3/smtp/email");
    expect(asha.apiKey).toBe("test-brevo-key");
    expect(asha.body.subject).toBe("Hi Asha");
    expect(asha.body.tags).toEqual([c.id]);
    expect(String(asha.body.htmlContent)).toContain("Hello Rao Interiors");
    expect((asha.body.headers as Record<string, string>)["List-Unsubscribe"]).toContain("/api/mailer/unsubscribe/");

    const rows = await sendRows(c.id);
    expect(rows["asha@ok.test"]).toMatchObject({ status: "sent", providerMessageId: expect.stringMatching(/^<m\d@/) });
    expect(rows["bad4@ok.test"]).toMatchObject({
      status: "failed",
      error: "Brevo 400: email is not valid",
      sentAt: null,
    });
    expect(rows["off@ok.test"].status).toBe("skipped");
    expect(rows["late@ok.test"]).toMatchObject({ status: "skipped", claimedAt: null });
    expect(await getMailerSettings()).toMatchObject({ warmupStartedOn: DAY, lastRunError: null });
    expect(await campaignRow(c.id)).toMatchObject({ status: "sent", total: 5, sent: 2, failed: 1, skipped: 2 });
  });

  it("keeps to today's warm-up limit and spreads it across runs", async () => {
    configure();
    await reset({ warmupStartPerDay: 2, warmupStartedOn: DAY });
    const { sent } = fakeBrevo();
    await contacts(...["a", "b", "c", "d", "e"].map((x) => ({ email: `${x}@cap.test` })));
    const c = await campaign();
    const t0 = ist(DAY, "20:00");
    await startCampaign(c.id, { now: t0 });

    expect(await runMailer(t0)).toMatchObject({ sent: 1, capToday: 2, sentToday: 1, allowedThisRun: 1 });
    expect(await runMailer(new Date(t0.getTime() + 10 * 60_000))).toMatchObject({ sent: 1, sentToday: 2 });
    expect(await runMailer(new Date(t0.getTime() + 20 * 60_000))).toMatchObject({
      sent: 0,
      capToday: 2,
      sentToday: 2,
      allowedThisRun: 0,
    });
    expect(sent).toHaveLength(2);

    // The next day's limit is 40% higher (3); the new day's count starts again.
    const next = await runMailer(ist("2027-01-06", "20:00"));
    expect(next).toMatchObject({ sent: 1, capToday: 3, sentToday: 1 });
    expect((await campaignRow(c.id)).status).toBe("sending");
  });

  it("does nothing outside sending hours, while paused, or before it's set up", async () => {
    configure();
    await reset({ sendHourStart: 10, sendHourEnd: 19 });
    const { fetchMock } = fakeBrevo();
    await contacts({ email: "a@window.test" });
    const c = await campaign();
    await startCampaign(c.id, { now: ist(DAY, "07:00") });

    expect(await runMailer(ist(DAY, "08:00"))).toMatchObject({ inWindow: false, sent: 0 });
    const db = await getDb();
    await db.update(mailerSettings).set({ paused: true });
    expect(await runMailer(ist(DAY, "12:00"))).toMatchObject({ paused: true, sent: 0 });
    await db.update(mailerSettings).set({ paused: false });
    vi.stubEnv("BREVO_API_KEY", "");
    expect(await runMailer(ist(DAY, "12:00"))).toMatchObject({ configured: false, missing: ["BREVO_API_KEY"] });
    expect(fetchMock).not.toHaveBeenCalled();
    expect((await getMailerSettings()).lastRunAt).not.toBeNull();
  });

  it("starts scheduled campaigns when they're due", async () => {
    configure();
    await reset();
    fakeBrevo();
    await contacts({ email: "a@sched.test" });
    const c = await campaign({ status: "scheduled", scheduledAt: ist(DAY, "12:00") });
    expect((await runMailer(ist(DAY, "11:50"))).started).toBe(0);
    expect(await runMailer(ist(DAY, "12:00"))).toMatchObject({ started: 1, sent: 1, finished: 1 });
    expect((await campaignRow(c.id)).status).toBe("sent");
  });
});

describe("when something goes wrong", () => {
  const t0 = ist(DAY, "20:00");
  /** A run some minutes after t0. */
  const at = (minutes: number) => new Date(t0.getTime() + minutes * 60_000);

  /** The day before's emails, newest first. */
  async function yesterday(n: number, patch: (i: number) => Partial<typeof mailerSends.$inferInsert>) {
    const c = await campaign({ status: "sent" });
    const db = await getDb();
    await db.insert(mailerSends).values(
      Array.from({ length: n }, (_, i) => ({
        campaignId: c.id,
        email: `old${i}@old.test`,
        status: "sent" as const,
        sentAt: new Date(ist("2027-01-04", "18:00").getTime() - i * 60_000),
        ...patch(i),
      })),
    );
  }

  /** A campaign to n people that has just started. */
  async function sending(n: number) {
    await contacts(...Array.from({ length: n }, (_, i) => ({ email: `p${i}@now.test` })));
    const c = await campaign();
    await startCampaign(c.id, { now: t0 });
    return c;
  }

  /** The owner presses "Resume sending" at a moment on the test's clock. */
  async function resume(when: Date) {
    const form = new FormData();
    form.set("paused", "false");
    expect(await setMailerPausedAction(null, form)).toMatchObject({ ok: true });
    const db = await getDb();
    await db.update(auditLog).set({ createdAt: when }).where(eq(auditLog.action, "mailer.resumed"));
  }

  it("pauses itself at 5 bounces in the last 100, alerts the phone once, and counts afresh after Resume", async () => {
    configure();
    await reset();
    await ownerPhone();
    const { sent, alerts } = fakeBrevo();
    // Four bounces among the last 100, and more before those, which no longer count.
    await yesterday(110, (i) => (i < 4 || i >= 100 ? { bouncedAt: at(-60) } : {}));
    const c = await sending(8);
    expect(await runMailer(t0)).toMatchObject({ paused: false, sent: 5 });

    const id = Object.values(await sendRows(c.id)).find((r) => r.providerMessageId)!.providerMessageId!;
    await applyBrevoEvent({ event: "hard_bounce", "message-id": id });
    const reason = "Paused by itself: 5 of the last 100 emails bounced. Look into it, then press Resume sending.";
    expect(await runMailer(at(10))).toMatchObject({ paused: true, sent: 0, problem: reason });
    expect(await getMailerSettings()).toMatchObject({ paused: true, lastRunError: reason, lastRunAt: at(10) });
    expect(alerts).toEqual([
      "Marketing email paused itself. 5 of the last 100 emails bounced. Look into it, then press Resume sending in the Mailer.",
    ]);
    const db = await getDb();
    expect(await db.select().from(auditLog)).toMatchObject([{ action: "mailer.paused", actor: "system" }]);

    // It stays off with the reason in view, whatever later runs do, and doesn't alert again.
    expect(await runMailer(at(20))).toMatchObject({ paused: true, sent: 0 });
    await recordRunError("database away");
    expect((await getMailerSettings()).lastRunError).toBe(reason);
    expect(alerts).toHaveLength(1);
    expect(sent).toHaveLength(5);
    expect((await campaignRow(c.id)).status).toBe("sending");

    await resume(at(25));
    expect(await getMailerSettings()).toMatchObject({ paused: false, lastRunError: null });
    expect(await runMailer(at(30))).toMatchObject({ paused: false, sent: 3, finished: 1 });
    expect(alerts).toHaveLength(1);
  });

  it("pauses itself at 2 spam reports", async () => {
    configure();
    await reset();
    const { sent } = fakeBrevo();
    await yesterday(30, (i) => (i === 0 ? { complainedAt: at(-60) } : {}));
    await sending(6);
    expect(await runMailer(t0)).toMatchObject({ paused: false, sent: 5 });
    await applyBrevoEvent({ event: "spam", "message-id": "<m3@relay.test>" });
    expect(await runMailer(at(10))).toMatchObject({
      paused: true,
      problem: expect.stringContaining("2 of the last 35 emails were marked as spam."),
    });
    expect(sent).toHaveLength(5);
  });

  it.each([
    [
      401,
      "We have detected you are using an unrecognised IP address 2001:0db8:85a3:0000:0000:8a2e:0370:7334.\nIf you performed this action make sure to add the new IP address in this link: https://app.brevo.com/security/authorised_ips",
    ],
    [402, "Not enough credits"],
    [403, "Your account is under validation"],
  ])("a refused account (%i) pauses it and keeps every email in the queue", async (status, message) => {
    configure();
    await reset();
    await ownerPhone();
    let up = false;
    const { sent, alerts } = fakeBrevo(() => (up ? undefined : answer(status, { message })));
    const c = await sending(3);

    // All of it on one line: the phone alert stops at a line break.
    const said = message.replace("\n", " ");
    const why = `Brevo refused to send (Brevo ${status}: ${said}). The waiting emails are still in the queue.`;
    expect(await runMailer(t0)).toMatchObject({
      paused: true,
      sent: 0,
      failed: 0,
      problem: expect.stringContaining(why),
    });
    expect(sent).toHaveLength(1);
    expect(alerts).toEqual([expect.stringContaining(why)]);
    expect(await getMailerSettings()).toMatchObject({ paused: true, lastRunError: expect.stringContaining(why) });
    for (const r of Object.values(await sendRows(c.id))) {
      expect(r).toMatchObject({ status: "pending", attempts: 0, sentAt: null, claimedAt: null });
    }

    up = true;
    await resume(at(5));
    expect(await runMailer(at(10))).toMatchObject({ paused: false, sent: 3, finished: 1 });
    expect(await campaignRow(c.id)).toMatchObject({ status: "sent", sent: 3, failed: 0 });
  });

  it.each([
    ["429", () => answer(429, { message: "Too many requests" }), "Brevo 429: Too many requests"],
    ["500", () => answer(500, { message: "Internal error" }), "Brevo 500: Internal error"],
    ["502", () => new Response("Bad gateway", { status: 502 }), "Brevo 502: Bad gateway"],
    ["503", () => answer(503, { message: "busy" }), "Brevo 503: busy"],
    ["no connection", () => fetchFailed("ECONNREFUSED", "connect"), "Couldn't reach Brevo: ECONNREFUSED"],
    ["unknown host", () => fetchFailed("ENOTFOUND", "getaddrinfo"), "Couldn't reach Brevo: ENOTFOUND"],
    ["connect timeout", () => fetchFailed("UND_ERR_CONNECT_TIMEOUT"), "Couldn't reach Brevo: UND_ERR_CONNECT_TIMEOUT"],
    [
      "none of its addresses",
      () => {
        const one = Object.assign(new Error("ETIMEDOUT"), { code: "ETIMEDOUT", syscall: "connect" });
        const all = Object.assign(new AggregateError([one, one]), { code: "ETIMEDOUT" });
        return new TypeError("fetch failed", { cause: all });
      },
      "Couldn't reach Brevo: ETIMEDOUT",
    ],
    [
      "dropped before it was encrypted",
      () => fetchFailed("ECONNRESET", undefined, NOT_ENCRYPTED),
      `Couldn't reach Brevo: ${NOT_ENCRYPTED}`,
    ],
  ])("a busy or unreachable Brevo (%s) ends the run at once, and the email waits", async (_, reply, error) => {
    configure();
    await reset();
    let up = false;
    const { sent } = fakeBrevo(() => (up ? undefined : reply()));
    const c = await sending(3);

    expect(await runMailer(t0)).toMatchObject({ sent: 0, retrying: 1, failed: 0, paused: false, problem: error });
    expect(sent).toHaveLength(1);
    const first = sent[0].body.to[0].email;
    const { [first]: tried, ...others } = await sendRows(c.id);
    expect(tried).toMatchObject({ status: "pending", attempts: 1, error, nextAttemptAt: at(10), sentAt: null });
    for (const r of Object.values(others)) expect(r).toMatchObject({ status: "pending", attempts: 0 });
    expect((await getMailerSettings()).lastRunError).toBe(error);

    up = true;
    expect(await runMailer(at(10))).toMatchObject({ sent: 3, finished: 1 });
    expect((await getMailerSettings()).lastRunError).toBeNull();
  });

  it("tries an email 10 times over about 3 days before it gives up", async () => {
    configure();
    await reset();
    const { sent } = fakeBrevo(() => answer(503, { message: "busy" }));
    const c = await sending(1);
    expect(BACKOFF_MS).toHaveLength(MAX_ATTEMPTS - 1);

    let now = t0;
    for (const wait of BACKOFF_MS) {
      expect(await runMailer(now)).toMatchObject({ retrying: 1, failed: 0 });
      expect(await runMailer(new Date(now.getTime() + wait - 60_000))).toMatchObject({ retrying: 0, failed: 0 });
      now = new Date(now.getTime() + wait);
    }
    const days = (now.getTime() - t0.getTime()) / 86_400_000;
    expect(days).toBeGreaterThan(3);
    expect(days).toBeLessThan(4);
    expect(await runMailer(now)).toMatchObject({ retrying: 0, failed: 1, finished: 1 });
    expect(sent).toHaveLength(MAX_ATTEMPTS);
    expect((await sendRows(c.id))["p0@now.test"]).toMatchObject({ status: "failed", attempts: 10, sentAt: null });
  });

  it("starts a campaign for everyone or not at all, and the others carry on", async () => {
    configure();
    await reset();
    fakeBrevo();
    const other = await sending(1);
    const db = await getDb();
    // 1,001 people are queued in two pages; the last one, on the second page, can't be saved.
    await db
      .insert(mailerContacts)
      .values([
        ...Array.from({ length: 1000 }, (_, i) => ({ email: `big${i}@page.test`, tags: ["big"] })),
        { id: "ffffffff-ffff-4fff-bfff-ffffffffffff", email: "last@page.test", tags: ["big"] },
      ]);
    await db.execute(sql`create function break_it() returns trigger language plpgsql as
      $$ begin if new.email = 'last@page.test' then raise exception 'disk full'; end if; return new; end $$`);
    await db.execute(
      sql`create trigger break_it before insert on mailer_sends for each row execute function break_it()`,
    );
    const big = await campaign({
      name: "Big",
      status: "scheduled",
      scheduledAt: t0,
      audience: { tags: ["big"], excludeTags: [] },
    });

    const problem = `"Big" couldn't start, so it's tried again in 10 minutes. disk full`;
    expect(await runMailer(t0)).toMatchObject({ started: 0, sent: 1, finished: 1, problem });
    expect(await campaignRow(big.id)).toMatchObject({
      status: "scheduled",
      scheduledAt: t0,
      startedAt: null,
      total: 0,
    });
    expect(await sendRows(big.id)).toEqual({});
    expect((await campaignRow(other.id)).status).toBe("sent");
    expect((await getMailerSettings()).lastRunError).toBe(problem);

    await db.execute(sql`drop function break_it cascade`);
    expect(await runMailer(at(10))).toMatchObject({ started: 1 });
    expect(await campaignRow(big.id)).toMatchObject({ status: "sending", total: 1001 });
    expect((await getMailerSettings()).lastRunError).toBeNull();
  });

  it.each([
    ["no answer in time", silence, "Brevo didn't answer within 20 seconds"],
    ["a broken connection", () => fetchFailed("ECONNRESET", "read"), "The connection to Brevo broke: ECONNRESET"],
    ["an answer without an id", () => answer(201, { ok: true }), "Brevo took it but its answer was cut short"],
    [
      "an answer that breaks off",
      () => new Response(new ReadableStream({ start: (c) => c.error(new TypeError("terminated")) }), { status: 201 }),
      "Brevo took it but its answer was cut short",
    ],
    [
      "a gateway that waited in vain",
      () => new Response("upstream request timeout", { status: 504 }),
      "Brevo 504: upstream request timeout",
    ],
    [
      "a gateway that got nonsense",
      () => new Response("error code: 520", { status: 520 }),
      "Brevo 520: error code: 520",
    ],
  ])("never sends again what may have gone out: %s", async (_, reply, error) => {
    configure();
    await reset();
    let up = false;
    const { sent } = fakeBrevo(() => (up ? undefined : reply()));
    const c = await sending(5);

    expect(await runMailer(t0)).toMatchObject({ sent: 0, unsure: 1, failed: 0, sentToday: 1, problem: error });
    expect(sent).toHaveLength(1);
    expect((await sendRows(c.id))[sent[0].body.to[0].email]).toMatchObject({
      status: "failed",
      error: `May have been sent, so it isn't sent again. ${error}.`,
      sentAt: t0,
      providerMessageId: null,
    });

    // One email a run, and after three it pauses rather than give up on the whole list.
    expect(await runMailer(at(10))).toMatchObject({ unsure: 1, sentToday: 2 });
    expect(await runMailer(at(20))).toMatchObject({ unsure: 1, sentToday: 3 });
    expect(await runMailer(at(30))).toMatchObject({
      paused: true,
      unsure: 0,
      problem: expect.stringContaining("3 of the last 3 emails got no answer from Brevo."),
    });

    up = true;
    await resume(at(35));
    expect(await runMailer(at(40))).toMatchObject({ paused: false, sent: 2, finished: 1 });
    const to = sent.map((s) => s.body.to[0].email);
    expect(to).toHaveLength(5);
    expect(new Set(to).size).toBe(5);
    expect(await campaignRow(c.id)).toMatchObject({ status: "sent", sent: 2, failed: 3 });
  });

  it("never sends again what may have gone out: a crash right after sending", async () => {
    configure();
    await reset();
    const { sent } = fakeBrevo();
    const c = await sending(2);
    const db = await getDb();
    // Brevo takes the email, but the database is gone before the run can write that down.
    await db.execute(sql`create function break_it() returns trigger language plpgsql as
      $$ begin if new.status = 'sent' then raise exception 'gone'; end if; return new; end $$`);
    await db.execute(
      sql`create trigger break_it before update on mailer_sends for each row execute function break_it()`,
    );
    await expect(runMailer(t0)).rejects.toThrow();
    await db.execute(sql`drop function break_it cascade`);
    expect(sent).toHaveLength(1);
    const crashed = sent[0].body.to[0].email;

    // The other one goes out. Only when no run can still be busy with the first is it given up.
    expect(await runMailer(at(9))).toMatchObject({ sent: 1, unsure: 0, finished: 0 });
    expect((await sendRows(c.id))[crashed].status).toBe("sending");
    expect(await runMailer(at(11))).toMatchObject({ sent: 0, unsure: 1, finished: 1 });
    expect((await sendRows(c.id))[crashed]).toMatchObject({
      status: "failed",
      error: "May have been sent, so it isn't sent again. The run stopped while it was being sent.",
      sentAt: t0,
      claimedAt: null,
    });
    expect(sent).toHaveLength(2);
    expect(new Set(sent.map((s) => s.body.to[0].email)).size).toBe(2);
  });

  it("counts from the last Resume, every time", async () => {
    await reset();
    const db = await getDb();
    const c = await campaign({ status: "sent" });
    /** Six emails that all went wrong. */
    const bad = (tag: string, from: number) =>
      db.insert(mailerSends).values(
        Array.from({ length: 6 }, (_, i) => ({
          campaignId: c.id,
          email: `${tag}${i}@old.test`,
          status: i < 3 ? ("failed" as const) : ("sent" as const),
          sentAt: at(from + i),
          bouncedAt: at(from + 9),
          complainedAt: i < 3 ? at(from + 9) : null,
        })),
      );
    const log = (action: string, createdAt: Date) =>
      db.insert(auditLog).values({ actor: "owner", action, entityType: "mailer", summary: "", createdAt });
    const trouble =
      "6 of the last 6 emails bounced. 3 of the last 6 emails were marked as spam. 3 of the last 6 emails got no answer from Brevo. They may have been sent, so they aren't sent again.";

    await log("mailer.resumed", at(-60));
    await bad("a", 0);
    await log("mailer.campaign.updated", at(10));
    expect(await troubleWithLastEmails(db)).toBe(trouble);
    await log("mailer.resumed", at(10));
    expect(await troubleWithLastEmails(db)).toBeNull();
    await bad("b", 20);
    expect(await troubleWithLastEmails(db)).toBe(trouble);
  });

  it("a busy Brevo ends the run for the next campaign too", async () => {
    configure();
    await reset();
    const { sent } = fakeBrevo(() => answer(503, { message: "busy" }));
    const first = await sending(2);
    await startCampaign((await campaign()).id, { now: at(1) });
    expect(await runMailer(at(1))).toMatchObject({ retrying: 1 });
    expect(sent.map((s) => s.body.tags)).toEqual([[first.id]]);
  });

  it("a campaign that can't start doesn't hold up the next one", async () => {
    configure();
    await reset();
    fakeBrevo();
    await contacts({ email: "a@one.test", tags: ["one"] }, { email: "b@two.test", tags: ["two"] });
    const db = await getDb();
    await db.execute(sql`create function break_it() returns trigger language plpgsql as
      $$ begin if new.email = 'a@one.test' then raise exception 'disk full'; end if; return new; end $$`);
    await db.execute(
      sql`create trigger break_it before insert on mailer_sends for each row execute function break_it()`,
    );
    for (const tag of ["one", "two"]) {
      await campaign({ status: "scheduled", scheduledAt: t0, audience: { tags: [tag], excludeTags: [] } });
    }
    const run = await runMailer(t0);
    await db.execute(sql`drop function break_it cascade`);
    expect(run).toMatchObject({ started: 1, sent: 1 });
  });

  it("takes each email with a lock and gives Brevo 20 seconds", async () => {
    configure();
    await reset();
    const { fetchMock } = fakeBrevo();
    await sending(1);
    const query = vi.spyOn(await getDb(), "execute");
    const limit = vi.spyOn(AbortSignal, "timeout");
    await runMailer(t0);
    // Without the lock two runs at once would send the same one. PGlite can't show that: it has one connection.
    expect(JSON.stringify(query.mock.calls)).toContain("FOR UPDATE SKIP LOCKED");
    expect(limit).toHaveBeenCalledWith(20_000);
    expect(fetchMock.mock.calls[0][1]?.signal).toBe(limit.mock.results[0].value);
    query.mockRestore();
    limit.mockRestore();
  });

  it("two runs at once pause once and alert once, and the reason outlives a missing key", async () => {
    configure();
    await reset();
    await ownerPhone();
    const { alerts } = fakeBrevo(() => answer(401, { message: "Key not found" }));
    await sending(3);
    await Promise.all([runMailer(t0), runMailer(t0)]);
    expect(alerts).toHaveLength(1);
    vi.stubEnv("BREVO_API_KEY", "");
    await runMailer(at(10));
    expect((await getMailerSettings()).lastRunError).toContain("Key not found");
  });

  it("the reason outlives a slower run that began before the pause", async () => {
    configure();
    await reset();
    let answerSlowly: (r: Response) => void = () => {};
    const slowAnswer = new Promise<Response>((resolve) => (answerSlowly = resolve));
    let asked = 0;
    const { sent } = fakeBrevo(() => (asked++ === 0 ? slowAnswer : answer(401, { message: "Key not found" })));
    await sending(3);

    const slow = runMailer(t0);
    await vi.waitFor(() => expect(sent).toHaveLength(1));
    expect(await runMailer(t0)).toMatchObject({ paused: true });
    answerSlowly(answer(503, { message: "busy" }));
    expect(await slow).toMatchObject({ retrying: 1, problem: "Brevo 503: busy" });
    expect(await getMailerSettings()).toMatchObject({
      paused: true,
      lastRunError: expect.stringContaining("Paused by itself: Brevo refused to send (Brevo 401: Key not found)."),
    });
  });

  it("shows on the Sending page why it paused itself, or why a run failed", async () => {
    configure();
    vi.stubEnv("MAILER_CRON_SECRET", "cron-secret");
    const why = "Paused by itself: 5 of the last 100 emails bounced.";
    await reset({ paused: true, lastRunError: why });
    expect(renderToStaticMarkup(await MailerSendingPage())).toContain(`>${why}<`);

    await reset();
    const update = vi.spyOn(await getDb(), "update").mockImplementationOnce(() => {
      throw new Error("database away");
    });
    const run = new Request("https://hellotidy.test/api/cron/mailer", {
      method: "POST",
      headers: { authorization: "Bearer cron-secret" },
    });
    expect((await cronPost(run)).status).toBe(500);
    update.mockRestore();
    expect(renderToStaticMarkup(await MailerSendingPage())).toContain(">Last run failed: database away<");
  });
});

describe("Brevo webhook", () => {
  async function sentRow(email: string, messageId: string) {
    const c = await campaign({ status: "sent" });
    const db = await getDb();
    await db.insert(mailerSends).values({ campaignId: c.id, email, status: "sent", providerMessageId: messageId });
    return c;
  }

  it("records delivery and opens, and puts bounces and spam reports on do-not-email", async () => {
    configure();
    await reset();
    const c = await sentRow("bounce@hook.test", "<b1@relay.test>");
    expect(
      await applyBrevoEvent({ event: "delivered", "message-id": "<b1@relay.test>", ts_epoch: 1_800_000_000_000 }),
    ).toBe("applied");
    expect(await applyBrevoEvent({ event: "unique_opened", "message-id": "<b1@relay.test>" })).toBe("applied");
    expect(await applyBrevoEvent({ event: "soft_bounce", "message-id": "<b1@relay.test>" })).toBe("ignored");
    expect(await applyBrevoEvent({ event: "delivered", "message-id": "<unknown@relay.test>" })).toBe("ignored");
    expect(await applyBrevoEvent({ event: "hard_bounce", "message-id": "<b1@relay.test>", reason: "no mailbox" })).toBe(
      "applied",
    );

    const rows = await sendRows(c.id);
    expect(rows["bounce@hook.test"].deliveredAt?.getTime()).toBe(1_800_000_000_000);
    expect(rows["bounce@hook.test"].openedAt).not.toBeNull();
    expect(rows["bounce@hook.test"].error).toContain("no mailbox");
    expect(await campaignRow(c.id)).toMatchObject({ delivered: 1, opened: 1, bounced: 1 });
    const db = await getDb();
    const [s] = await db.select().from(mailerSuppressions).where(eq(mailerSuppressions.email, "bounce@hook.test"));
    expect(s).toMatchObject({ reason: "bounced", campaignId: c.id });

    const spam = await sentRow("spam@hook.test", "<s1@relay.test>");
    await applyBrevoEvent({ event: "spam", "message-id": "<s1@relay.test>" });
    expect((await campaignRow(spam.id)).complained).toBe(1);
    const [s2] = await db.select().from(mailerSuppressions).where(eq(mailerSuppressions.email, "spam@hook.test"));
    expect(s2.reason).toBe("complained");
  });

  it("files a click within 3 minutes of sending as a link checker, and still records the person's click after it", async () => {
    configure();
    await reset();
    const c = await sentRow("scan@hook.test", "<k1@relay.test>");
    const db = await getDb();
    const sentAt = 1_800_000_000_000;
    await db
      .update(mailerSends)
      .set({ sentAt: new Date(sentAt) })
      .where(eq(mailerSends.email, "scan@hook.test"));
    const click = (ms: number) =>
      applyBrevoEvent({ event: "click", "message-id": "<k1@relay.test>", ts_epoch: sentAt + ms });

    expect(await click(107_000)).toBe("applied");
    let row = (await sendRows(c.id))["scan@hook.test"];
    expect(row.scannedAt?.getTime()).toBe(sentAt + 107_000);
    expect(row.clickedAt).toBeNull();
    expect((await campaignRow(c.id)).clicked).toBe(0);

    await click(20 * 60_000);
    row = (await sendRows(c.id))["scan@hook.test"];
    expect(row.clickedAt?.getTime()).toBe(sentAt + 20 * 60_000);
    expect(row.scannedAt?.getTime()).toBe(sentAt + 107_000);
    expect((await campaignRow(c.id)).clicked).toBe(1);
  });

  it("checks the secret in the URL and answers 200 for any event", async () => {
    configure();
    vi.stubEnv("MAILER_WEBHOOK_SECRET", "hook-secret");
    await reset();
    await sentRow("x@hook.test", "<x1@relay.test>");
    const call = (secret: string, body: unknown) =>
      webhookPost(
        new Request("https://hellotidy.test/api/mailer/webhook/x", { method: "POST", body: JSON.stringify(body) }),
        {
          params: Promise.resolve({ secret }),
        },
      );
    expect((await call("wrong", { event: "delivered" })).status).toBe(401);
    const ok = await call("hook-secret", [
      { event: "delivered", "message-id": "<x1@relay.test>" },
      { event: "something_new", "message-id": "<x1@relay.test>" },
    ]);
    expect(ok.status).toBe(200);
    expect(await ok.json()).toEqual({ ok: true, applied: 1 });
  });
});

describe("mailer routes", () => {
  it("one-click unsubscribe adds the address to do-not-email; a bad token is refused", async () => {
    configure();
    await reset();
    const token = unsubscribeToken("click@route.test");
    const post = (t: string) =>
      oneClickPost(new Request(`https://hellotidy.test/api/mailer/unsubscribe/${t}`, { method: "POST" }), {
        params: Promise.resolve({ token: t }),
      });
    expect((await post(`${token}x`)).status).toBe(404);
    expect((await post(token)).status).toBe(200);
    const db = await getDb();
    const [row] = await db.select().from(mailerSuppressions).where(eq(mailerSuppressions.email, "click@route.test"));
    expect(row.reason).toBe("unsubscribed");
  });

  it("the worker endpoint needs the cron secret", async () => {
    configure();
    const call = (auth?: string) =>
      cronPost(
        new Request("https://hellotidy.test/api/cron/mailer", {
          method: "POST",
          headers: auth ? { authorization: auth } : {},
        }),
      );
    expect((await call("Bearer anything")).status).toBe(503);
    vi.stubEnv("MAILER_CRON_SECRET", "cron-secret");
    expect((await call()).status).toBe(401);
    expect((await call("Bearer nope")).status).toBe(401);
    await reset({ paused: true });
    const ok = await call("Bearer cron-secret");
    expect(ok.status).toBe(200);
    expect(await ok.json()).toMatchObject({ ok: true, configured: true, paused: true });
  });
});
