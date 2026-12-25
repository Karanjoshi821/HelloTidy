import { eq } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getDb } from "@/lib/db";
import { orderEvents, orders } from "@/lib/db/schema";
import { shipyaariConfig } from "@/lib/env";
import type { OrderWithItems } from "@/lib/notify/types";
import { getOrderById, placeOrder } from "@/lib/orders/service";
import { nextShipyaariRef, shipyaariDraftPayload } from "@/lib/shipping/shipyaari-order";
import { checkout, ctx } from "./helpers";

const ENV = {
  SHIPYAARI_EMAIL: "seller@example.com",
  SHIPYAARI_PASSWORD: "secret",
  SHIPYAARI_PICKUP_NAME: "Test Warehouse",
  SHIPYAARI_PICKUP_PHONE: "+91 98765 43210",
  SHIPYAARI_PICKUP_ADDRESS: "12 Test Road, Surat, Gujarat",
  SHIPYAARI_PICKUP_PINCODE: "395004",
};

function setEnv(overrides: Record<string, string> = {}) {
  for (const [k, v] of Object.entries({ ...ENV, SHIPYAARI_SYNC_ORDERS: "", VERCEL_ENV: "", ...overrides }))
    vi.stubEnv(k, v);
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("shipyaariConfig", () => {
  it("is off without the login, and names what is still missing with it", () => {
    setEnv({ SHIPYAARI_PASSWORD: "" });
    expect(shipyaariConfig()).toBeNull();
    setEnv({ SHIPYAARI_PICKUP_NAME: "", SHIPYAARI_PICKUP_PHONE: "12345", VERCEL_ENV: "production" });
    expect(shipyaariConfig()).toMatchObject({
      missing: ["SHIPYAARI_PICKUP_NAME", "SHIPYAARI_PICKUP_PHONE"],
      syncOrders: false,
    });
  });

  it("sends by itself on the live site only, unless told otherwise", () => {
    setEnv();
    expect(shipyaariConfig()).toMatchObject({ missing: [], syncOrders: false, pickup: { phone: "9876543210" } });
    setEnv({ VERCEL_ENV: "production" });
    expect(shipyaariConfig()?.syncOrders).toBe(true);
    setEnv({ VERCEL_ENV: "production", SHIPYAARI_SYNC_ORDERS: "0" });
    expect(shipyaariConfig()?.syncOrders).toBe(false);
    setEnv({ VERCEL_ENV: "preview", SHIPYAARI_SYNC_ORDERS: "1" });
    expect(shipyaariConfig()?.syncOrders).toBe(true);
  });
});

describe("nextShipyaariRef", () => {
  it("never reuses an id", () => {
    expect(nextShipyaariRef("HT-ABC123", null)).toBe("HT-ABC123");
    expect(nextShipyaariRef("HT-ABC123", "HT-ABC123")).toBe("HT-ABC123-2");
    expect(nextShipyaariRef("HT-ABC123", "HT-ABC123-2")).toBe("HT-ABC123-3");
  });
});

describe("shipyaariDraftPayload", () => {
  const order = {
    orderNumber: "HT-ABC123",
    customerName: "Priya  Rani Sharma",
    phone: "9812345670",
    address1: "Flat 12, Shanti Apartments",
    address2: "MG Road",
    landmark: "City Hospital",
    city: "Pune",
    state: "Maharashtra",
    pincode: "411001",
    paymentMethod: "prepaid",
    subtotal: 109_800,
    discount: 10_000,
    shippingFee: 0,
    codFee: 0,
    total: 99_800,
    items: [{ packId: "pack-25", sku: "HT-SPONGE-25", name: "Home Pack", packCount: 25, qty: 2, unitPrice: 54_900 }],
  } as unknown as OrderWithItems;
  const opts = {
    ref: "HT-ABC123",
    pickup: { name: "Test Warehouse", phone: "9876543210", address: "12 Test Road, Surat", pincode: "395004" },
    weightGramsByPack: new Map([
      ["pack-25", 500],
      ["pack-50", 1500],
    ]),
    brandName: "Hello Tidy",
  };

  it("maps the customer, pickup and parcel, with phones and PINs as numbers", () => {
    expect(shipyaariDraftPayload(order, opts)).toMatchObject({
      orderId: "HT-ABC123",
      orderType: "B2C",
      transit: "FORWARD",
      pickupDetails: { fullAddress: "12 Test Road, Surat", pincode: 395004, contact: { mobileNo: 9876543210 } },
      deliveryDetails: {
        fullAddress: "Flat 12, Shanti Apartments, MG Road, Near City Hospital, Pune, Maharashtra 411001",
        pincode: 411001,
        contact: { name: "Priya Rani Sharma", mobileNo: 9812345670 },
      },
      boxInfo: [{ deadWeight: 1, length: 20, breadth: 15, height: 8, discount: 100 }],
    });
  });

  it("doesn't say Near twice when the customer typed it", () => {
    const typed = shipyaariDraftPayload({ ...order, landmark: "near City Hospital" }, opts);
    expect(typed.deliveryDetails.fullAddress).toBe(
      "Flat 12, Shanti Apartments, MG Road, near City Hospital, Pune, Maharashtra 411001",
    );
  });

  it("collects cash only on COD orders, and always our own total", () => {
    const cod = (o: OrderWithItems) => shipyaariDraftPayload(o, opts).boxInfo[0]!.codInfo;
    expect(cod(order)).toEqual({ isCod: false, collectableAmount: 0, invoiceValue: 998 });
    expect(cod({ ...order, paymentMethod: "cod", codFee: 4_900, total: 104_700 })).toEqual({
      isCod: true,
      collectableAmount: 1047,
      invoiceValue: 1047,
    });
  });

  it("declares the Mega Pack at 20 x 20 x 17 cm and 1.5 kg", () => {
    const mega = { ...order, items: [{ ...order.items[0]!, packId: "pack-50", qty: 1 }] };
    const box = shipyaariDraftPayload(mega, opts).boxInfo[0]!;
    expect(box).toMatchObject({ length: 20, breadth: 20, height: 17, deadWeight: 1.5 });
    expect(box.products[0]).toMatchObject({ length: 20, breadth: 20, height: 17, deadWeight: 1.5 });
  });
});

type Call = { path: string; auth: string | null; body: Record<string, unknown> };

/** A fake Shipyaari. `draft` answers each draft request; the login works unless `login` says otherwise. */
function fakeShipyaari(answers: { login?: () => Response; draft?: (n: number) => Response | Promise<Response> } = {}) {
  const calls: Call[] = [];
  vi.stubGlobal("fetch", async (url: string | URL, init?: RequestInit) => {
    const path = new URL(String(url)).pathname;
    calls.push({ path, auth: new Headers(init?.headers).get("authorization"), body: JSON.parse(String(init?.body)) });
    if (path === "/api/v1/seller/signIn") {
      const n = calls.filter((c) => c.path === path).length;
      return answers.login?.() ?? Response.json({ success: true, data: [{ token: `token-${n}` }] });
    }
    if (path !== "/api/v1/order/placeDraftOrderApi") throw new Error(`unexpected call to ${path}`);
    const n = calls.filter((c) => c.path === path).length;
    return (
      answers.draft?.(n) ?? Response.json({ success: true, data: [], message: "Draft Order Created Successfully" })
    );
  });
  return {
    logins: () => calls.filter((c) => c.path.endsWith("/signIn")).length,
    drafts: () => calls.filter((c) => c.path.endsWith("/placeDraftOrderApi")),
  };
}

describe("sending an order", () => {
  // The client keeps its login between calls, so each test loads a fresh copy.
  async function load() {
    vi.resetModules();
    return import("@/lib/shipping/shipyaari-sync");
  }
  const confirmedOrder = async () => (await placeOrder(checkout(), ctx)).order;
  const saved = async (id: string) => (await getOrderById(id))!;
  const events = async (id: string) => {
    const rows = await (await getDb()).select().from(orderEvents).where(eq(orderEvents.orderId, id));
    return rows.filter((e) => e.type === "shipyaari").map((e) => e.message);
  };

  beforeEach(() => {
    setEnv({ SHIPYAARI_SYNC_ORDERS: "1" });
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    vi.spyOn(console, "info").mockImplementation(() => undefined);
  });

  it("makes one draft, and never a second one by itself", async () => {
    const api = fakeShipyaari();
    const { sendOrderToShipyaari } = await load();
    const order = await confirmedOrder();
    expect(await sendOrderToShipyaari(order.id)).toEqual({
      ok: true,
      message: `Sent to Shipyaari as draft ${order.orderNumber}`,
    });
    expect((await sendOrderToShipyaari(order.id)).ok).toBe(false);
    expect(api.drafts()).toHaveLength(1);
    expect(api.drafts()[0]).toMatchObject({
      auth: "Bearer token-1",
      body: { orderId: order.orderNumber, pickupDetails: { contact: { name: "Test Warehouse" } } },
    });
    const row = await saved(order.id);
    expect(row).toMatchObject({ shipyaariRef: order.orderNumber, shipyaariError: null, shipyaariClaimedAt: null });
    expect(row.shipyaariSyncedAt).toBeInstanceOf(Date);
    expect(await events(order.id)).toEqual([`Sent to Shipyaari as draft ${order.orderNumber}`]);
  });

  it("stays quiet off the live site, but the button still works", async () => {
    setEnv();
    const api = fakeShipyaari();
    const { sendOrderToShipyaari } = await load();
    const order = await confirmedOrder();
    expect((await sendOrderToShipyaari(order.id)).ok).toBe(false);
    expect(api.logins()).toBe(0);
    expect((await sendOrderToShipyaari(order.id, { manual: { lastRef: null } })).ok).toBe(true);
  });

  it("sends nothing while a pickup detail is missing, or for a cancelled order", async () => {
    const api = fakeShipyaari();
    const { sendOrderToShipyaari } = await load();
    const order = await confirmedOrder();
    setEnv({ SHIPYAARI_PICKUP_NAME: "" });
    expect((await sendOrderToShipyaari(order.id, { manual: { lastRef: null } })).message).toContain(
      "SHIPYAARI_PICKUP_NAME",
    );
    setEnv();
    await (await getDb()).update(orders).set({ status: "cancelled" }).where(eq(orders.id, order.id));
    expect((await sendOrderToShipyaari(order.id, { manual: { lastRef: null } })).message).toContain("cancelled");
    expect(api.logins()).toBe(0);
  });

  it("re-sends under a new id, and refuses a page that is out of date", async () => {
    const api = fakeShipyaari();
    const { sendOrderToShipyaari } = await load();
    const order = await confirmedOrder();
    await sendOrderToShipyaari(order.id);
    expect((await sendOrderToShipyaari(order.id, { manual: { lastRef: null } })).message).toContain("Already sent");
    expect((await sendOrderToShipyaari(order.id, { manual: { lastRef: order.orderNumber } })).ok).toBe(true);
    expect(api.drafts().map((c) => c.body.orderId)).toEqual([order.orderNumber, `${order.orderNumber}-2`]);
  });

  it("makes one draft when it is sent twice at the same moment", async () => {
    const api = fakeShipyaari();
    const { sendOrderToShipyaari } = await load();
    const order = await confirmedOrder();
    const click = () => sendOrderToShipyaari(order.id, { manual: { lastRef: null } });
    const results = await Promise.all([click(), click()]);
    expect(results.filter((r) => r.ok)).toHaveLength(1);
    expect(api.drafts()).toHaveLength(1);
  });

  it("shows Shipyaari's reason on the order, including an error sent as 200, and can try again", async () => {
    const api = fakeShipyaari({
      draft: (n) =>
        n === 1
          ? Response.json(
              { success: false, data: [], message: "Pickup Contact Mobile Number must be 10 digit" },
              { status: 422 },
            )
          : n === 2
            ? Response.json({ success: false, data: [], message: "KYC is not completed" })
            : Response.json({ success: true, data: [] }),
    });
    const { sendOrderToShipyaari } = await load();
    const order = await confirmedOrder();
    const send = () => sendOrderToShipyaari(order.id, { manual: { lastRef: null } });
    expect((await send()).message).toBe("Shipyaari said: Pickup Contact Mobile Number must be 10 digit");
    expect(await saved(order.id)).toMatchObject({
      shipyaariRef: null,
      shipyaariSyncedAt: null,
      shipyaariClaimedAt: null,
    });
    expect((await send()).message).toBe("Shipyaari said: KYC is not completed");
    expect((await send()).ok).toBe(true);
    expect((await saved(order.id)).shipyaariError).toBeNull();
    expect(new Set(api.drafts().map((c) => c.body.orderId))).toEqual(new Set([order.orderNumber]));
  });

  it("tries a wrong password once, then waits", async () => {
    const api = fakeShipyaari({
      login: () => Response.json({ success: false, data: [], message: "User / Password Invalid !!" }, { status: 500 }),
    });
    const { sendOrderToShipyaari } = await load();
    const order = await confirmedOrder();
    const send = () => sendOrderToShipyaari(order.id, { manual: { lastRef: null } });
    expect((await send()).message).toContain("User / Password Invalid !!");
    expect((await send()).message).toContain("login paused");
    expect(api.logins()).toBe(1);
    expect(api.drafts()).toHaveLength(0);
  });

  it("logs in again once when the login has expired", async () => {
    const api = fakeShipyaari({ draft: () => Response.json({ success: false }, { status: 401 }) });
    const { sendOrderToShipyaari } = await load();
    const order = await confirmedOrder();
    expect((await sendOrderToShipyaari(order.id)).ok).toBe(false);
    expect(api.drafts().map((c) => c.auth)).toEqual(["Bearer token-1", "Bearer token-2"]);
  });

  it("says to check first when no answer came back, and won't reuse that id", async () => {
    const api = fakeShipyaari({
      draft: (n) => (n === 1 ? Promise.reject(new Error("timeout")) : Response.json({ success: true, data: [] })),
    });
    const { sendOrderToShipyaari } = await load();
    const order = await confirmedOrder();
    expect((await sendOrderToShipyaari(order.id)).message).toContain("may or may not be there");
    expect(await saved(order.id)).toMatchObject({ shipyaariRef: order.orderNumber, shipyaariSyncedAt: null });
    expect((await sendOrderToShipyaari(order.id, { manual: { lastRef: order.orderNumber } })).ok).toBe(true);
    expect(api.drafts()[1]!.body.orderId).toBe(`${order.orderNumber}-2`);
  });

  it("says what to fix by hand when a sent order changes, and nothing when it was never sent", async () => {
    fakeShipyaari();
    const { flagOutdatedDraft, sendOrderToShipyaari } = await load();
    const order = await confirmedOrder();
    expect(await flagOutdatedDraft(order.id, "cancelled")).toBeNull();
    expect(await events(order.id)).toEqual([]);
    await sendOrderToShipyaari(order.id);
    expect(await flagOutdatedDraft(order.id, "address")).toContain("old customer details");
    expect((await saved(order.id)).shipyaariError).toContain(order.orderNumber);
    expect(await events(order.id)).toHaveLength(2);
  });
});
