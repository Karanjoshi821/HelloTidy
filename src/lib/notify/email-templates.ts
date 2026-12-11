/**
 * Hello Tidy customer emails: one shared layout plus one builder per order event.
 *
 * Email clients are not browsers: everything here is table-based HTML with inline
 * styles, px units, a system font stack and no background images, so it renders
 * the same in Gmail (web and app), Apple Mail, Outlook and Yahoo. Each builder
 * returns the subject, preheader, HTML and a plain-text part.
 */

export type EmailItem = {
  /** Product name, e.g. "Magic Cleaning Sponge". */
  product: string;
  /** Pack name, e.g. "Starter Pack". */
  pack: string;
  packCount: number;
  qty: number;
  /** Paise. */
  lineTotal: number;
  imageUrl: string;
};

export type EmailOrder = {
  orderNumber: string;
  customerName: string;
  phone: string;
  address1: string;
  address2: string | null;
  landmark: string | null;
  city: string;
  state: string;
  pincode: string;
  paymentMethod: "cod" | "prepaid";
  paymentStatus: "unpaid" | "paid" | "failed" | "refunded";
  items: EmailItem[];
  /** All money in paise. */
  subtotal: number;
  discount: number;
  shippingFee: number;
  codFee: number;
  total: number;
  couponCode: string | null;
  courierName: string | null;
  awbCode: string | null;
  trackingUrl: string | null;
  cancelReason: string | null;
  refundedAmount: number | null;
  /** When the order was confirmed (or placed). */
  placedAt: Date;
};

export type EmailBrand = {
  name: string;
  /** Absolute https URLs. */
  siteUrl: string;
  logoUrl: string;
  orderUrl: string;
  trackUrl: string;
  supportEmail: string;
  phoneDisplay: string;
  whatsappUrl: string | null;
  legalName: string;
  addressLine: string;
  policies: { shipping: string; refund: string; privacy: string; terms: string };
  claimWindowDays: number;
  refundDays: string;
  /** Working days from confirmation to delivery, e.g. [3, 8]. */
  deliveryWindow: [number, number];
  /** Working days from dispatch to delivery, e.g. [2, 6]. */
  transitWindow: [number, number];
  howToUse: { title: string; text: string }[];
  avoid: string[];
};

export type BuiltEmail = { subject: string; preheader: string; html: string; text: string };

// ---------------------------------------------------------------- tokens

const C = {
  brand: "#0f7a3c",
  brandDark: "#0b5e2e",
  brandTint: "#eaf5ee",
  ink: "#10231a",
  body: "#3d4a43",
  muted: "#6b7a72",
  line: "#e3e9e5",
  page: "#f2f5f3",
  card: "#ffffff",
  warnBg: "#fff6e5",
  warnInk: "#7a4b00",
};
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

// ---------------------------------------------------------------- helpers

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function rupees(paise: number): string {
  const r = paise / 100;
  return `₹${r.toLocaleString("en-IN", { minimumFractionDigits: r % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
}

function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || name;
}

/** Adds working days, skipping Sundays (couriers in India deliver Mon to Sat). */
function addWorkingDays(from: Date, days: number): Date {
  const d = new Date(from);
  let left = days;
  while (left > 0) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0) left--;
  }
  return d;
}

function shortDate(d: Date): string {
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
}

function deliveryEstimate(order: EmailOrder, brand: EmailBrand, shippedAt?: Date): string {
  const from = shippedAt ?? order.placedAt;
  const [a, b] = shippedAt ? brand.transitWindow : brand.deliveryWindow;
  return `${shortDate(addWorkingDays(from, a))} to ${shortDate(addWorkingDays(from, b))}`;
}

function addressLines(o: EmailOrder): string[] {
  return [
    o.customerName,
    o.address1,
    o.address2 ?? "",
    o.landmark ?? "",
    `${o.city}, ${o.state} ${o.pincode}`,
    o.phone,
  ].filter(Boolean);
}

function codDue(o: EmailOrder): boolean {
  return o.paymentMethod === "cod" && o.paymentStatus !== "paid";
}

// ---------------------------------------------------------------- blocks

function button(label: string, href: string, variant: "solid" | "outline" = "solid"): string {
  const solid = variant === "solid";
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 auto"><tr>
<td align="center" bgcolor="${solid ? C.brand : C.card}" style="border-radius:999px;${solid ? "" : `border:1.5px solid ${C.brand};`}">
<a href="${esc(href)}" target="_blank" style="display:inline-block;padding:14px 30px;font-family:${FONT};font-size:15px;font-weight:700;line-height:20px;color:${solid ? "#ffffff" : C.brand};text-decoration:none;border-radius:999px">${esc(label)}</a>
</td></tr></table>`;
}

/** Three-step tracker: Confirmed, Shipped, Delivered. `step` is how many are done. */
function progress(step: 1 | 2 | 3): string {
  const labels = ["Confirmed", "Shipped", "Delivered"];
  const dot = (done: boolean) =>
    `<td width="24" height="24" align="center" valign="middle" style="width:24px;height:24px;border-radius:12px;background:${done ? C.brand : C.line};color:#ffffff;font-family:${FONT};font-size:13px;font-weight:700;line-height:24px">${done ? "&#10003;" : "&nbsp;"}</td>`;
  const bar = (done: boolean) =>
    `<td style="padding:0 6px"><div style="height:3px;line-height:3px;font-size:0;background:${done ? C.brand : C.line};border-radius:2px">&nbsp;</div></td>`;
  const top = `<tr>${dot(step >= 1)}${bar(step >= 2)}${dot(step >= 2)}${bar(step >= 3)}${dot(step >= 3)}</tr>`;
  const label = (i: number, align: string) =>
    `<td align="${align}" style="padding-top:8px;font-family:${FONT};font-size:12px;font-weight:${i < step ? 700 : 400};color:${i < step ? C.ink : C.muted};white-space:nowrap">${labels[i]}</td>`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${top}</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${label(0, "left")}${label(1, "center")}${label(2, "right")}</tr></table>`;
}

function hero(title: string, intro: string): string {
  return `<h1 style="margin:0 0 10px;font-family:${FONT};font-size:26px;line-height:32px;font-weight:800;color:${C.ink};letter-spacing:-0.3px">${title}</h1>
<p style="margin:0;font-family:${FONT};font-size:16px;line-height:24px;color:${C.body}">${intro}</p>`;
}

function sectionTitle(text: string): string {
  return `<p style="margin:0 0 12px;font-family:${FONT};font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:${C.muted}">${esc(text)}</p>`;
}

/** Highlighted key/value box, e.g. courier and tracking number. */
function factsBox(rows: [string, string][], tone: "brand" | "warn" = "brand"): string {
  const bg = tone === "brand" ? C.brandTint : C.warnBg;
  const ink = tone === "brand" ? C.ink : C.warnInk;
  const body = rows
    .map(
      ([k, v], i) => `<tr>
<td style="padding:${i ? "8px" : "0"} 0 0;font-family:${FONT};font-size:14px;line-height:20px;color:${C.muted};white-space:nowrap;padding-right:12px">${esc(k)}</td>
<td align="right" style="padding:${i ? "8px" : "0"} 0 0;font-family:${FONT};font-size:14px;line-height:20px;font-weight:700;color:${ink}">${v}</td>
</tr>`,
    )
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${bg};border-radius:12px">
<tr><td style="padding:16px 18px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${body}</table></td></tr></table>`;
}

function notice(html: string, tone: "brand" | "warn" = "warn"): string {
  const bg = tone === "brand" ? C.brandTint : C.warnBg;
  const ink = tone === "brand" ? C.brandDark : C.warnInk;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${bg};border-radius:12px">
<tr><td style="padding:14px 18px;font-family:${FONT};font-size:14px;line-height:21px;color:${ink}">${html}</td></tr></table>`;
}

function itemsTable(o: EmailOrder): string {
  return o.items
    .map(
      (
        i,
        idx,
      ) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="${idx ? `border-top:1px solid ${C.line};` : ""}">
<tr>
<td width="72" valign="top" style="padding:${idx ? "14px" : "0"} 0 14px">
<img src="${esc(i.imageUrl)}" width="64" height="64" alt="${esc(i.product)}" style="display:block;width:64px;height:64px;border-radius:10px;border:1px solid ${C.line}">
</td>
<td valign="top" style="padding:${idx ? "14px" : "0"} 12px 14px 4px;font-family:${FONT}">
<p style="margin:0;font-size:15px;line-height:21px;font-weight:700;color:${C.ink}">${esc(i.product)}</p>
<p style="margin:2px 0 0;font-size:14px;line-height:20px;color:${C.body}">${esc(i.pack)} &middot; ${i.packCount} sponges</p>
<p style="margin:2px 0 0;font-size:13px;line-height:19px;color:${C.muted}">Qty ${i.qty}</p>
</td>
<td valign="top" align="right" style="padding:${idx ? "14px" : "0"} 0 14px;font-family:${FONT};font-size:15px;line-height:21px;font-weight:700;color:${C.ink};white-space:nowrap">${rupees(i.lineTotal)}</td>
</tr></table>`,
    )
    .join("");
}

function totalsTable(o: EmailOrder): string {
  const row = (label: string, value: string, strong = false) => `<tr>
<td style="padding:4px 0;font-family:${FONT};font-size:${strong ? 17 : 14}px;line-height:22px;font-weight:${strong ? 800 : 400};color:${strong ? C.ink : C.body}">${label}</td>
<td align="right" style="padding:4px 0;font-family:${FONT};font-size:${strong ? 17 : 14}px;line-height:22px;font-weight:${strong ? 800 : 400};color:${strong ? C.ink : C.body};white-space:nowrap">${value}</td></tr>`;
  const rows = [
    row("Subtotal", rupees(o.subtotal)),
    o.discount > 0
      ? row(`Discount${o.couponCode ? ` (${esc(o.couponCode)})` : ""}`, `&minus;${rupees(o.discount)}`)
      : "",
    row(
      "Shipping",
      o.shippingFee > 0 ? rupees(o.shippingFee) : `<span style="color:${C.brand};font-weight:700">Free</span>`,
    ),
    o.codFee > 0 ? row("Cash on Delivery fee", rupees(o.codFee)) : "",
  ].join("");
  const paid = codDue(o)
    ? `Pay on delivery (cash or UPI)`
    : o.paymentStatus === "refunded"
      ? "Refunded"
      : o.paymentMethod === "cod"
        ? "Paid on delivery"
        : "Paid online";
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid ${C.line}">
<tr><td style="padding-top:12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
${rows}
<tr><td colspan="2" style="padding-top:8px;border-bottom:1px solid ${C.line};font-size:0;line-height:0">&nbsp;</td></tr>
${row("Total", rupees(o.total), true)}
<tr><td colspan="2" style="padding:2px 0 0;font-family:${FONT};font-size:13px;line-height:19px;color:${C.muted}">${paid}</td></tr>
</table></td></tr></table>`;
}

function orderBlock(o: EmailOrder): string {
  return `${sectionTitle("Order summary")}${itemsTable(o)}${totalsTable(o)}`;
}

function twoColumns(left: [string, string], right: [string, string]): string {
  const col = ([title, body]: [string, string]) =>
    `<td class="col" width="50%" valign="top" style="padding:0 16px 16px 0;font-family:${FONT}">
<p style="margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:${C.muted}">${esc(title)}</p>
<p style="margin:0;font-size:14px;line-height:21px;color:${C.body}">${body}</p></td>`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${col(left)}${col(right)}</tr></table>`;
}

function deliverTo(o: EmailOrder): [string, string] {
  const [name, ...rest] = addressLines(o);
  return ["Delivering to", `<strong style="color:${C.ink}">${esc(name)}</strong><br>${rest.map(esc).join("<br>")}`];
}

function helpBlock(brand: EmailBrand): string {
  const wa = brand.whatsappUrl
    ? ` or <a href="${esc(brand.whatsappUrl)}" style="color:${C.brand};font-weight:700;text-decoration:none">WhatsApp us</a>`
    : "";
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid ${C.line}">
<tr><td style="padding-top:20px;font-family:${FONT};font-size:14px;line-height:21px;color:${C.body}">
<strong style="color:${C.ink}">Need help?</strong> Just reply to this email${wa} at ${esc(brand.phoneDisplay)}. A real person reads every message.
</td></tr></table>`;
}

function spacer(px: number): string {
  return `<div style="height:${px}px;line-height:${px}px;font-size:0">&nbsp;</div>`;
}

/** The shared frame: preheader, logo header, white card, footer. */
function layout(brand: EmailBrand, input: { preheader: string; orderNumber?: string; body: string }): string {
  const link = (label: string, href: string) =>
    `<a href="${esc(href)}" style="color:${C.muted};text-decoration:underline">${label}</a>`;
  // Spacer characters stop Gmail pulling body text into the inbox preview after the preheader.
  const filler = "&#847;&zwnj;&nbsp;".repeat(60);
  return `<!doctype html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${esc(brand.name)}</title>
<style>
body{margin:0;padding:0;width:100%!important;-webkit-text-size-adjust:100%}
a{color:${C.brand}}
@media (max-width:620px){
 .card{border-radius:0!important}
 .pad{padding-left:22px!important;padding-right:22px!important}
 .col{display:block!important;width:100%!important}
}
</style>
</head>
<body style="margin:0;padding:0;background:${C.page}">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:${C.page}">${esc(input.preheader)}${filler}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.page}" style="background:${C.page}">
<tr><td align="center" style="padding:24px 0 32px">
<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px">
<tr><td class="pad" style="padding:0 32px 18px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td valign="middle"><a href="${esc(brand.siteUrl)}" target="_blank" style="text-decoration:none"><img src="${esc(brand.logoUrl)}" width="132" height="47" alt="${esc(brand.name)}" style="display:block;width:132px;height:auto;border:0"></a></td>
${input.orderNumber ? `<td align="right" valign="middle" style="font-family:${FONT};font-size:13px;color:${C.muted}">Order <strong style="color:${C.ink}">${esc(input.orderNumber)}</strong></td>` : ""}
</tr></table>
</td></tr>
<tr><td class="card" bgcolor="${C.card}" style="background:${C.card};border-radius:20px;border:1px solid ${C.line}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
<tr><td style="height:6px;line-height:6px;font-size:0;background:${C.brand};border-radius:20px 20px 0 0">&nbsp;</td></tr>
<tr><td class="pad" style="padding:30px 32px 32px">${input.body}</td></tr>
</table>
</td></tr>
<tr><td class="pad" align="center" style="padding:24px 32px 0;font-family:${FONT};font-size:12px;line-height:19px;color:${C.muted}">
<p style="margin:0 0 8px">${link("Shipping", brand.policies.shipping)} &nbsp;&middot;&nbsp; ${link("Returns &amp; refunds", brand.policies.refund)} &nbsp;&middot;&nbsp; ${link("Privacy", brand.policies.privacy)} &nbsp;&middot;&nbsp; ${link("Terms", brand.policies.terms)}</p>
<p style="margin:0 0 8px">${esc(brand.name)} is run by ${esc(brand.legalName)}, ${esc(brand.addressLine)}.<br>Grievance officer: ${esc(brand.legalName)}, ${esc(brand.supportEmail)}, ${esc(brand.phoneDisplay)}</p>
<p style="margin:0">You're getting this email because you placed an order at ${link(esc(brand.siteUrl.replace(/^https?:\/\//, "")), brand.siteUrl)}.</p>
</td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table>
</body></html>`;
}

// ---------------------------------------------------------------- plain text

function textOrder(o: EmailOrder): string[] {
  return [
    ...o.items.map((i) => `${i.qty} x ${i.product}, ${i.pack} (${i.packCount} sponges): ${rupees(i.lineTotal)}`),
    o.discount > 0 ? `Discount: -${rupees(o.discount)}` : "",
    `Shipping: ${o.shippingFee > 0 ? rupees(o.shippingFee) : "Free"}`,
    o.codFee > 0 ? `Cash on Delivery fee: ${rupees(o.codFee)}` : "",
    `Total: ${rupees(o.total)}${codDue(o) ? " (pay on delivery)" : ""}`,
  ].filter(Boolean);
}

function textFooter(brand: EmailBrand): string[] {
  return [
    "",
    `Need help? Reply to this email or call/WhatsApp ${brand.phoneDisplay}.`,
    "",
    `${brand.name} | ${brand.siteUrl}`,
    `${brand.legalName}, ${brand.addressLine}`,
  ];
}

function joinText(lines: string[]): string {
  return (
    lines
      .filter((l, i, all) => l !== "" || all[i - 1] !== "")
      .join("\n")
      .trim() + "\n"
  );
}

// ---------------------------------------------------------------- emails

/** Order confirmed: prepaid paid, or COD placed. */
export function orderConfirmedEmail(o: EmailOrder, brand: EmailBrand): BuiltEmail {
  const cod = codDue(o);
  const eta = deliveryEstimate(o, brand);
  const subject = cod
    ? `Order ${o.orderNumber} confirmed: pay ${rupees(o.total)} on delivery`
    : `Order ${o.orderNumber} confirmed`;
  const preheader = cod
    ? `Thanks, ${firstName(o.customerName)}! Keep ${rupees(o.total)} ready (cash or UPI). Arriving ${eta}.`
    : `Thanks, ${firstName(o.customerName)}! Payment received. Arriving ${eta}. We'll email tracking once it ships.`;
  const body = [
    hero(
      `Thanks for your order, ${esc(firstName(o.customerName))}!`,
      cod
        ? `Your order is confirmed. We're packing it now and will email you the tracking details as soon as it ships.`
        : `We've received your payment and your order is confirmed. We're packing it now and will email you the tracking details as soon as it ships.`,
    ),
    spacer(24),
    progress(1),
    spacer(24),
    cod
      ? notice(
          `<strong>Cash on Delivery:</strong> please keep <strong>${rupees(o.total)}</strong> ready when the courier arrives. You can pay in cash or by UPI.`,
        )
      : "",
    cod ? spacer(24) : "",
    twoColumns(deliverTo(o), [
      "Estimated delivery",
      `<strong style="color:${C.ink}">${esc(eta)}</strong><br>We dispatch within 24 to 48 hours.`,
    ]),
    spacer(8),
    orderBlock(o),
    spacer(28),
    button("View your order", brand.orderUrl),
    spacer(28),
    helpBlock(brand),
  ].join("");
  const text = joinText([
    `Hi ${firstName(o.customerName)},`,
    "",
    `Thank you for your order ${o.orderNumber}. It's confirmed and we're packing it now.`,
    cod ? `Cash on Delivery: please keep ${rupees(o.total)} ready (cash or UPI).` : "Payment received.",
    `Estimated delivery: ${eta}. We'll email you the tracking details as soon as it ships.`,
    "",
    ...textOrder(o),
    "",
    `Delivering to: ${addressLines(o).join(", ")}`,
    "",
    `View your order: ${brand.orderUrl}`,
    ...textFooter(brand),
  ]);
  return { subject, preheader, html: layout(brand, { preheader, orderNumber: o.orderNumber, body }), text };
}

/** Shipped: courier, tracking number and the tracking button. */
export function orderShippedEmail(o: EmailOrder, brand: EmailBrand, shippedAt = new Date()): BuiltEmail {
  const cod = codDue(o);
  const eta = deliveryEstimate(o, brand, shippedAt);
  const trackHref = o.trackingUrl && /^https:\/\//.test(o.trackingUrl) ? o.trackingUrl : brand.trackUrl;
  const subject = `Your order ${o.orderNumber} is on its way`;
  const preheader =
    [o.courierName, o.awbCode ? `tracking ${o.awbCode}` : null].filter(Boolean).join(", ") +
    `. Expected ${eta}.` +
    (cod ? ` Keep ${rupees(o.total)} ready.` : "");
  const facts: [string, string][] = [];
  if (o.courierName) facts.push(["Courier", esc(o.courierName)]);
  if (o.awbCode)
    facts.push([
      "Tracking number",
      `<span style="font-family:Menlo,Consolas,monospace;letter-spacing:0.3px">${esc(o.awbCode)}</span>`,
    ]);
  facts.push(["Expected delivery", esc(eta)]);
  const body = [
    hero(
      `Your sponges are on the way`,
      `Good news, ${esc(firstName(o.customerName))}! Your order has left our warehouse and is with the courier.`,
    ),
    spacer(24),
    progress(2),
    spacer(24),
    factsBox(facts),
    spacer(24),
    button("Track your parcel", trackHref),
    spacer(24),
    cod
      ? notice(
          `<strong>Cash on Delivery:</strong> please keep <strong>${rupees(o.total)}</strong> ready. You can pay in cash or by UPI.`,
        )
      : notice(
          `<strong>Already paid.</strong> There's nothing to pay at delivery. Please don't pay anyone who asks for cash.`,
          "brand",
        ),
    spacer(24),
    twoColumns(deliverTo(o), [
      "Delivery tips",
      "Keep your phone handy: the courier may call before delivery. If the parcel looks damaged, take photos before opening it.",
    ]),
    spacer(8),
    orderBlock(o),
    spacer(28),
    helpBlock(brand),
  ].join("");
  const text = joinText([
    `Hi ${firstName(o.customerName)},`,
    "",
    `Your order ${o.orderNumber} has shipped.`,
    o.courierName ? `Courier: ${o.courierName}` : "",
    o.awbCode ? `Tracking number: ${o.awbCode}` : "",
    `Expected delivery: ${eta}`,
    `Track it: ${trackHref}`,
    "",
    cod
      ? `Cash on Delivery: please keep ${rupees(o.total)} ready (cash or UPI).`
      : "Already paid: there's nothing to pay at delivery.",
    "",
    ...textOrder(o),
    ...textFooter(brand),
  ]);
  return { subject, preheader, html: layout(brand, { preheader, orderNumber: o.orderNumber, body }), text };
}

/** Delivered: how to use, what to avoid, how to report a problem. */
export function orderDeliveredEmail(o: EmailOrder, brand: EmailBrand): BuiltEmail {
  const subject = `Delivered: your Hello Tidy order ${o.orderNumber}`;
  const preheader = `Wet, squeeze, rub gently. A 30-second guide to getting the most from every sponge.`;
  const steps = brand.howToUse
    .map(
      (s, i) => `<tr>
<td width="36" valign="top" style="padding:0 0 14px"><div style="width:28px;height:28px;border-radius:14px;background:${C.brand};color:#ffffff;font-family:${FONT};font-size:14px;font-weight:800;line-height:28px;text-align:center">${i + 1}</div></td>
<td valign="top" style="padding:3px 0 14px 6px;font-family:${FONT};font-size:14px;line-height:21px;color:${C.body}"><strong style="color:${C.ink}">${esc(s.title)}.</strong> ${esc(s.text)}</td></tr>`,
    )
    .join("");
  const avoid = brand.avoid.map((a) => `&bull;&nbsp; ${esc(a)}`).join("<br>");
  const body = [
    hero(
      `Your order has arrived`,
      `Hi ${esc(firstName(o.customerName))}, your order was delivered. We hope it makes cleaning a little easier.`,
    ),
    spacer(24),
    progress(3),
    spacer(28),
    sectionTitle("Get the best results"),
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${steps}</table>`,
    spacer(4),
    notice(
      `<strong>Please don't use on:</strong><br>${avoid}<br><br>On painted walls, test a small hidden spot first.`,
    ),
    spacer(24),
    notice(
      `<strong>Something not right?</strong> If anything arrived damaged, missing or wrong, reply within <strong>${brand.claimWindowDays} days</strong> with photos and we'll send a free replacement or a full refund.`,
      "brand",
    ),
    spacer(24),
    orderBlock(o),
    spacer(28),
    button("Shop again", brand.siteUrl, "outline"),
    spacer(28),
    helpBlock(brand),
  ].join("");
  const text = joinText([
    `Hi ${firstName(o.customerName)},`,
    "",
    `Your order ${o.orderNumber} has been delivered.`,
    "",
    "Get the best results:",
    ...brand.howToUse.map((s, i) => `${i + 1}. ${s.title}. ${s.text}`),
    "",
    `Please don't use on: ${brand.avoid.join("; ")}. On painted walls, test a small hidden spot first.`,
    "",
    `Something not right? Reply within ${brand.claimWindowDays} days with photos and we'll replace it or refund you in full.`,
    ...textFooter(brand),
  ]);
  return { subject, preheader, html: layout(brand, { preheader, orderNumber: o.orderNumber, body }), text };
}

/** Cancelled, with what happens to any money already paid. */
export function orderCancelledEmail(o: EmailOrder, brand: EmailBrand): BuiltEmail {
  const paid = o.paymentMethod === "prepaid" && (o.paymentStatus === "paid" || o.paymentStatus === "refunded");
  const subject = `Order ${o.orderNumber} has been cancelled`;
  const preheader = paid
    ? `Your refund of ${rupees(o.total)} goes back to your original payment method.`
    : `Nothing was charged. Here are the details.`;
  const body = [
    hero(
      `Your order has been cancelled`,
      `Hi ${esc(firstName(o.customerName))}, order <strong>${esc(o.orderNumber)}</strong> has been cancelled${o.cancelReason ? `: ${esc(o.cancelReason.replace(/\.$/, ""))}.` : "."}`,
    ),
    spacer(24),
    paid
      ? factsBox([
          ["Refund amount", rupees(o.total)],
          ["Refund to", "Your original payment method"],
          ["Timeline", `Processed within 2 working days. Banks take ${esc(brand.refundDays)}.`],
        ])
      : notice(`Nothing was charged for this order, so there's nothing to refund.`, "brand"),
    spacer(24),
    orderBlock(o),
    spacer(28),
    button("Shop again", brand.siteUrl, "outline"),
    spacer(28),
    helpBlock(brand),
  ].join("");
  const text = joinText([
    `Hi ${firstName(o.customerName)},`,
    "",
    `Your order ${o.orderNumber} has been cancelled${o.cancelReason ? `: ${o.cancelReason}` : "."}`,
    paid
      ? `Refund: ${rupees(o.total)} to your original payment method. We process it within 2 working days; banks take ${brand.refundDays}.`
      : "Nothing was charged, so there's nothing to refund.",
    "",
    ...textOrder(o),
    ...textFooter(brand),
  ]);
  return { subject, preheader, html: layout(brand, { preheader, orderNumber: o.orderNumber, body }), text };
}

/** Refund issued. */
export function refundIssuedEmail(o: EmailOrder, brand: EmailBrand): BuiltEmail {
  const amount = o.refundedAmount ?? o.total;
  const subject = `Refund of ${rupees(amount)} issued for order ${o.orderNumber}`;
  const preheader = `It should reach your account in ${brand.refundDays}, depending on your bank.`;
  const to = o.paymentMethod === "cod" ? "Your UPI ID or bank account" : "Your original payment method";
  const body = [
    hero(
      `Your refund is on its way`,
      `Hi ${esc(firstName(o.customerName))}, we've issued a refund for order <strong>${esc(o.orderNumber)}</strong>.`,
    ),
    spacer(24),
    factsBox([
      ["Refund amount", rupees(amount)],
      ["Refunded to", esc(to)],
      ["Expected in", esc(brand.refundDays)],
    ]),
    spacer(20),
    `<p style="margin:0;font-family:${FONT};font-size:14px;line-height:21px;color:${C.body}">If it hasn't shown up after ${esc(brand.refundDays)}, reply to this email and we'll share the bank reference number.</p>`,
    spacer(28),
    helpBlock(brand),
  ].join("");
  const text = joinText([
    `Hi ${firstName(o.customerName)},`,
    "",
    `We've issued a refund of ${rupees(amount)} for order ${o.orderNumber}, to ${to.toLowerCase()}.`,
    `It should reach you in ${brand.refundDays}. If it hasn't by then, reply and we'll share the bank reference number.`,
    ...textFooter(brand),
  ]);
  return { subject, preheader, html: layout(brand, { preheader, orderNumber: o.orderNumber, body }), text };
}

/** Returned to sender (RTO): the courier couldn't deliver. */
export function deliveryFailedEmail(o: EmailOrder, brand: EmailBrand): BuiltEmail {
  const subject = `We couldn't deliver order ${o.orderNumber}`;
  const preheader = `The courier couldn't reach you. Reply or WhatsApp us and we'll arrange it again.`;
  const body = [
    hero(
      `We couldn't deliver your order`,
      `Hi ${esc(firstName(o.customerName))}, the courier wasn't able to deliver order <strong>${esc(o.orderNumber)}</strong>, so it's on its way back to us.`,
    ),
    spacer(24),
    notice(
      `<strong>Still want it?</strong> Reply to this email or WhatsApp us with a good time and the correct address and phone number, and we'll send it again.`,
      "brand",
    ),
    spacer(24),
    twoColumns(deliverTo(o), [
      "What happens next",
      o.paymentMethod === "prepaid"
        ? `If you'd rather not receive it, we'll refund you once it reaches us, as per our refund policy.`
        : `If you no longer want it, no action is needed.`,
    ]),
    spacer(28),
    brand.whatsappUrl ? button("WhatsApp us", brand.whatsappUrl) : "",
    spacer(28),
    helpBlock(brand),
  ].join("");
  const text = joinText([
    `Hi ${firstName(o.customerName)},`,
    "",
    `The courier couldn't deliver order ${o.orderNumber}, so it's on its way back to us.`,
    "Still want it? Reply with a good time and the correct address and phone number, and we'll send it again.",
    "",
    `Delivering to: ${addressLines(o).join(", ")}`,
    ...textFooter(brand),
  ]);
  return { subject, preheader, html: layout(brand, { preheader, orderNumber: o.orderNumber, body }), text };
}
