import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GET as emailPreview } from "@/app/api/email-preview/[...path]/route";
import { getDb } from "@/lib/db";
import { mailerCampaigns, mailerSends, visitors } from "@/lib/db/schema";
import { signedPreviewPath } from "@/lib/email-preview";
import type { MobileAuth } from "@/lib/mobile/auth";
import type { Method, Route } from "@/lib/mobile/router";
import { mailerRoutes } from "@/lib/mobile/routes/mailer";
import { orderRoutes } from "@/lib/mobile/routes/orders";
import { storeRoutes } from "@/lib/mobile/routes/store";
import { placeOrder } from "@/lib/orders/service";
import { checkout, ctx } from "./helpers";

/** Calls a phone API handler directly, as the owner (the router checks who is asking before this). */
async function call<T = Record<string, unknown>>(
  routes: Route[],
  method: Method,
  path: string,
  input: { params?: Record<string, string>; query?: string; body?: Record<string, unknown> } = {},
): Promise<T> {
  const route = routes.find((r) => r.method === method && r.path === path);
  if (!route) throw new Error(`No route ${method} ${path}`);
  const result = await route.handler({
    request: new Request("https://x.test/"),
    params: input.params ?? {},
    query: new URLSearchParams(input.query),
    body: input.body ?? {},
    auth: { user: { id: randomUUID(), role: "owner" }, sessionId: "s" } as MobileAuth,
  });
  // What the app receives: dates as text, undefined left out.
  return JSON.parse(JSON.stringify(result)) as T;
}

/** Opens a signed preview link the way the phone's browser does. */
function open(link: string) {
  const url = new URL(link, "https://x.test");
  const path = url.pathname.replace("/api/email-preview/", "").split("/");
  return emailPreview(new Request(url), { params: Promise.resolve({ path }) });
}

afterEach(() => vi.unstubAllEnvs());

describe("order emails on the phone", () => {
  type Detail = {
    customerEmails: {
      configured: boolean;
      to: string | null;
      rows: { kind: string; state: string; subject: string; canSend: boolean }[];
    };
  };

  it("lists each email with its state and subject", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("EMAIL_FROM", "Hello Tidy <orders@example.com>");
    const { order } = await placeOrder(checkout({ email: "asha@example.com" }), ctx);
    const { customerEmails } = await call<Detail>(orderRoutes, "GET", "orders/:id", { params: { id: order.id } });
    expect(customerEmails).toMatchObject({ configured: true, to: "asha@example.com" });
    expect(customerEmails.rows.map((r) => [r.kind, r.state, r.canSend])).toEqual([
      ["confirmation", "ready", true],
      ["shipped", "upcoming", false],
      ["delivered", "upcoming", false],
    ]);
    expect(customerEmails.rows[0]!.subject).toContain(order.orderNumber);
  });

  it("has nothing to list without an address", async () => {
    const { order } = await placeOrder(checkout(), ctx);
    const { customerEmails } = await call<Detail>(orderRoutes, "GET", "orders/:id", { params: { id: order.id } });
    expect(customerEmails).toEqual({ configured: false, to: null, rows: [] });
  });

  it("opens one email through a signed link, and only that one", async () => {
    const { order } = await placeOrder(checkout({ email: "asha@example.com" }), ctx);
    const { url } = await call<{ url: string }>(orderRoutes, "POST", "orders/:id/email-link", {
      params: { id: order.id },
      body: { kind: "confirmation" },
    });
    const page = await open(url);
    expect(page.status).toBe(200);
    expect(await page.text()).toContain(order.orderNumber);
    expect(page.headers.get("content-security-policy")).toMatch(/^sandbox/);
    expect(page.headers.get("content-security-policy")).not.toContain("allow-scripts");

    expect((await open(url.replace("/confirmation", "/cancelled"))).status).toBe(403);
    expect((await open(url.replace(order.id, randomUUID()))).status).toBe(403);
    expect((await open(url.split("?")[0]!)).status).toBe(403);
    const old = signedPreviewPath(`order/${order.id}/confirmation`, Date.now() - 16 * 60_000).path;
    expect((await open(old)).status).toBe(403);
    expect((await open(signedPreviewPath(`order/${randomUUID()}/confirmation`).path)).status).toBe(404);
  });

  it("refuses an email that doesn't exist", async () => {
    const { order } = await placeOrder(checkout(), ctx);
    for (const kind of ["welcome", "toString", undefined]) {
      await expect(
        call(orderRoutes, "POST", "orders/:id/email-link", { params: { id: order.id }, body: { kind } }),
      ).rejects.toThrow();
    }
  });
});

describe("visitors on the phone", () => {
  it("sends the totals with the first page only, and takes the web's filters", async () => {
    const db = await getDb();
    const town = `Apppur${randomUUID().slice(0, 6)}`;
    const now = new Date();
    const base = { firstSeenAt: now, lastSeenAt: now, visitCount: 1, city: town, pageviews: 2, engagedSeconds: 30 };
    await db.insert(visitors).values([
      { ...base, source: "chatgpt.com", medium: "ai", deviceType: "mobile", country: "IN" },
      { ...base, source: "google", medium: "organic", deviceType: "desktop", country: "IN" },
    ]);
    type List = { total: number; page: number; rows: { payment: boolean; bought: boolean }[]; summary?: object };
    const first = await call<List>(storeRoutes, "GET", "visitors/list", { query: `q=${town}` });
    expect(first).toMatchObject({ total: 2, page: 1, summary: { visitors: 2, payment: 0, bought: 0 } });
    expect(first.rows[0]).toMatchObject({ payment: false, bought: false });
    const second = await call<List>(storeRoutes, "GET", "visitors/list", { query: `q=${town}&page=2` });
    expect(second).toMatchObject({ total: 2, page: 2, rows: [] });
    expect(second.summary).toBeUndefined();

    const total = async (query: string) =>
      (await call<List>(storeRoutes, "GET", "visitors/list", { query: `q=${town}&${query}` })).total;
    expect(await total("src=ai")).toBe(1);
    expect(await total("device=desktop")).toBe(1);
    expect(await total("place=abroad")).toBe(0);
    expect(await total("filter=payment")).toBe(0);
    // Unknown choices are ignored, not an error.
    expect(await total("filter=toString&src=nope")).toBe(2);
  });

  it("hides likely bots unless asked", async () => {
    type Traffic = { report: { includeBots: boolean; bots: number; funnel: { payment: number } } };
    expect((await call<Traffic>(storeRoutes, "GET", "visitors")).report).toMatchObject({ includeBots: false });
    expect((await call<Traffic>(storeRoutes, "GET", "visitors", { query: "bots=1" })).report.includeBots).toBe(true);
  });
});

describe("stock on the phone", () => {
  it("lists every pack and the latest changes", async () => {
    const stock = await call<{ packs: { pack: { id: string } }[]; movements: { packName: string }[] }>(
      storeRoutes,
      "GET",
      "stock",
    );
    expect(stock.packs.length).toBeGreaterThan(0);
    expect(Array.isArray(stock.movements)).toBe(true);
  });
});

describe("the Mailer on the phone", () => {
  async function campaign() {
    const db = await getDb();
    const [c] = await db
      .insert(mailerCampaigns)
      .values({
        name: "Hotels, December",
        subject: "Sponges for {{company}}",
        bodyHtml: "<p>Hello {{first_name}}, body text</p>",
        status: "sending",
        total: 2,
        sent: 1,
        opened: 1,
      })
      .returning();
    await db.insert(mailerSends).values([
      { campaignId: c!.id, email: `a-${c!.id}@example.com`, status: "sent", sentAt: new Date(), openedAt: new Date() },
      { campaignId: c!.id, email: `b-${c!.id}@example.com`, status: "pending" },
    ]);
    return c!;
  }

  it("shows campaigns and sending, without the emails or any secret", async () => {
    vi.stubEnv("MAILER_WEBHOOK_SECRET", "webhook-secret-value");
    const c = await campaign();
    const home = await call<{ campaigns: { id: string }[]; sending: { paused: boolean; schedule: unknown[] } }>(
      mailerRoutes,
      "GET",
      "mailer",
    );
    expect(home.campaigns.find((x) => x.id === c.id)).toMatchObject({ status: "sending", sent: 1, opened: 1 });
    expect(home.sending).toMatchObject({ paused: false });
    expect(home.sending.schedule).toHaveLength(7);
    const text = JSON.stringify(home);
    expect(text).not.toContain("webhook-secret-value");
    expect(text).not.toContain("body text");
  });

  it("shows one campaign, who got it, and its email", async () => {
    const c = await campaign();
    const params = { id: c.id };
    expect(await call(mailerRoutes, "GET", "mailer/campaigns/:id", { params })).toMatchObject({
      campaign: { id: c.id, sent: 1 },
      waiting: 1,
    });
    type Sends = { total: number; rows: { email: string; status: string }[] };
    const sends = (query: string) => call<Sends>(mailerRoutes, "GET", "mailer/campaigns/:id/sends", { params, query });
    expect((await sends("")).total).toBe(2);
    expect((await sends("filter=opened")).rows.map((r) => r.email)).toEqual([`a-${c.id}@example.com`]);
    expect((await sends("filter=waiting")).rows.map((r) => r.status)).toEqual(["pending"]);

    const { url } = await call<{ url: string }>(mailerRoutes, "POST", "mailer/campaigns/:id/email-link", { params });
    const page = await open(url);
    expect(page.status).toBe(200);
    expect(await page.text()).toContain("body text");

    await expect(call(mailerRoutes, "GET", "mailer/campaigns/:id", { params: { id: "nope" } })).rejects.toMatchObject({
      status: 404,
    });
    const db = await getDb();
    await db.delete(mailerCampaigns).where(eq(mailerCampaigns.id, c.id));
    await expect(call(mailerRoutes, "GET", "mailer/campaigns/:id", { params })).rejects.toMatchObject({ status: 404 });
  });

  it("is for the owner only", () => {
    expect(mailerRoutes.every((r) => r.access === "owner")).toBe(true);
  });
});
