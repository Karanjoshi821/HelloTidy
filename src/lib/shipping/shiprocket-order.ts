import type { OrderWithItems } from "../notify/types";
import { paiseToRupees } from "../money";
import { courierLandmark } from "./landmark";
import { parcelSize, parcelWeightKg } from "./parcel";

/**
 * Builds Shiprocket's "create custom order" body from one of our orders.
 * Pure, so it can be tested without the network.
 *
 * Money: Shiprocket adds shipping and transaction charges to `sub_total` and
 * takes off `total_discount`, so the order total it shows (and, for COD, the
 * cash the courier collects) equals our `order.total`.
 */

/** "YYYY-MM-DD HH:mm" in India time. */
export function shiprocketDate(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")} ${get("hour")}:${get("minute")}`;
}

function splitName(full: string): { first: string; last: string } {
  const words = full.trim().split(/\s+/);
  return { first: words[0] ?? full, last: words.slice(1).join(" ") };
}

export function shiprocketOrderPayload(
  order: OrderWithItems,
  opts: { pickupLocation: string; weightGramsByPack: Map<string, number>; fallbackEmail: string },
) {
  const { first, last } = splitName(order.customerName);
  const address2 = [order.address2, courierLandmark(order.landmark)].filter(Boolean).join(", ");

  return {
    order_id: order.orderNumber,
    order_date: shiprocketDate(order.confirmedAt ?? order.createdAt),
    pickup_location: opts.pickupLocation,
    comment: "Hello Tidy website order",
    billing_customer_name: first,
    billing_last_name: last,
    billing_address: order.address1,
    billing_address_2: address2,
    billing_city: order.city,
    billing_pincode: order.pincode,
    billing_state: order.state,
    billing_country: "India",
    // Shiprocket requires an email; customers may skip it at checkout.
    billing_email: order.email || opts.fallbackEmail,
    billing_phone: order.phone,
    shipping_is_billing: true,
    order_items: order.items.map((i) => ({
      name: `${i.name} (${i.packCount} sponges)`,
      sku: i.sku,
      units: i.qty,
      selling_price: paiseToRupees(i.unitPrice),
      discount: 0,
      tax: 0,
    })),
    payment_method: order.paymentMethod === "cod" ? "COD" : "Prepaid",
    shipping_charges: paiseToRupees(order.shippingFee),
    transaction_charges: paiseToRupees(order.codFee),
    total_discount: paiseToRupees(order.discount),
    sub_total: paiseToRupees(order.subtotal),
    ...parcelSize(order.items),
    weight: parcelWeightKg(order.items, opts.weightGramsByPack),
  };
}
