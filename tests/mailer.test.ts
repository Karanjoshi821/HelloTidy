import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { eq } from "drizzle-orm";
import { POST as cronPost } from "@/app/api/cron/mailer/route";
import { POST as oneClickPost } from "@/app/api/mailer/unsubscribe/[token]/route";
import { POST as webhookPost } from "@/app/api/mailer/webhook/[secret]/route";
import { getDb } from "@/lib/db";
import {
  mailerCampaigns,
  mailerContacts,
  mailerSends,
  mailerSettings,
  mailerSuppressions,
  type MailerSettings,
} from "@/lib/db/schema";
import { countAudience } from "@/lib/mailer/audience";
import { startCampaign } from "@/lib/mailer/campaigns";
import { guessColumns, hasHeaderRow, parseCsv, parsePasted, splitTags } from "@/lib/mailer/csv";
import { contactVars, fieldKey, mergeHtml, mergeText } from "@/lib/mailer/merge";
import { buildEmail, runMailer } from "@/lib/mailer/runner";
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

/** A fake Brevo: bad4… is rejected (400), flaky… gets 503, everyone else 201 with a message id. */
function fakeBrevo() {
  const sent: Sent[] = [];
  let n = 0;
  const fetchMock = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    const body = JSON.parse(String(init?.body)) as Sent["body"];
    sent.push({ url: String(url), apiKey: new Headers(init?.headers).get("api-key"), body });
    const to = body.to[0].email;
    if (to.startsWith("bad4")) {
      return new Response(JSON.stringify({ code: "invalid_parameter", message: "email is not valid" }), {
        status: 400,
      });
    }
    if (to.startsWith("flaky")) return new Response(JSON.stringify({ message: "busy" }), { status: 503 });
    return new Response(JSON.stringify({ messageId: `<m${++n}@relay.test>` }), { status: 201 });
  });
  vi.stubGlobal("fetch", fetchMock);
  return { sent, fetchMock };
}

async function reset(settings: Partial<MailerSettings> = {}) {
  const db = await getDb();
  await db.delete(mailerSends);
  await db.delete(mailerSuppressions);
  await db.delete(mailerCampaigns);
  await db.delete(mailerContacts);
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
  it("sends, skips suppressed, retries temporary failures and fails permanent ones", async () => {
    configure();
    await reset();
    const { sent } = fakeBrevo();
    await contacts(
      { email: "asha@ok.test", name: "Asha Rao", company: "Rao Interiors", tags: ["salon"] },
      { email: "ben@ok.test", tags: ["salon"] },
      { email: "off@ok.test", tags: ["salon"] },
      { email: "flaky@ok.test", tags: ["salon"] },
      { email: "bad4@ok.test", tags: ["salon"] },
      { email: "late@ok.test", tags: ["salon"] },
      { email: "other@ok.test", tags: ["gym"] },
    );
    await suppress("off@ok.test", "unsubscribed");
    const c = await campaign({ audience: { tags: ["salon"], excludeTags: [] } });
    expect(await countAudience({ tags: ["salon"], excludeTags: [] })).toEqual({
      matched: 6,
      suppressed: 1,
      reachable: 5,
    });

    const t0 = ist(DAY, "23:00");
    expect(await startCampaign(c.id, { now: t0, expected: 5 })).toEqual({ queued: 5, skipped: 1 });
    await suppress("late@ok.test", "unsubscribed"); // after queueing: re-checked before sending

    const run1 = await runMailer(t0);
    expect(run1).toMatchObject({ configured: true, sent: 2, failed: 1, retrying: 1, skipped: 1, finished: 0 });
    expect(sent.map((s) => s.body.to[0].email).sort()).toEqual([
      "asha@ok.test",
      "bad4@ok.test",
      "ben@ok.test",
      "flaky@ok.test",
    ]);
    const asha = sent.find((s) => s.body.to[0].email === "asha@ok.test")!;
    expect(asha.url).toBe("https://brevo.test/v3/smtp/email");
    expect(asha.apiKey).toBe("test-brevo-key");
    expect(asha.body.subject).toBe("Hi Asha");
    expect(asha.body.tags).toEqual([c.id]);
    expect(String(asha.body.htmlContent)).toContain("Hello Rao Interiors");
    expect((asha.body.headers as Record<string, string>)["List-Unsubscribe"]).toContain("/api/mailer/unsubscribe/");

    let rows = await sendRows(c.id);
    expect(rows["asha@ok.test"]).toMatchObject({ status: "sent", providerMessageId: expect.stringMatching(/^<m\d@/) });
    expect(rows["bad4@ok.test"]).toMatchObject({ status: "failed", error: expect.stringContaining("Brevo 400") });
    expect(rows["off@ok.test"].status).toBe("skipped");
    expect(rows["late@ok.test"].status).toBe("skipped");
    expect(rows["flaky@ok.test"]).toMatchObject({ status: "pending", attempts: 1 });
    expect(rows["flaky@ok.test"].nextAttemptAt.getTime()).toBe(t0.getTime() + 2 * 60_000);
    expect((await getMailerSettings()).warmupStartedOn).toBe(DAY);

    // Not due yet a minute later; retried after 2 minutes, then after 15 more, then given up.
    expect((await runMailer(new Date(t0.getTime() + 60_000))).retrying).toBe(0);
    expect((await runMailer(new Date(t0.getTime() + 3 * 60_000))).retrying).toBe(1);
    const last = await runMailer(new Date(t0.getTime() + 19 * 60_000));
    expect(last).toMatchObject({ failed: 1, finished: 1 });
    rows = await sendRows(c.id);
    expect(rows["flaky@ok.test"]).toMatchObject({ status: "failed", attempts: 3 });
    expect(sent.filter((s) => s.body.to[0].email === "flaky@ok.test")).toHaveLength(3);
    expect(await campaignRow(c.id)).toMatchObject({ status: "sent", total: 6, sent: 2, failed: 2, skipped: 2 });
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
