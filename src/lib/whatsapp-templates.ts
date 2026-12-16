import { siteConfig } from "@/config/site";
import { formatPaise } from "./money";

/**
 * Ready-to-send WhatsApp messages for staff (opened with wa.me, sent from the
 * store's own WhatsApp). Plain text, short, in the customer's interest.
 */

type OrderLike = {
  orderNumber: string;
  customerName: string;
  phone: string;
  total: number;
  city: string;
  courierName?: string | null;
  awbCode?: string | null;
  trackingUrl?: string | null;
};

const first = (name: string) => name.trim().split(/\s+/)[0] ?? name;

export function waLink(phone: string, text: string): string {
  return `https://wa.me/91${phone}?text=${encodeURIComponent(text)}`;
}

export function codVerificationText(o: OrderLike): string {
  return `Hi ${first(o.customerName)}, this is ${siteConfig.name}. Thank you for your order ${o.orderNumber} (${formatPaise(o.total)}, Cash on Delivery, delivering to ${o.city}). Please reply YES to confirm, and we'll ship it right away.`;
}

type ItemLike = { name: string; packCount: number; qty: number };

const DIVIDER = "━━━━━━━━━━━━━━";

/**
 * The "your order has shipped" message, laid out the way big D2C brands send
 * theirs: bold header, emoji-labelled order details, usage tips, sign-off.
 * Blank lines matter: WhatsApp keeps them, and without them it reads as one block.
 */
export function shippedText(
  o: OrderLike & { paymentMethod?: string },
  trackPage: string,
  items: ItemLike[] = [],
): string {
  const track = o.trackingUrl && /^https:\/\//.test(o.trackingUrl) ? o.trackingUrl : trackPage;
  const itemLine = items
    .map((i) => `${i.name} (${i.packCount * i.qty} sponges)${i.qty > 1 ? ` × ${i.qty}` : ""}`)
    .join(", ");
  const payment =
    o.paymentMethod === "cod"
      ? `Cash on Delivery, please keep ${formatPaise(o.total)} ready`
      : "Already paid, nothing to pay at the door";
  const details = [
    `📦 *Order:* ${o.orderNumber}`,
    itemLine ? `🧽 *Item:* ${itemLine}` : null,
    o.courierName ? `🏷️ *Courier:* ${o.courierName}` : null,
    o.awbCode ? `🔢 *AWB:* ${o.awbCode}` : null,
    `✅ *Payment:* ${payment}`,
  ].filter(Boolean);
  return [
    `*${siteConfig.name}* ✨`,
    `Hi ${first(o.customerName)}! 👋`,
    "🚚 *Your order is on its way!*",
    details.join("\n"),
    `📍 *Track it here:*\n${track}`,
    "📞 Please keep your phone reachable. The delivery partner may call before arriving.",
    DIVIDER,
    "💡 *How to use*\n1️⃣ Wet the sponge\n2️⃣ Squeeze out extra water\n3️⃣ Rub gently on the mark",
    "_Spot-test a small hidden area first on painted walls._",
    DIVIDER,
    "Any issue with your parcel? Just reply here with a photo and we'll fix it right away. 💚",
    `Team ${siteConfig.name}\n${new URL(siteConfig.url).host}`,
  ].join("\n\n");
}

export function paymentReminderText(o: OrderLike, orderLink: string): string {
  return `Hi ${first(o.customerName)}, your ${siteConfig.name} order ${o.orderNumber} (${formatPaise(o.total)}) is saved but not paid yet. You can finish paying, or switch to Cash on Delivery, here: ${orderLink}`;
}

export function generalText(o: OrderLike): string {
  return `Hi ${first(o.customerName)}, this is ${siteConfig.name} about your order ${o.orderNumber}.`;
}
