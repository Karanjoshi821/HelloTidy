import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { gaClientIdFromCookie, gaSessionCookieName, gaSessionIdFromCookie } from "@/lib/analytics/ga-cookies";
import { getDb } from "@/lib/db";
import { orders, visitorEvents, visitorSessions, visitors } from "@/lib/db/schema";
import { escapeXml, productFeed } from "@/lib/feeds";
import { markOrderPaid, placeOrder } from "@/lib/orders/service";
import { arrivalOf, cleanPath, isPrivatePath } from "@/lib/visitors/attribution";
import { describeEvent, formatDuration, orderStep, pageName, sourceLabel } from "@/lib/visitors/format";
import { placeFromHeaders } from "@/lib/visitors/location";
import { visitSchema } from "@/lib/visitors/schema";
import { describeAgent } from "@/lib/visitors/user-agent";
import { checkout, ctx } from "./helpers";

// ── request mocks for the database flow ─────────────────────
const request = { headers: new Headers(), jar: new Map<string, string>() };
vi.mock("next/headers", () => ({
  headers: async () => request.headers,
  cookies: async () => ({
    get: (name: string) => (request.jar.has(name) ? { name, value: request.jar.get(name) } : undefined),
    set: (name: string, value: string) => void request.jar.set(name, value),
    delete: (name: string) => void request.jar.delete(name),
  }),
}));

const { recordVisit, linkOrderToVisit } = await import("@/lib/visitors/service");

const PHONE_UA =
  "Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";

describe("cleanPath and private paths", () => {
  it("keeps only allow-listed parameters", () => {
    expect(cleanPath("/products/x?pack=pack-50&phone=9876543210&utm_source=ig&token=abc")).toBe(
      "/products/x?pack=pack-50&utm_source=ig",
    );
    expect(cleanPath("/")).toBe("/");
  });
  it("never records order pages, the admin or the API", () => {
    expect(isPrivatePath("/order/abc123")).toBe(true);
    expect(isPrivatePath("/admin/orders")).toBe(true);
    expect(isPrivatePath("/api/visits")).toBe(true);
    expect(isPrivatePath("/orders-faq")).toBe(false);
    expect(isPrivatePath("/products/magic-eraser-sponge")).toBe(false);
  });
});

describe("arrivalOf", () => {
  it("uses UTM tags first", () => {
    expect(
      arrivalOf({
        path: "/?utm_source=Instagram&utm_medium=paid&utm_campaign=Diwali",
        referrer: "https://google.com/",
      }),
    ).toMatchObject({
      source: "instagram",
      medium: "paid",
      campaign: "diwali",
    });
  });
  it("reads ad click ids", () => {
    expect(arrivalOf({ path: "/?gclid=x" })).toMatchObject({ source: "google", medium: "cpc" });
    expect(arrivalOf({ path: "/?fbclid=x", userAgent: "Mozilla Instagram 300.0" })).toMatchObject({
      source: "instagram",
    });
    expect(arrivalOf({ path: "/?fbclid=x" })).toMatchObject({ source: "facebook", medium: "social" });
  });
  it("classifies referrers, Android apps and in-app browsers", () => {
    expect(arrivalOf({ path: "/", referrer: "https://www.google.co.in/" })).toMatchObject({
      source: "google",
      medium: "organic",
    });
    expect(arrivalOf({ path: "/", referrer: "https://l.instagram.com/" })).toMatchObject({
      source: "instagram",
      medium: "social",
    });
    expect(arrivalOf({ path: "/", referrer: "android-app://com.whatsapp/" })).toMatchObject({ source: "whatsapp" });
    expect(arrivalOf({ path: "/", referrer: "https://blog.example.com/post?x=1" })).toMatchObject({
      source: "blog.example.com",
      medium: "referral",
      referrer: "https://blog.example.com/post",
    });
    expect(arrivalOf({ path: "/", userAgent: "Mozilla [FBAN/FBIOS;FBAV/400]" })).toMatchObject({ source: "facebook" });
  });
  it.each([
    "chatgpt.com",
    "chat.openai.com",
    "openai.com",
    "perplexity.ai",
    "gemini.google.com",
    "bard.google.com",
    "claude.ai",
    "copilot.microsoft.com",
    "meta.ai",
    "grok.com",
    "x.ai",
    "chat.deepseek.com",
  ])("classifies %s as AI and preserves the source", (source) => {
    expect(arrivalOf({ path: "/", referrer: `https://${source}/` })).toMatchObject({ source, medium: "ai" });
    expect(arrivalOf({ path: `/?utm_source=${source}` })).toMatchObject({ source, medium: "ai" });
  });

  it("classifies Bing Chat separately from regular Bing search", () => {
    expect(arrivalOf({ path: "/", referrer: "https://www.bing.com/chat?prompt=example" })).toMatchObject({
      referrer: "https://www.bing.com/chat",
      source: "bing.com",
      medium: "ai",
    });
    for (const path of ["/search", "/chatty"]) {
      expect(arrivalOf({ path: "/", referrer: `https://www.bing.com${path}` })).toMatchObject({
        source: "bing",
        medium: "organic",
      });
    }
    expect(arrivalOf({ path: "/?utm_source=bing.com%2Fchat" })).toMatchObject({
      source: "bing.com/chat",
      medium: "ai",
    });
  });

  it("recognizes an AI UTM alias and retains its campaign", () => {
    expect(arrivalOf({ path: "/?utm_source=DeepSeek&utm_medium=referral&utm_campaign=guide" })).toMatchObject({
      source: "deepseek",
      medium: "ai",
      campaign: "guide",
    });
    expect(arrivalOf({ path: "/", referrer: "https://chatgpt.com.example.org/" })).toMatchObject({
      source: "chatgpt.com.example.org",
      medium: "referral",
    });
    expect(sourceLabel("chatgpt.com", "ai")).toBe("chatgpt.com / AI assistants");
  });

  it("treats our own site and no referrer as direct", () => {
    expect(arrivalOf({ path: "/", referrer: "https://hellotidy.in/faq", ownHost: "hellotidy.in" }).source).toBe(
      "direct",
    );
    expect(arrivalOf({ path: "/" }).source).toBe("direct");
  });
});

describe("describeAgent", () => {
  it("flags bots, crawlers and headless browsers", () => {
    for (const ua of [
      "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
      "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/130.0.0.0 Safari/537.36",
      "curl/8.4.0",
      "facebookexternalhit/1.1",
      "",
    ]) {
      expect(describeAgent(ua).bot).toBe(true);
    }
    // Cubot is a phone maker, not a bot.
    expect(describeAgent("Mozilla/5.0 (Linux; Android 12; CUBOT X50) Mobile").bot).toBe(false);
  });
  it("reads phones, tablets and in-app browsers", () => {
    expect(describeAgent(PHONE_UA)).toMatchObject({
      deviceType: "mobile",
      os: "Android 14",
      browser: "Chrome 130",
      deviceModel: "SM-S918B",
    });
    expect(
      describeAgent(
        "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1",
      ),
    ).toMatchObject({ deviceType: "mobile", os: "iOS 17.4", browser: "Safari 17", deviceModel: "iPhone" });
    expect(describeAgent("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari", { touch: 5 }).deviceType).toBe(
      "tablet",
    );
    expect(
      describeAgent(
        "Mozilla/5.0 (Linux; Android 10; K) Chrome/130.0 Mobile Instagram 300.0 Android (33/13; 420dpi; 1080x2340; samsung; SM-S911B; dm1q;",
      ),
    ).toMatchObject({ browser: "Instagram app", deviceModel: "samsung SM-S911B" });
    expect(
      describeAgent("Mozilla/5.0 (Linux; Android 10; K) Chrome/130.0 Mobile", {
        model: "Pixel 8",
        platformVersion: "14.0.0",
      }),
    ).toMatchObject({
      os: "Android 14",
      deviceModel: "Pixel 8",
    });
  });
});

describe("placeFromHeaders", () => {
  it("turns Vercel's headers into a place, with Indian state names", () => {
    const h = new Headers({
      "x-vercel-ip-country": "IN",
      "x-vercel-ip-country-region": "UP",
      "x-vercel-ip-city": "Ghaziabad",
      "x-vercel-ip-postal-code": "201001",
    });
    expect(placeFromHeaders(h)).toEqual({
      country: "IN",
      region: "Uttar Pradesh",
      city: "Ghaziabad",
      postalCode: "201001",
    });
    expect(
      placeFromHeaders(new Headers({ "x-vercel-ip-country": "IN", "x-vercel-ip-country-region": "TS" })).region,
    ).toBe("Telangana");
    expect(
      placeFromHeaders(
        new Headers({
          "x-vercel-ip-city": "S%C3%A3o%20Paulo",
          "x-vercel-ip-country": "BR",
          "x-vercel-ip-country-region": "SP",
        }),
      ),
    ).toMatchObject({
      city: "São Paulo",
      region: "SP",
    });
    expect(placeFromHeaders(new Headers({ "x-vercel-ip-country": "XX" })).country).toBeNull();
    expect(placeFromHeaders(new Headers())).toEqual({ country: null, region: null, city: null, postalCode: null });
  });
});

describe("visitSchema", () => {
  const sid = randomUUID();
  it("accepts tracker messages and rejects unknown events or bulky data", () => {
    expect(visitSchema.safeParse({ t: "view", sid, consent: false, pv: randomUUID(), path: "/" }).success).toBe(true);
    expect(
      visitSchema.safeParse({ t: "event", sid, consent: false, name: "pin_check", data: { pin: "201001" } }).success,
    ).toBe(true);
    expect(visitSchema.safeParse({ t: "event", sid, consent: false, name: "hack" }).success).toBe(false);
    const bulky = Object.fromEntries(Array.from({ length: 9 }, (_, i) => [`k${i}`, i]));
    expect(visitSchema.safeParse({ t: "event", sid, consent: false, name: "pack_select", data: bulky }).success).toBe(
      false,
    );
    expect(visitSchema.safeParse({ t: "time", sid, consent: false, pv: randomUUID(), s: 5000 }).success).toBe(false);
  });
});

describe("Google Analytics cookies", () => {
  it("reads the client and session ids", () => {
    expect(gaClientIdFromCookie("GA1.1.1234567890.1700000000")).toBe("1234567890.1700000000");
    expect(gaClientIdFromCookie("junk")).toBeUndefined();
    expect(gaSessionIdFromCookie("GS1.1.1700000000.3.1.1700000100.0.0.0")).toBe("1700000000");
    expect(gaSessionIdFromCookie("GS2.1.s1700000000$o3$g1$t1700000100$j0$l0$h0")).toBe("1700000000");
    expect(gaSessionCookieName("G-ABC123")).toBe("_ga_ABC123");
  });
});

describe("productFeed", () => {
  const packs = [
    {
      id: "pack-25",
      sku: "HT-25",
      name: "Pack of 25",
      count: 25,
      price: 54900,
      mrp: 109900,
      badge: null,
      blurb: "",
      available: true,
    },
    {
      id: "pack-50",
      sku: "HT-50",
      name: "Mega <Pack> & more",
      count: 50,
      price: 89900,
      mrp: 89900,
      badge: null,
      blurb: "",
      available: false,
    },
  ];
  it("gives Google the selling price and the MRP in maximum_retail_price", () => {
    const xml = productFeed({ packs }, "google");
    expect(xml).toContain("<g:price>549.00 INR</g:price><g:maximum_retail_price>1099.00 INR</g:maximum_retail_price>");
    expect(xml).toContain("<g:availability>in_stock</g:availability>");
    expect(xml).toContain("<g:availability>out_of_stock</g:availability>");
    expect(xml).toContain("<g:google_product_category>2796</g:google_product_category>");
    expect(xml).toContain("Mega &lt;Pack&gt; &amp; more");
    expect(xml).not.toContain("sale_price");
  });
  it("gives Meta the MRP as price and the selling price as sale_price, only when discounted", () => {
    const xml = productFeed({ packs }, "meta");
    expect(xml).toContain("<g:price>1099.00 INR</g:price><g:sale_price>549.00 INR</g:sale_price>");
    expect(xml).toContain("<g:price>899.00 INR</g:price><g:shipping>");
    expect(xml).toContain("<g:availability>in stock</g:availability>");
  });
  it("escapes XML", () => {
    expect(escapeXml(`a & b < c > "d" 'e'`)).toBe("a &amp; b &lt; c &gt; &quot;d&quot; &apos;e&apos;");
  });
});

describe("visitor display helpers", () => {
  it("names pages and events", () => {
    expect(pageName("/products/magic-eraser-sponge?pack=pack-50")).toBe("Product page (pack-50)");
    expect(pageName("/guides/remove-crayon-from-walls")).toBe("Guide: remove crayon from walls");
    expect(describeEvent("pin_check", { pin: "201xxx", serviceable: true, cod: false })).toBe(
      "Checked a PIN code: 201xxx, delivers, no COD",
    );
    expect(describeEvent("add_to_cart", { pack: "pack-25", qty: 2, via: "buy_now" })).toBe(
      "Added to cart: pack-25 × 2 (Buy now)",
    );
    // An order row exists as soon as Razorpay opens, so its event isn't called an order.
    expect(describeEvent("order_placed", { order: "HT-ABC234", value: 54900, method: "prepaid" })).toBe(
      "Opened payment: HT-ABC234",
    );
    expect(describeEvent("order_placed", { value: 54900 })).toBe("Opened payment");
    expect(describeEvent("order_placed", null)).toBe("Opened payment");
    expect(describeEvent("order_placed", { order: "HT-ABC234", method: "cod" })).toBe(
      "Placed a Cash on Delivery order: HT-ABC234",
    );
    expect(formatDuration(5)).toBe("5s");
    expect(formatDuration(125)).toBe("2m 05s");
    expect(formatDuration(3700)).toBe("1h 01m");
  });
});

describe("orderStep", () => {
  const createdAt = new Date("2026-12-24T06:00:00Z");
  const later = new Date("2026-12-24T06:03:00Z");
  const base = { orderNumber: "HT-ABC234", total: 54900, createdAt, paidAt: null };

  it("adds nothing until the order is paid", () => {
    expect(orderStep({ ...base, paymentMethod: "prepaid", confirmedAt: null })).toBeNull();
  });
  it("shows when it was paid", () => {
    expect(orderStep({ ...base, paymentMethod: "prepaid", confirmedAt: later, paidAt: later })).toEqual({
      label: "Paid ₹549: HT-ABC234",
      at: later,
    });
    // Confirmed as COD first, then paid online: the payment is what counts.
    expect(orderStep({ ...base, paymentMethod: "prepaid", confirmedAt: createdAt, paidAt: later })?.at).toBe(later);
  });
  it("shows a switch to Cash on Delivery, but not an order placed that way", () => {
    expect(orderStep({ ...base, paymentMethod: "cod", confirmedAt: later })?.label).toBe(
      "Switched to Cash on Delivery: HT-ABC234",
    );
    expect(orderStep({ ...base, paymentMethod: "cod", confirmedAt: createdAt })).toBeNull();
  });
});

// ── the whole flow, against the test database ───────────────
describe("recordVisit", () => {
  beforeEach(() => {
    request.headers = new Headers({
      "user-agent": PHONE_UA,
      "x-real-ip": `198.51.100.${Math.floor(Math.random() * 250) + 1}`,
      host: "hellotidy.in",
      "x-vercel-ip-country": "IN",
      "x-vercel-ip-country-region": "MH",
      "x-vercel-ip-city": "Pune",
      "x-vercel-ip-postal-code": "411001",
    });
    request.jar = new Map();
  });

  async function sessionFor(sid: string) {
    const db = await getDb();
    const [row] = await db.select().from(visitorSessions).where(eq(visitorSessions.key, sid));
    return row;
  }

  it("counts a visitor who declined anonymously: no cookie, IP, PIN area or phone model", async () => {
    const sid = randomUUID();
    const pv = randomUUID();
    const ok = await recordVisit({
      t: "view",
      sid,
      consent: false,
      pv,
      path: "/products/magic-eraser-sponge?pack=pack-50&phone=9876543210&utm_source=instagram&utm_campaign=launch",
      ref: "https://l.instagram.com/",
      device: { screen: "412x915", lang: "en-IN", model: "SM-S918B" },
    });
    expect(ok).toBe(true);
    expect(request.jar.size).toBe(0);

    const session = (await sessionFor(sid))!;
    expect(session).toMatchObject({
      pageviews: 1,
      source: "instagram",
      campaign: "launch",
      city: "Pune",
      region: "Maharashtra",
      ip: null,
    });
    expect(session.landingPage).toBe(
      "/products/magic-eraser-sponge?pack=pack-50&utm_source=instagram&utm_campaign=launch",
    );

    const db = await getDb();
    const [visitor] = await db.select().from(visitors).where(eq(visitors.id, session.visitorId));
    expect(visitor).toMatchObject({
      anonymous: true,
      anonKey: sid,
      ip: null,
      postalCode: null,
      deviceModel: null,
      city: "Pune",
    });

    // Time is added to the view, but only by the same visit.
    expect(await recordVisit({ t: "time", sid, consent: false, pv, s: 12 })).toBe(true);
    expect(await recordVisit({ t: "time", sid: randomUUID(), consent: false, pv, s: 12 })).toBe(false);
    expect((await sessionFor(sid))!.engagedSeconds).toBe(12);

    // Only the PIN's postal region is kept without consent.
    await recordVisit({
      t: "event",
      sid,
      consent: false,
      name: "pin_check",
      path: "/products/x",
      data: { pin: "411001", serviceable: true },
    });
    const events = await db.select().from(visitorEvents).where(eq(visitorEvents.sessionId, session.id));
    expect(events.find((e) => e.type === "pin_check")?.data).toMatchObject({ pin: "411xxx", serviceable: true });
  });

  it("ignores bots, staff, order pages and duplicate views", async () => {
    const sid = randomUUID();
    request.headers.set("user-agent", "Mozilla/5.0 (compatible; Googlebot/2.1)");
    expect(await recordVisit({ t: "view", sid, consent: false, pv: randomUUID(), path: "/" })).toBe(false);
    request.headers.set("user-agent", PHONE_UA);
    expect(await recordVisit({ t: "view", sid, consent: false, pv: randomUUID(), path: "/order/secret-token" })).toBe(
      false,
    );
    request.jar.set("hellotidy_admin", "x");
    expect(await recordVisit({ t: "view", sid, consent: false, pv: randomUUID(), path: "/" })).toBe(false);
    request.jar.delete("hellotidy_admin");
    expect(await sessionFor(sid)).toBeUndefined();

    const pv = randomUUID();
    expect(await recordVisit({ t: "view", sid, consent: false, pv, path: "/" })).toBe(true);
    expect(await recordVisit({ t: "view", sid, consent: false, pv, path: "/" })).toBe(false);
    expect((await sessionFor(sid))!.pageviews).toBe(1);
  });

  it("links visits after Accept, keeps the pages seen so far, and forgets them after Decline", async () => {
    const db = await getDb();
    const sid = randomUUID();
    await recordVisit({ t: "view", sid, consent: false, pv: randomUUID(), path: "/" });
    // Accept mid-visit: the anonymous visitor becomes the device's, and a cookie is set.
    await recordVisit({ t: "consent", sid, consent: true });
    const cookieId = request.jar.get("hellotidy_vid");
    expect(cookieId).toBeTruthy();
    await recordVisit({ t: "view", sid, consent: true, pv: randomUUID(), path: "/faq", device: { model: "SM-S918B" } });

    const [known] = await db.select().from(visitors).where(eq(visitors.id, cookieId!));
    expect(known).toMatchObject({
      anonymous: false,
      anonKey: null,
      pageviews: 2,
      visitCount: 1,
      deviceModel: "SM-S918B",
      postalCode: "411001",
    });
    expect(known!.ip).toMatch(/^198\.51\.100\./);

    // A later visit from the same browser is linked and counted as returning.
    const sid2 = randomUUID();
    await recordVisit({ t: "view", sid: sid2, consent: true, pv: randomUUID(), path: "/" });
    const second = (await sessionFor(sid2))!;
    expect(second.visitorId).toBe(cookieId);
    expect(second.firstVisit).toBe(false);

    // An order placed in that visit is linked to the visit, the visitor and the customer.
    const { order } = await placeOrder(checkout({ attribution: { consent: "granted" }, visitId: sid2 }), ctx);
    await linkOrderToVisit({
      orderId: order.id,
      orderNumber: order.orderNumber,
      customerId: order.customerId,
      total: order.total,
      paymentMethod: order.paymentMethod,
      sid: sid2,
      consent: true,
      cookieId: cookieId!,
    });
    const [linked] = await db
      .select({ visitId: orders.visitId, visitorId: orders.visitorId })
      .from(orders)
      .where(eq(orders.id, order.id));
    expect(linked).toEqual({ visitId: second.id, visitorId: cookieId });

    // Decline: the cookie and identifying details go; the pages stay, anonymous.
    await recordVisit({ t: "consent", sid: sid2, consent: false });
    expect(request.jar.has("hellotidy_vid")).toBe(false);
    const [forgotten] = await db.select().from(visitors).where(eq(visitors.id, cookieId!));
    expect(forgotten).toMatchObject({
      anonymous: true,
      ip: null,
      postalCode: null,
      deviceModel: null,
      customerId: null,
    });
    const [unlinked] = await db.select({ visitorId: orders.visitorId }).from(orders).where(eq(orders.id, order.id));
    expect(unlinked!.visitorId).toBeNull();
    const placed = await db.select().from(visitorEvents).where(eq(visitorEvents.visitorId, cookieId!));
    expect(placed.find((e) => e.type === "order_placed")?.data).toBeNull();
  });

  it("doesn't make an empty visit when someone accepts before any page was recorded", async () => {
    const db = await getDb();
    const sid = randomUUID();
    expect(await recordVisit({ t: "consent", sid, consent: true })).toBe(true);
    expect(request.jar.has("hellotidy_vid")).toBe(false);
    expect(await db.select().from(visitors).where(eq(visitors.anonKey, sid))).toHaveLength(0);
    // The first page view then creates the device's visitor and its cookie.
    await recordVisit({ t: "view", sid, consent: true, pv: randomUUID(), path: "/" });
    expect(request.jar.has("hellotidy_vid")).toBe(true);
    expect((await sessionFor(sid))!.pageviews).toBe(1);
  });

  it("links an order from a visitor who declined to that visit only", async () => {
    const db = await getDb();
    const sid = randomUUID();
    await recordVisit({ t: "view", sid, consent: false, pv: randomUUID(), path: "/checkout" });
    const { order } = await placeOrder(checkout({ visitId: sid }), ctx);
    await linkOrderToVisit({
      orderId: order.id,
      orderNumber: order.orderNumber,
      customerId: order.customerId,
      total: order.total,
      paymentMethod: order.paymentMethod,
      sid,
      consent: false,
      cookieId: null,
    });
    const [linked] = await db
      .select({ visitId: orders.visitId, visitorId: orders.visitorId })
      .from(orders)
      .where(eq(orders.id, order.id));
    expect(linked!.visitId).toBe((await sessionFor(sid))!.id);
    expect(linked!.visitorId).toBeNull();
    const events = await db.select().from(visitorEvents).where(eq(visitorEvents.sessionId, linked!.visitId!));
    expect(events.find((e) => e.type === "order_placed")?.data).toEqual({
      value: order.total,
      method: order.paymentMethod,
    });
  });
});

describe("opened payment vs ordered", () => {
  beforeEach(() => {
    vi.stubEnv("RAZORPAY_KEY_ID", "rzp_test_123");
    vi.stubEnv("RAZORPAY_KEY_SECRET", "secret_abc");
    return () => vi.unstubAllEnvs();
  });

  it("counts a visit as ordered only once its order is paid", async () => {
    const { getTrafficOverview, getVisitorDetail, getVisitorListSummary, listVisitors } =
      await import("@/lib/visitors/reports");
    const db = await getDb();
    // A day and a town of its own, so the rest of the file's visits stay out of the numbers.
    const from = new Date("2025-02-10T00:00:00+05:30");
    const range = { from, to: new Date("2025-02-11T00:00:00+05:30"), days: 1 };
    const at = new Date("2025-02-10T12:00:00+05:30");
    const town = `Paypur${randomUUID().slice(0, 6)}`;

    async function visit() {
      const [visitor] = await db
        .insert(visitors)
        .values({ firstSeenAt: at, lastSeenAt: at, visitCount: 1, city: town, pageviews: 3, engagedSeconds: 60 })
        .returning({ id: visitors.id });
      const [session] = await db
        .insert(visitorSessions)
        .values({
          visitorId: visitor!.id,
          key: randomUUID(),
          startedAt: at,
          lastSeenAt: at,
          pageviews: 3,
          engagedSeconds: 60,
          landingPage: "/",
        })
        .returning({ id: visitorSessions.id });
      return { visitorId: visitor!.id, sessionId: session!.id };
    }
    async function openPayment(sessionId: string) {
      const { order } = await placeOrder(checkout({ paymentMethod: "prepaid" }), ctx);
      await db.update(orders).set({ visitId: sessionId }).where(eq(orders.id, order.id));
      return order;
    }

    await visit(); // looks around
    const stopped = await visit(); // opens Razorpay and closes it
    const buyer = await visit(); // pays
    const unpaid = await openPayment(stopped.sessionId);
    const paid = await openPayment(buyer.sessionId);

    let report = await getTrafficOverview(range);
    expect(report.funnel).toMatchObject({ visits: 3, payment: 2, ordered: 0 });
    expect(report.current).toMatchObject({ payment: 2, ordered: 0, conversionRate: 0 });

    await markOrderPaid({
      orderId: paid.id,
      razorpayPaymentId: `pay_${randomUUID().slice(0, 14)}`,
      amountPaise: paid.total,
      actor: "razorpay",
    });
    report = await getTrafficOverview(range);
    expect(report.funnel).toMatchObject({ visits: 3, payment: 2, ordered: 1 });
    expect(report.current).toMatchObject({ payment: 2, ordered: 1, conversionRate: 33.3 });
    expect(report.sources[0]).toMatchObject({ source: "direct", ordered: 1 });
    expect(report.landing[0]).toMatchObject({ path: "/", ordered: 1 });

    // Cancelled later: they still bought. The unpaid one never did.
    await db.update(orders).set({ status: "cancelled" }).where(eq(orders.id, paid.id));
    await db.update(orders).set({ status: "cancelled" }).where(eq(orders.id, unpaid.id));
    expect((await getTrafficOverview(range)).funnel).toMatchObject({ payment: 2, ordered: 1 });

    const opened = await listVisitors({ q: town, filter: "payment" });
    expect(opened.rows.map((r) => [r.id, r.payment, r.bought]).sort()).toEqual(
      [
        [stopped.visitorId, true, false],
        [buyer.visitorId, true, true],
      ].sort(),
    );
    expect((await listVisitors({ q: town, filter: "checkout" })).total).toBe(2);
    expect((await listVisitors({ q: town, filter: "bought" })).rows.map((r) => r.id)).toEqual([buyer.visitorId]);
    expect(await getVisitorListSummary((await listVisitors({ q: town })).params)).toMatchObject({
      visitors: 3,
      checkout: 2,
      payment: 2,
      bought: 1,
    });

    const [notPaid] = (await getVisitorDetail(stopped.visitorId))!.orders;
    expect(notPaid).toMatchObject({ orderNumber: unpaid.orderNumber, confirmedAt: null, step: null });
    const [wasPaid] = (await getVisitorDetail(buyer.visitorId))!.orders;
    expect(wasPaid!.step?.label).toBe(`Paid ₹${paid.total / 100}: ${paid.orderNumber}`);
  });
});

describe("visitor list", () => {
  it("filters, pages and summarises visitors", async () => {
    const { listVisitors, getVisitorListSummary } = await import("@/lib/visitors/reports");
    const db = await getDb();
    // A unique town keeps this test's visitors apart from the rest of the file's.
    const town = `Testpur${randomUUID().slice(0, 6)}`;
    const now = new Date();
    const old = new Date(now.getTime() - 40 * 24 * 3600 * 1000);
    const base = { firstSeenAt: now, lastSeenAt: now, visitCount: 1, city: town };
    const rows = await db
      .insert(visitors)
      .values([
        {
          ...base,
          source: "chatgpt.com",
          country: "IN",
          region: "Tamil Nadu",
          deviceType: "mobile",
          pageviews: 3,
          engagedSeconds: 80,
        },
        {
          ...base,
          source: "google",
          medium: "organic",
          country: "IN",
          region: "Kerala",
          deviceType: "desktop",
          pageviews: 2,
          engagedSeconds: 30,
        },
        { ...base, source: "direct", country: "US", deviceType: "desktop", pageviews: 1, engagedSeconds: 0 },
        {
          ...base,
          source: "direct",
          country: "US",
          deviceType: "desktop",
          pageviews: 1,
          engagedSeconds: 0,
          lastSeenAt: old,
        },
        {
          ...base,
          source: "perplexity",
          medium: "ai",
          country: "IN",
          region: "Kerala",
          deviceType: "mobile",
          pageviews: 1,
          engagedSeconds: 40,
          visitCount: 3,
        },
      ])
      .returning({ id: visitors.id });
    const [visit] = await db
      .insert(visitorSessions)
      .values({ visitorId: rows[0]!.id, key: randomUUID(), startedAt: now, lastSeenAt: now })
      .returning({ id: visitorSessions.id });
    await db.insert(visitorEvents).values({
      visitorId: rows[0]!.id,
      sessionId: visit!.id,
      type: "add_to_cart",
      path: "/products/magic-eraser-sponge",
      createdAt: now,
    });

    const all = await listVisitors({ q: town, perPage: 25 });
    expect(all.total).toBe(5);
    expect(all.rows.filter((r) => r.quick)).toHaveLength(2);

    const ai = await listVisitors({ q: town, channel: "ai" });
    expect(ai.total).toBe(2);

    expect((await listVisitors({ q: town, hideQuick: "1" })).total).toBe(3);
    expect((await listVisitors({ q: town, period: "30d" })).total).toBe(4);
    expect((await listVisitors({ q: town, place: "abroad", device: "desktop" })).total).toBe(2);
    expect((await listVisitors({ q: town, filter: "carted" })).total).toBe(1);
    expect((await listVisitors({ q: town, filter: "returning" })).total).toBe(1);

    const paged = await listVisitors({ q: town, perPage: 25, page: 2 });
    expect(paged.rows).toHaveLength(0);
    expect(paged.pageCount).toBe(1);

    const summary = await getVisitorListSummary(ai.params);
    expect(summary.visitors).toBe(2);
    expect(summary.carted).toBe(1);
    expect(summary.india).toBe(2);
    // Each breakdown leaves its own filter out: every channel shows, out of all five.
    expect(summary.channels.total).toBe(5);
    expect(Object.fromEntries(summary.channels.rows.map((r) => [r.key, r.visitors]))).toEqual({
      ai: 2,
      direct: 2,
      search: 1,
    });
    expect(summary.devices.total).toBe(2);

    const hidden = await getVisitorListSummary((await listVisitors({ q: town, hideQuick: "1" })).params);
    expect(hidden.visitors).toBe(3);
    expect(hidden.quick).toBe(2);
  });
});
