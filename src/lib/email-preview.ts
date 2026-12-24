import "server-only";
import { getCampaign, renderCampaignPreview } from "./mailer/data";
import { CUSTOMER_EMAILS, previewCustomerEmail, type CustomerEmail } from "./notify/email";
import { getOrderById } from "./orders/service";
import { signLink } from "./security/signed-link";

/**
 * Emails shown as pages, exactly as they're sent. Nothing is sent from here.
 * The web admin shows them in a pop-up; the admin app opens a 15-minute signed
 * link (/api/email-preview/...) in the phone's browser.
 */
export type PreviewPath = `order/${string}/${CustomerEmail}` | `campaign/${string}`;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const previewSubject = (path: string) => `email-preview:${path}`;

export function signedPreviewPath(path: PreviewPath, now = Date.now()): { path: string; expiresAt: Date } {
  const { query, expiresAt } = signLink(previewSubject(path), now);
  return { path: `/api/email-preview/${path}?${query}`, expiresAt };
}

/** The email behind a preview path, or null if there's no such order, kind or campaign. */
export async function previewHtml([what, id, kind]: string[]): Promise<string | null> {
  if (!id || !UUID.test(id)) return null;
  if (what === "order" && kind && Object.hasOwn(CUSTOMER_EMAILS, kind)) {
    const order = await getOrderById(id);
    return order ? previewCustomerEmail(order, kind as CustomerEmail).html : null;
  }
  if (what === "campaign" && !kind) {
    const campaign = await getCampaign(id);
    return campaign ? (await renderCampaignPreview(campaign)).html : null;
  }
  return null;
}

/** Sandboxed: no scripts, and links open a new tab. */
export function previewResponse(html: string): Response {
  return new Response(html.replace(/<head([^>]*)>/i, '<head$1><base target="_blank">'), {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": "sandbox allow-popups allow-popups-to-escape-sandbox",
      "Cache-Control": "private, no-store",
      "Referrer-Policy": "no-referrer",
      "X-Robots-Tag": "noindex",
    },
  });
}
