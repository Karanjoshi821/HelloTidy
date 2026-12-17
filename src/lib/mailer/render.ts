import { escapeHtml, mergeHtml, mergeText, type MergeVars } from "./merge";

/*
 * Turns a campaign into the email that's actually sent: merge fields filled
 * in, wrapped in the Hello Tidy layout (logo, white card with the green top
 * stripe, the same look as the order emails), a hidden preview line, the
 * footer with the unsubscribe link, and a plain-text version.
 *
 * Pure: the editor's preview in the browser uses it too. The brand values
 * come from the server (src/lib/mailer/settings.ts), so they're absolute URLs.
 */

export interface MailerBrand {
  name: string;
  siteUrl: string;
  logoUrl: string;
}

export interface MailerFooter {
  name: string;
  address: string;
  /** Where replies go; shown in the footer. */
  contactEmail: string;
}

export interface RenderInput {
  subject: string;
  preheader?: string | null;
  bodyHtml: string;
  vars: MergeVars;
  brand: MailerBrand;
  footer: MailerFooter;
  /** The recipient's own unsubscribe page. */
  unsubscribeUrl: string;
}

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

const C = {
  brand: "#0f7a3c",
  ink: "#10231a",
  body: "#3d4a43",
  muted: "#6b7a72",
  line: "#e3e9e5",
  page: "#f2f5f3",
  card: "#ffffff",
};
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

/** Images never overflow a phone screen. */
export function responsiveImages(html: string): string {
  return html.replace(/<img\b([^>]*)>/gi, (tag, attrs: string) => {
    if (/style\s*=/i.test(attrs)) {
      return tag.replace(/style\s*=\s*"([^"]*)"/i, (_m, s: string) =>
        /max-width/i.test(s) ? `style="${s}"` : `style="max-width:100%;height:auto;${s}"`,
      );
    }
    return `<img${attrs} style="max-width:100%;height:auto;">`;
  });
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", nbsp: " " };

/** A readable plain-text version for mail apps that don't show HTML (and for spam filters). */
export function htmlToText(html: string): string {
  return html
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<a\b[^>]*href\s*=\s*"([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, (_m, href: string, label: string) => {
      const text = label.replace(/<[^>]+>/g, "").trim();
      return !text || text === href ? href : `${text} (${href})`;
    })
    .replace(/<li\b[^>]*>/gi, "\n- ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|h[1-6]|li|tr|table|ul|ol|blockquote)>/gi, "\n\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&(#39|amp|lt|gt|quot|nbsp);/g, (_m, e: string) => ENTITIES[e] ?? "")
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function renderEmail(input: RenderInput): RenderedEmail {
  const subject = mergeText(input.subject, input.vars).replace(/\s+/g, " ").trim();
  const preheader = input.preheader ? mergeText(input.preheader, input.vars).replace(/\s+/g, " ").trim() : "";
  const body = responsiveImages(mergeHtml(input.bodyHtml, input.vars));
  const { brand, footer } = input;
  const unsub = escapeHtml(input.unsubscribeUrl);
  const muted = (label: string, href: string) =>
    `<a href="${escapeHtml(href)}" style="color:${C.muted};text-decoration:underline">${label}</a>`;
  // Spacer characters stop inboxes pulling body text into the preview after the preheader.
  const filler = "&#847;&zwnj;&nbsp;".repeat(60);

  const html = `<!doctype html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${escapeHtml(subject)}</title>
<style>
body{margin:0;padding:0;width:100%!important;-webkit-text-size-adjust:100%}
a{color:${C.brand}}
.ht-body h1,.ht-body h2,.ht-body h3{color:${C.ink};line-height:1.3;margin:1.1em 0 0.5em}
.ht-body h2{font-size:21px}
.ht-body p{margin:0 0 1em}
.ht-body ul,.ht-body ol{margin:0 0 1em;padding-left:1.4em}
.ht-body img{max-width:100%;height:auto;border:0}
@media (max-width:620px){
 .card{border-radius:0!important}
 .pad{padding-left:22px!important;padding-right:22px!important}
}
</style>
</head>
<body style="margin:0;padding:0;background:${C.page}">
${preheader ? `<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:${C.page}">${escapeHtml(preheader)}${filler}</div>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.page}" style="background:${C.page}">
<tr><td align="center" style="padding:24px 0 32px">
<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px">
<tr><td class="pad" style="padding:0 32px 18px">
<a href="${escapeHtml(brand.siteUrl)}" target="_blank" style="text-decoration:none"><img src="${escapeHtml(brand.logoUrl)}" width="132" height="47" alt="${escapeHtml(brand.name)}" style="display:block;width:132px;height:auto;border:0"></a>
</td></tr>
<tr><td class="card" bgcolor="${C.card}" style="background:${C.card};border-radius:20px;border:1px solid ${C.line}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
<tr><td style="height:6px;line-height:6px;font-size:0;background:${C.brand};border-radius:20px 20px 0 0">&nbsp;</td></tr>
<tr><td class="pad ht-body" style="padding:30px 32px 32px;font-family:${FONT};font-size:16px;line-height:24px;color:${C.body}">
${body}
</td></tr>
</table>
</td></tr>
<tr><td class="pad" align="center" style="padding:24px 32px 0;font-family:${FONT};font-size:12px;line-height:19px;color:${C.muted}">
<p style="margin:0 0 8px"><strong style="color:${C.ink}">${escapeHtml(footer.name)}</strong> &middot; ${escapeHtml(footer.address)}<br>${muted(escapeHtml(footer.contactEmail), `mailto:${footer.contactEmail}`)} &middot; ${muted(escapeHtml(brand.siteUrl.replace(/^https?:\/\//, "")), brand.siteUrl)}</p>
<p style="margin:0">You&#39;re getting this because we thought ${escapeHtml(footer.name)} could help your business. Not interested? <a href="${unsub}" style="color:${C.muted};text-decoration:underline">Unsubscribe</a>.</p>
</td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table>
</body></html>`;

  const text = [
    preheader ? `${preheader}\n` : "",
    htmlToText(body),
    "",
    "--",
    `${footer.name} | ${brand.siteUrl}`,
    footer.address,
    `Questions? ${footer.contactEmail}`,
    "",
    `You're getting this because we thought ${footer.name} could help your business. Not interested? Unsubscribe: ${input.unsubscribeUrl}`,
  ]
    .filter((l, i, a) => !(l === "" && a[i - 1] === ""))
    .join("\n")
    .trim();

  return { subject, html, text: `${text}\n` };
}
