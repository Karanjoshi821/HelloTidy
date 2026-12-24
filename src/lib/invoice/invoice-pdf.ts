import "server-only";
import path from "node:path";
import PDFDocument from "pdfkit";
import { formattedAddress, siteConfig } from "@/config/site";
import type { Invoice } from "./invoice";

/**
 * The A4 invoice PDF, adapted from the Skelmet project's invoice layout
 * without its GST tax tables. Noto Sans is embedded because the PDF
 * standard fonts have no rupee sign. The fonts, logo and signature live in
 * assets/invoice; next.config.ts traces them into the invoice routes.
 */

const ASSETS = path.join(process.cwd(), "assets", "invoice");
const FONT = path.join(ASSETS, "NotoSans-Regular.ttf");
const BOLD = path.join(ASSETS, "NotoSans-Bold.ttf");
const LOGO = path.join(ASSETS, "logo.png");
const SIGNATURE = path.join(ASSETS, "signature.png");

const INK = "#111114";
const DIM = "#5b5b66";
const LINE = "#6b6b75";
const STAMP = "#c0262d";

const money = (paise: number) =>
  new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(paise / 100);

/** A deduction prints as "(-) 50.00". */
const signed = (paise: number) => (paise < 0 ? `(-) ${money(-paise)}` : money(paise));

/** 11-Dec-26, in IST. */
export function day(d: Date): string {
  const part = (o: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-GB", { ...o, timeZone: "Asia/Kolkata" }).format(d);
  return `${part({ day: "2-digit" })}-${part({ month: "short" }).slice(0, 3)}-${part({ year: "2-digit" })}`;
}

export function renderInvoicePdf(inv: Invoice): Promise<Buffer> {
  const doc = new PDFDocument({
    size: "A4",
    margin: 24,
    info: { Title: `Invoice ${inv.number}`, Author: siteConfig.name, Subject: `Order ${inv.orderNumber}` },
  });
  doc.registerFont("r", FONT);
  doc.registerFont("b", BOLD);

  const chunks: Buffer[] = [];
  doc.on("data", (c: Buffer) => chunks.push(c));
  const done = new Promise<Buffer>((resolve, reject) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });

  const X0 = 24;
  const X1 = doc.page.width - 24;
  const W = X1 - X0;

  const text = (
    s: string,
    x: number,
    y: number,
    o: { w?: number; size?: number; bold?: boolean; color?: string; align?: "left" | "right" | "center" } = {},
  ) => {
    doc
      .font(o.bold ? "b" : "r")
      .fontSize(o.size ?? 8)
      .fillColor(o.color ?? INK)
      .text(s, x, y, { width: o.w, align: o.align ?? "left", lineGap: 0.5 });
    return doc.y;
  };
  const hline = (y: number, a = X0, b = X1) => doc.moveTo(a, y).lineTo(b, y).stroke();
  const vline = (x: number, a: number, b: number) => doc.moveTo(x, a).lineTo(x, b).stroke();
  doc.lineWidth(0.6).strokeColor(LINE);

  // Title
  text("Invoice", X0, 22, { w: W, size: 12, bold: true, align: "center" });
  text("(ORIGINAL FOR RECIPIENT)", X0, 25, { w: W, size: 7, color: DIM, align: "right" });
  if (inv.stamp) text(inv.stamp, X0, 18, { size: 16, bold: true, color: STAMP });

  const top = 44;

  // Seller (left) and invoice details (right)
  const SPLIT = X0 + 292;
  doc.image(LOGO, X0 + 8, top + 8, { height: 28 });
  const sellerLines = [
    `Sold by: ${siteConfig.legalName}`,
    formattedAddress(),
    `Ph.: ${siteConfig.contact.phoneDisplay}`,
    `E-Mail: ${siteConfig.contact.email}`,
    `Website: ${siteConfig.url.replace(/^https?:\/\//, "")}`,
    inv.gstin ? `GSTIN: ${inv.gstin}` : "Not registered under GST",
  ].filter(Boolean);
  let y = text(siteConfig.name, X0 + 8, top + 42, { size: 10, bold: true });
  for (const line of sellerLines) y = text(line, X0 + 8, y + 0.5, { w: SPLIT - X0 - 16, size: 7.5 });
  const sellerBottom = Math.max(y + 8, top + 150);

  const cells: Array<[string, string]> = [
    ["Invoice No.", inv.number],
    ["Dated", day(inv.date)],
    ["Order No.", inv.orderNumber],
    ["Order Date", day(inv.orderDate)],
    ["Mode/Terms of Payment", inv.paymentTerms],
    ["Payment Reference", inv.paymentReference ?? "-"],
    ["Dispatched through", inv.courier ?? "-"],
    ["Dispatch Doc No. (AWB)", inv.awb ?? "-"],
    ["Destination", inv.destination],
    ["Place of Supply", inv.placeOfSupply],
  ];
  const cellW = (X1 - SPLIT) / 2;
  const cellH = (sellerBottom - top) / 5;
  cells.forEach(([label, value], i) => {
    const cx = SPLIT + (i % 2) * cellW;
    const cy = top + Math.floor(i / 2) * cellH;
    text(label, cx + 5, cy + 4, { w: cellW - 10, size: 6.8, color: DIM });
    text(value, cx + 5, cy + 13, { w: cellW - 10, size: 8.2, bold: true });
  });
  for (let r = 1; r < 5; r++) hline(top + r * cellH, SPLIT, X1);
  vline(SPLIT + cellW, top, sellerBottom);
  vline(SPLIT, top, sellerBottom);

  // Buyer
  const buyerTop = sellerBottom;
  hline(buyerTop);
  text("Buyer (Bill to) & Consignee (Ship to)", X0 + 8, buyerTop + 5, { size: 7, color: DIM });
  y = text(inv.buyer.name.toUpperCase(), X0 + 8, buyerTop + 15, { w: SPLIT - X0 - 16, size: 9, bold: true });
  for (const line of inv.buyer.lines) y = text(line, X0 + 8, y + 0.5, { w: SPLIT - X0 - 16, size: 7.8 });
  let ry = buyerTop + 15;
  for (const [label, value] of [
    ["Phone", inv.buyer.phone],
    ["State Name", inv.placeOfSupply],
  ] as const) {
    text(label, SPLIT + 8, ry, { w: 70, size: 7.5, color: DIM });
    ry = text(`: ${value}`, SPLIT + 78, ry, { w: X1 - SPLIT - 86, size: 7.8 });
  }
  const tableTop = Math.max(y, ry) + 8;
  vline(SPLIT, buyerTop, tableTop);
  hline(tableTop);

  // Goods
  const COLS = [
    { label: "Sl", w: 24, align: "center" as const },
    { label: "Description of Goods", w: 283, align: "left" as const },
    { label: "Quantity", w: 64, align: "right" as const },
    { label: "Rate", w: 72, align: "right" as const },
    { label: "Amount", w: 0, align: "right" as const },
  ];
  COLS[4].w = W - COLS.slice(0, 4).reduce((s, c) => s + c.w, 0);
  const colX: number[] = [];
  COLS.reduce((x, c) => (colX.push(x), x + c.w), X0);
  const cell = (i: number, s: string, yy: number, o: { bold?: boolean; size?: number; color?: string } = {}) =>
    text(s, colX[i] + 4, yy, { w: COLS[i].w - 8, align: COLS[i].align, ...o });

  COLS.forEach((c, i) => cell(i, c.label, tableTop + 5, { size: 7, color: DIM }));
  const headBottom = tableTop + 20;
  hline(headBottom);

  let rowY = headBottom + 6;
  let sl = 0;
  for (const row of inv.rows) {
    const goods = row.qty !== null;
    if (goods) cell(0, String(++sl), rowY);
    let end = cell(1, row.description, rowY, { bold: goods });
    if (row.detail) end = cell(1, row.detail, end + 0.5, { size: 7, color: DIM });
    if (row.qty !== null) cell(2, `${row.qty} ${row.qty === 1 ? "Pack" : "Packs"}`, rowY, { bold: true });
    if (row.rate !== null) cell(3, money(row.rate), rowY);
    cell(4, signed(row.amount), rowY, { bold: goods });
    rowY = Math.max(end, rowY + 11) + 7;
  }

  const bodyBottom = Math.max(rowY + 8, headBottom + 170);
  const totalBottom = bodyBottom + 20;
  COLS.slice(1).forEach((_, i) => vline(colX[i + 1], tableTop, totalBottom));
  hline(bodyBottom);
  cell(1, "Total", bodyBottom + 6, { bold: true });
  cell(2, `${inv.totalQty} ${inv.totalQty === 1 ? "Pack" : "Packs"}`, bodyBottom + 6, { bold: true });
  cell(4, `₹ ${money(inv.total)}`, bodyBottom + 5, { bold: true, size: 9.5 });
  hline(totalBottom);

  // Amount in words
  text("Amount Chargeable (in words)", X0 + 6, totalBottom + 5, { size: 7, color: DIM });
  text("E. & O.E", X0, totalBottom + 5, { w: W - 6, size: 7, color: DIM, align: "right" });
  const wordsBottom = text(inv.amountInWords, X0 + 6, totalBottom + 15, { w: W - 12, size: 9, bold: true }) + 6;
  hline(wordsBottom);

  // Declaration and signatory
  const footTop = wordsBottom + 10;
  const SIGN = X0 + W * 0.56;
  const declaration = inv.gstin
    ? "We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct. Prices include GST."
    : "We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct. The seller is not registered under GST, so no GST is charged.";
  text("Declaration", X0 + 6, footTop, { size: 7.5, bold: true });
  const declBottom = text(declaration, X0 + 6, footTop + 11, { w: SIGN - X0 - 16, size: 7.2 });
  const signBottom = Math.max(declBottom + 8, footTop + 70);
  doc.rect(SIGN, footTop - 4, X1 - SIGN, signBottom - footTop + 4).stroke();
  text(`for ${siteConfig.name}`, SIGN + 6, footTop + 1, { w: X1 - SIGN - 12, size: 8, bold: true, align: "right" });
  // The brand signature sits between the two lines, against the right edge.
  const signW = 122;
  doc.image(SIGNATURE, X1 - 8 - signW, footTop + 15, { width: signW });
  text("Authorised Signatory", SIGN + 6, signBottom - 14, { w: X1 - SIGN - 12, size: 7.5, align: "right" });

  doc.rect(X0, top, W, signBottom - top).stroke();

  // Footer
  text("Thank you for shopping with Hello Tidy!", X0, signBottom + 10, { w: W, size: 9, bold: true, align: "center" });
  text(
    `Questions or a damaged item? WhatsApp ${siteConfig.contact.phoneDisplay} or email ${siteConfig.contact.email} within ${siteConfig.shipping.claimWindowDays} days of delivery.`,
    X0,
    signBottom + 24,
    { w: W, size: 7.5, color: DIM, align: "center" },
  );
  text("This is a computer generated invoice.", X0, signBottom + 36, {
    w: W,
    size: 7,
    color: DIM,
    align: "center",
  });

  doc.end();
  return done;
}
