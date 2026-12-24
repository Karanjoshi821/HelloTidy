import { describe, expect, it } from "vitest";
import { rupeesInWords } from "@/lib/invoice/amount-in-words";
import { buildInvoice, invoiceBlocker, invoiceFileName } from "@/lib/invoice/invoice";
import { renderInvoicePdf } from "@/lib/invoice/invoice-pdf";
import { signedInvoicePath, verifyInvoiceLink } from "@/lib/invoice/response";
import type { OrderWithItems } from "@/lib/notify/types";

const ID = "65c67505-75d3-4d8d-8da4-aed2c7899433";
const at = new Date("2026-12-11T03:23:31Z");

function order(overrides: Partial<OrderWithItems> = {}): OrderWithItems {
  return {
    id: ID,
    orderNumber: "HT-TEST01",
    status: "confirmed",
    paymentMethod: "cod",
    paymentStatus: "unpaid",
    customerName: "Asha Rao",
    phone: "9876543210",
    email: null,
    address1: "12 MG Road",
    address2: null,
    landmark: "Near the park",
    city: "Pune",
    state: "Maharashtra",
    pincode: "411001",
    subtotal: 109800,
    discount: 5000,
    shippingFee: 0,
    codFee: 4900,
    total: 109700,
    couponCode: "HELLO50",
    razorpayPaymentId: null,
    paymentReference: null,
    courierName: "Delhivery",
    awbCode: "123456",
    createdAt: at,
    confirmedAt: at,
    paidAt: null,
    items: [{ name: "Home Pack", sku: "HT-SPONGE-25", packCount: 25, qty: 2, unitPrice: 54900, lineTotal: 109800 }],
    ...overrides,
  } as OrderWithItems;
}

describe("invoice", () => {
  it("lists goods, COD fee and discount, and totals to the order total", () => {
    const inv = buildInvoice(order());
    expect(inv.number).toBe("HT-TEST01");
    expect(inv.rows.map((r) => r.amount)).toEqual([109800, 4900, -5000]);
    expect(inv.rows.reduce((s, r) => s + r.amount, 0)).toBe(inv.total);
    expect(inv.totalQty).toBe(2);
    expect(inv.paymentTerms).toBe("Cash on delivery");
    expect(inv.buyer.lines).toEqual(["12 MG Road", "Landmark: Near the park", "Pune, Maharashtra - 411001"]);
    expect(inv.amountInWords).toBe("Rupees One Thousand Ninety Seven Only");
    expect(inv.stamp).toBeNull();
  });

  it("stamps cancelled orders and refuses unpaid ones", () => {
    expect(buildInvoice(order({ status: "cancelled" })).stamp).toBe("CANCELLED");
    expect(invoiceBlocker(order({ status: "pending_payment" }))).toMatch(/no invoice/);
    expect(invoiceBlocker(order())).toBeNull();
  });

  it("renders a one-page PDF", async () => {
    const pdf = await renderInvoicePdf(buildInvoice(order()));
    expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
    expect(pdf.toString("latin1").match(/\/Type \/Page\b/g)).toHaveLength(1);
  });

  it("draws the logo and the signature on every invoice, whatever its status", async () => {
    for (const o of [
      order(),
      order({ paymentMethod: "prepaid", paymentStatus: "paid" }),
      order({ status: "cancelled" }),
    ]) {
      const pdf = (await renderInvoicePdf(buildInvoice(o))).toString("latin1");
      // Each transparent PNG becomes an image plus its alpha mask.
      expect(pdf.match(/\/SMask \d+ 0 R/g)).toHaveLength(2);
    }
  });

  it("names the file after the order", () => {
    expect(invoiceFileName("HT-CWYZRT")).toBe("Invoice-HT-CWYZRT.pdf");
  });

  it("writes paise in words", () => {
    expect(rupeesInWords(349)).toBe("Rupees Three Hundred Forty Nine Only");
    expect(rupeesInWords(1234.5)).toBe("Rupees One Thousand Two Hundred Thirty Four and Fifty Paise Only");
  });
});

describe("signed invoice links", () => {
  const now = Date.UTC(2026, 11, 11, 4, 0);
  const parts = (path: string) => new URL(path, "https://hellotidy.in").searchParams;

  it("accepts its own link until it expires", () => {
    const q = parts(signedInvoicePath(ID, now).path);
    expect(verifyInvoiceLink(ID, q.get("exp"), q.get("sig"), now + 60_000)).toBe(true);
    expect(verifyInvoiceLink(ID, q.get("exp"), q.get("sig"), now + 16 * 60_000)).toBe(false);
  });

  it("rejects another order's id, a changed expiry or a missing signature", () => {
    const q = parts(signedInvoicePath(ID, now).path);
    const other = "11111111-2222-3333-4444-555555555555";
    expect(verifyInvoiceLink(other, q.get("exp"), q.get("sig"), now)).toBe(false);
    expect(verifyInvoiceLink(ID, String(Number(q.get("exp")) + 1000), q.get("sig"), now)).toBe(false);
    expect(verifyInvoiceLink(ID, q.get("exp"), null, now)).toBe(false);
  });
});
