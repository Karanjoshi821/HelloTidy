import { product } from "@/config/products";
import { siteConfig } from "@/config/site";
import type { OrderWithItems } from "../notify/types";
import { rupeesInWords } from "./amount-in-words";

/**
 * The invoice printed for the parcel and sent to the customer, built from an
 * order. Hello Tidy is not registered under GST yet (siteConfig.gstin is
 * empty), so this is a plain invoice with no tax breakup: never call it a
 * "Tax Invoice" until there is a GSTIN, HSN codes and CGST/SGST/IGST lines
 * (see the GST invoice in the Skelmet project for that layout).
 *
 * The invoice number is the order number: one invoice per order, never
 * reused, and no counter table to keep in step.
 */

/** One line of the goods table, in paise. A discount is a negative line. */
export type InvoiceRow = {
  description: string;
  detail: string | null;
  qty: number | null;
  rate: number | null;
  amount: number;
};

export type Invoice = {
  number: string;
  /** When the order was confirmed (paid, or COD placed). */
  date: Date;
  orderNumber: string;
  orderDate: Date;
  paymentTerms: string;
  paymentReference: string | null;
  courier: string | null;
  awb: string | null;
  buyer: { name: string; lines: string[]; phone: string };
  /** "Ranga reddy - 509207", for the details box. */
  destination: string;
  placeOfSupply: string;
  rows: InvoiceRow[];
  totalQty: number;
  /** Paise. Always equals the order total. */
  total: number;
  amountInWords: string;
  /** Drawn large beside the title, e.g. CANCELLED. */
  stamp: string | null;
  gstin: string | null;
};

/** Orders that have no invoice yet: nothing has been bought. */
export function invoiceBlocker(order: Pick<OrderWithItems, "status">): string | null {
  if (order.status === "pending_payment") return "This order isn't paid or confirmed yet, so it has no invoice.";
  return null;
}

export function paymentTerms(order: Pick<OrderWithItems, "paymentMethod" | "paymentStatus">): string {
  if (order.paymentMethod === "prepaid") return "Prepaid online";
  return order.paymentStatus === "paid" ? "Cash on delivery (paid)" : "Cash on delivery";
}

export function buildInvoice(order: OrderWithItems): Invoice {
  const rows: InvoiceRow[] = order.items.map((item) => ({
    description: `${product.name}, ${item.name}`,
    detail: `${item.packCount} sponges per pack · SKU ${item.sku}`,
    qty: item.qty,
    rate: item.unitPrice,
    amount: item.lineTotal,
  }));
  if (order.shippingFee > 0) {
    rows.push({ description: "Shipping charges", detail: null, qty: null, rate: null, amount: order.shippingFee });
  }
  if (order.codFee > 0) {
    rows.push({ description: "Cash on delivery charges", detail: null, qty: null, rate: null, amount: order.codFee });
  }
  if (order.discount > 0) {
    rows.push({
      description: order.couponCode ? `Discount (${order.couponCode})` : "Discount",
      detail: null,
      qty: null,
      rate: null,
      amount: -order.discount,
    });
  }

  const cityLine = [order.city, order.state].filter(Boolean).join(", ");
  const stamp = order.status === "cancelled" ? "CANCELLED" : order.paymentStatus === "refunded" ? "REFUNDED" : null;

  return {
    number: order.orderNumber,
    date: order.confirmedAt ?? order.paidAt ?? order.createdAt,
    orderNumber: order.orderNumber,
    orderDate: order.createdAt,
    paymentTerms: paymentTerms(order),
    paymentReference: order.razorpayPaymentId ?? order.paymentReference ?? null,
    courier: order.courierName || null,
    awb: order.awbCode || null,
    buyer: {
      name: order.customerName,
      lines: [
        order.address1,
        order.address2,
        order.landmark ? `Landmark: ${order.landmark}` : null,
        `${cityLine} - ${order.pincode}`,
      ].filter((line): line is string => Boolean(line && line.trim())),
      phone: order.phone,
    },
    destination: `${order.city} - ${order.pincode}`,
    placeOfSupply: order.state,
    rows,
    totalQty: order.items.reduce((n, item) => n + item.qty, 0),
    total: order.total,
    amountInWords: rupeesInWords(order.total / 100),
    stamp,
    gstin: siteConfig.gstin || null,
  };
}

/** "HT-CWYZRT" becomes "Invoice-HT-CWYZRT.pdf". */
export function invoiceFileName(orderNumber: string): string {
  return `Invoice-${orderNumber.replace(/[^A-Za-z0-9-]/g, "")}.pdf`;
}
