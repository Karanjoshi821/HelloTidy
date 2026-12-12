import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  CUSTOMER_EMAIL_KINDS,
  customerEmailBlocker,
  customerEmailRows,
  sendCustomerEmail,
  sendStatusEmail,
} from "@/lib/notify/email";
import type { OrderWithItems } from "@/lib/notify/types";

// The email module records each send on the order timeline; capture those instead of touching a database.
const { events } = vi.hoisted(() => ({
  events: [] as { orderId: string; type: string; message: string; actor: string }[],
}));
vi.mock("@/lib/orders/service", () => ({
  recordOrderEvent: async (orderId: string, type: string, message: string, actor: string) => {
    events.push({ orderId, type, message, actor });
  },
}));

const ID = "65c67505-75d3-4d8d-8da4-aed2c7899433";
const at = new Date("2026-12-11T03:23:31Z");

function order(overrides: Partial<OrderWithItems> = {}): OrderWithItems {
  return {
    id: ID,
    orderNumber: "HT-TEST01",
    publicToken: "tok_123",
    status: "confirmed",
    paymentMethod: "prepaid",
    paymentStatus: "paid",
    customerName: "Asha <b>Rao</b>",
    phone: "9876543210",
    email: "asha@example.com",
    address1: "12 MG Road",
    address2: null,
    landmark: "Near the park",
    city: "Pune",
    state: "Maharashtra",
    pincode: "411001",
    subtotal: 109800,
    discount: 5000,
    shippingFee: 0,
    codFee: 0,
    total: 104800,
    couponCode: "HELLO50",
    refundedAmount: 0,
    razorpayPaymentId: "pay_1",
    paymentReference: null,
    courierName: "Shadowfax",
    awbCode: "SF123",
    trackingUrl: null,
    cancelReason: null,
    createdAt: at,
    confirmedAt: at,
    paidAt: at,
    items: [{ name: "Home Pack", sku: "HT-SPONGE-25", packCount: 25, qty: 2, unitPrice: 54900, lineTotal: 109800 }],
    ...overrides,
  } as OrderWithItems;
}

type Sent = { headers: Record<string, string>; body: Record<string, unknown> };
let sent: Sent[] = [];
let respond: () => Response = () => new Response(JSON.stringify({ id: "re_1" }), { status: 200 });

beforeEach(() => {
  sent = [];
  events.length = 0;
  respond = () => new Response(JSON.stringify({ id: "re_1" }), { status: 200 });
  vi.stubEnv("RESEND_API_KEY", "re_test");
  vi.stubEnv("EMAIL_FROM", "Hello Tidy <support@hellotidy.in>");
  vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
    sent.push({ headers: init.headers as Record<string, string>, body: JSON.parse(String(init.body)) });
    return respond();
  });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("customer email rules", () => {
  it("allows each email only when the order is in the matching state", () => {
    expect(customerEmailBlocker(order(), "confirmation")).toBeNull();
    expect(customerEmailBlocker(order({ status: "pending_payment" }), "confirmation")).toMatch(/isn't paid/);
    expect(customerEmailBlocker(order(), "shipped")).toMatch(/hasn't shipped/);
    expect(customerEmailBlocker(order({ status: "delivered" }), "shipped")).toBeNull();
    expect(customerEmailBlocker(order({ status: "delivered" }), "delivered")).toBeNull();
    expect(customerEmailBlocker(order({ status: "cancelled" }), "cancelled")).toBeNull();
    expect(customerEmailBlocker(order(), "refund")).toMatch(/No refund/);
    expect(customerEmailBlocker(order({ status: "rto" }), "delivery_failed")).toBeNull();
    expect(customerEmailBlocker(order({ email: null }), "confirmation")).toMatch(/no email/);
  });
});

describe("sending", () => {
  it("sends the confirmation with the invoice attached, reply-to support and an idempotency key", async () => {
    const result = await sendCustomerEmail(order(), "confirmation", { actor: "system" });
    expect(result.ok).toBe(true);
    expect(sent).toHaveLength(1);
    const { body, headers } = sent[0];
    expect(body.to).toEqual(["asha@example.com"]);
    expect(body.reply_to).toBe("support@hellotidy.in");
    expect(body.subject).toBe("Order HT-TEST01 confirmed");
    expect(headers["Idempotency-Key"]).toBe(`order-${ID}-confirmation`);
    const attachments = body.attachments as { filename: string; content: string }[];
    expect(attachments[0].filename).toBe("Invoice-HT-TEST01.pdf");
    expect(Buffer.from(attachments[0].content, "base64").subarray(0, 5).toString()).toBe("%PDF-");
    expect(events[0]).toMatchObject({ type: "email_sent", message: expect.stringContaining("invoice attached") });
  });

  it("escapes customer text and keeps every email small and free of blanks", async () => {
    const states: Partial<OrderWithItems>[] = [
      {},
      { status: "shipped" },
      { status: "delivered" },
      { status: "cancelled", cancelReason: "Customer asked" },
      { refundedAmount: 104800, paymentStatus: "refunded" },
      { status: "rto" },
    ];
    for (const [i, kind] of CUSTOMER_EMAIL_KINDS.entries()) {
      const result = await sendCustomerEmail(order(states[i]), kind, { actor: "a@b.c", manual: true });
      expect(result.ok, kind).toBe(true);
    }
    expect(sent).toHaveLength(CUSTOMER_EMAIL_KINDS.length);
    for (const { body, headers } of sent) {
      const html = String(body.html);
      const text = String(body.text);
      expect(headers["Idempotency-Key"]).toBeUndefined();
      expect(Buffer.byteLength(html)).toBeLessThan(80 * 1024);
      expect(html).toContain("HT-TEST01");
      expect(html).not.toContain("<b>Rao</b>");
      expect(html).toContain("Asha");
      expect(html + text).not.toMatch(/undefined|NaN|\bnull\b|\[object/);
      expect(html).toMatch(/\/email\/logo\.png"/);
      expect(html).not.toContain("—");
    }
  });

  it("says pay on delivery for COD and nothing to pay for prepaid", async () => {
    await sendCustomerEmail(
      order({ paymentMethod: "cod", paymentStatus: "unpaid", codFee: 4900, total: 109700 }),
      "confirmation",
      {
        actor: "system",
      },
    );
    await sendCustomerEmail(order({ status: "shipped" }), "shipped", { actor: "system" });
    expect(sent[0].body.subject).toBe("Order HT-TEST01 confirmed: pay ₹1,097 on delivery");
    expect(String(sent[0].body.html)).toContain("Cash on Delivery");
    expect(String(sent[1].body.html)).toContain("nothing to pay at delivery");
    expect(String(sent[1].body.html)).toContain("SF123");
  });

  it("records a failure and reports it when Resend refuses", async () => {
    respond = () => new Response("domain not verified", { status: 403 });
    const result = await sendCustomerEmail(order(), "confirmation", { actor: "owner@x.in", manual: true });
    expect(result.ok).toBe(false);
    expect(result.message).toMatch(/403/);
    expect(events[0]).toMatchObject({ type: "email_failed", actor: "owner@x.in" });
  });

  it("explains a manual send when email isn't set up, and skips automatic ones quietly", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    expect((await sendCustomerEmail(order(), "confirmation", { actor: "x", manual: true })).message).toMatch(
      /isn't set up/,
    );
    await sendStatusEmail(order({ status: "shipped" }), "shipped", "system");
    expect(sent).toHaveLength(0);
    expect(events).toHaveLength(0);
  });
});

describe("order page email rows", () => {
  const sentAt = new Date("2026-12-12T01:12:00Z");
  it("shows the three usual emails with sent, ready and upcoming states", () => {
    const rows = customerEmailRows(order({ status: "shipped" }), [
      {
        type: "email_sent",
        message: "Order confirmation email sent to asha@example.com (invoice attached)",
        createdAt: sentAt,
      },
    ]);
    expect(rows.map((r) => [r.kind, r.state, r.canSend])).toEqual([
      ["confirmation", "sent", true],
      ["shipped", "ready", true],
      ["delivered", "upcoming", false],
    ]);
    expect(rows[0].detail).toBe("Invoice PDF attached");
  });

  it("adds cancellation and refund once they apply, and reports failures", () => {
    const rows = customerEmailRows(order({ status: "cancelled", refundedAmount: 34900 }), [
      {
        type: "email_failed",
        message: "Cancellation email to asha@example.com failed: Resend responded 403",
        createdAt: sentAt,
      },
    ]);
    // A cancelled order that never got a confirmation doesn't list one.
    expect(rows.map((r) => [r.kind, r.state])).toEqual([
      ["cancelled", "failed"],
      ["refund", "ready"],
    ]);
    expect(rows[0].detail).toBe("Resend responded 403");
  });
});
