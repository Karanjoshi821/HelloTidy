import type { OrderWithItems } from "../notify/types";
import { paiseToRupees } from "../money";

/**
 * Builds Shiprocket's "create custom order" body from one of our orders.
 * Pure, so it can be tested without the network.
 *
 * Money: Shiprocket adds shipping and transaction charges to `sub_total` and
 * takes off `total_discount`, so the order total it shows (and, for COD, the
 * cash the courier collects) equals our `order.total`.
 */

/**
 * Packed box sizes. Couriers charge for the higher of the weight and the
 * volumetric weight (length x breadth x height / 5000), so the Mega Pack's
 * bigger box is declared: 1.36 kg by volume, which is the 1.5 kg slab.
 */
export const SHIPPING_BOX_CM = { length: 20, breadth: 15, height: 8 } as const;
export const MEGA_BOX_CM = { length: 20, breadth: 20, height: 17 } as const;
const MEGA_PACK_ID = "pack-50";
/** Used when a pack's weight isn't known. */
const FALLBACK_PACK_GRAMS = 500;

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

/** Mega Packs stack in one parcel, with any smaller packs in a standard box on top. */
function parcelSize(items: OrderWithItems["items"]): { length: number; breadth: number; height: number } {
  const megas = items.reduce((n, i) => (i.packId === MEGA_PACK_ID ? n + i.qty : n), 0);
  if (!megas) return SHIPPING_BOX_CM;
  const others = items.some((i) => i.packId !== MEGA_PACK_ID);
  return { ...MEGA_BOX_CM, height: MEGA_BOX_CM.height * megas + (others ? SHIPPING_BOX_CM.height : 0) };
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
  const grams = order.items.reduce(
    (sum, i) => sum + (opts.weightGramsByPack.get(i.packId) ?? FALLBACK_PACK_GRAMS) * i.qty,
    0,
  );
  const address2 = [order.address2, order.landmark ? `Near ${order.landmark}` : null].filter(Boolean).join(", ");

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
    weight: Math.max(0.1, Math.round(grams / 10) / 100),
  };
}
