import "server-only";
import { z } from "zod";
import {
  addSuppressionsAction,
  cancelCampaignAction,
  removeSuppressionAction,
  setMailerPausedAction,
  unscheduleCampaignAction,
} from "@/app/admin/mailer-actions";
import { absoluteUrl } from "@/config/site";
import { signedPreviewPath } from "../../email-preview";
import {
  getCampaign,
  getCampaignList,
  getCampaignSends,
  getContactsPage,
  getSendingPage,
  getSuppressionPage,
  SEND_FILTERS,
  SUPPRESSION_REASONS,
  type SendFilter,
} from "../../mailer/data";
import { runAction } from "../actions";
import { notFound } from "../http";
import type { Route } from "../router";

/*
 * The Mailer on the phone (owner only): see how campaigns are doing, stop one,
 * pause everything, look up contacts and the do-not-email list. Writing emails,
 * importing contacts and the sending settings stay on the web.
 */

const page = (q: URLSearchParams) =>
  z.coerce
    .number()
    .int()
    .min(1)
    .max(10_000)
    .catch(1)
    .parse(q.get("page") ?? 1);
const str = (q: URLSearchParams, key: string) => q.get(key)?.trim().slice(0, 100) || undefined;

type Campaign = Awaited<ReturnType<typeof getCampaignList>>["campaigns"][number];

/** A campaign without its email: that's opened as a page, through a signed link. */
function summary(c: Campaign) {
  return {
    id: c.id,
    name: c.name,
    subject: c.subject,
    status: c.status,
    total: c.total,
    sent: c.sent,
    delivered: c.delivered,
    opened: c.opened,
    clicked: c.clicked,
    failed: c.failed,
    skipped: c.skipped,
    bounced: c.bounced,
    complained: c.complained,
    scheduledAt: c.scheduledAt,
    startedAt: c.startedAt,
    completedAt: c.completedAt,
    updatedAt: c.updatedAt,
  };
}

async function campaignOr404(id: string) {
  const campaign = z.uuid().safeParse(id).success ? await getCampaign(id) : null;
  if (!campaign) throw notFound("Campaign");
  return campaign;
}

export const mailerRoutes: Route[] = [
  {
    method: "GET",
    path: "mailer",
    access: "owner",
    handler: async () => {
      const [list, sending] = await Promise.all([getCampaignList(), getSendingPage()]);
      const { settings } = sending;
      return {
        campaigns: list.campaigns.map(summary),
        contacts: list.contacts,
        suppressed: list.suppressed,
        // Picked by hand: the page data also holds the webhook URL, which is a secret.
        sending: {
          ready: list.env.canSend,
          paused: settings.paused,
          capToday: sending.capToday,
          sentToday: sending.sentToday,
          hourStart: settings.sendHourStart,
          hourEnd: settings.sendHourEnd,
          lastRunAt: settings.lastRunAt,
          lastRunError: settings.lastRunError,
          workerStale: sending.workerStale,
          schedule: sending.schedule.slice(0, 7),
        },
      };
    },
  },
  {
    method: "POST",
    path: "mailer/pause",
    access: "owner",
    handler: ({ body }) => runAction(setMailerPausedAction, { paused: body.paused === true ? "true" : "false" }),
  },
  {
    method: "GET",
    path: "mailer/campaigns/:id",
    access: "owner",
    handler: async ({ params }) => {
      const campaign = await campaignOr404(params.id);
      const { waiting } = await getCampaignSends(campaign.id, { filter: "waiting", page: 1 });
      return {
        campaign: { ...summary(campaign), preheader: campaign.preheader, audience: campaign.audience },
        waiting,
        sendFilters: SEND_FILTERS,
      };
    },
  },
  {
    // Who got it, one row per person.
    method: "GET",
    path: "mailer/campaigns/:id/sends",
    access: "owner",
    handler: async ({ params, query }) => {
      const campaign = await campaignOr404(params.id);
      const filter = str(query, "filter");
      const p = page(query);
      const { rows, total, pageCount } = await getCampaignSends(campaign.id, {
        filter: filter && Object.hasOwn(SEND_FILTERS, filter) ? (filter as SendFilter) : "all",
        q: str(query, "q"),
        page: p,
      });
      return {
        rows: rows.map((r) => ({
          id: r.id,
          email: r.email,
          name: r.name,
          status: r.status,
          attempts: r.attempts,
          error: r.error,
          sentAt: r.sentAt,
          deliveredAt: r.deliveredAt,
          openedAt: r.openedAt,
          clickedAt: r.clickedAt,
          scannedAt: r.scannedAt,
          bouncedAt: r.bouncedAt,
          complainedAt: r.complainedAt,
        })),
        total,
        pageCount,
        page: p,
      };
    },
  },
  {
    // A 15-minute link to the campaign's email, opened in the phone's browser.
    method: "POST",
    path: "mailer/campaigns/:id/email-link",
    access: "owner",
    handler: async ({ params }) => {
      const campaign = await campaignOr404(params.id);
      const { path, expiresAt } = signedPreviewPath(`campaign/${campaign.id}`);
      return { url: absoluteUrl(path), expiresAt };
    },
  },
  {
    method: "POST",
    path: "mailer/campaigns/:id/stop",
    access: "owner",
    handler: ({ params }) => cancelCampaignAction(params.id),
  },
  {
    method: "POST",
    path: "mailer/campaigns/:id/unschedule",
    access: "owner",
    handler: ({ params }) => unscheduleCampaignAction(params.id),
  },
  {
    method: "GET",
    path: "mailer/contacts",
    access: "owner",
    handler: async ({ query }) => {
      const p = page(query);
      const list = await getContactsPage({ q: str(query, "q"), tag: str(query, "tag"), page: p });
      return { ...list, reasons: SUPPRESSION_REASONS, page: p };
    },
  },
  {
    method: "GET",
    path: "mailer/do-not-email",
    access: "owner",
    handler: async ({ query }) => {
      const p = page(query);
      const list = await getSuppressionPage({ q: str(query, "q"), reason: str(query, "reason"), page: p });
      return { ...list, reasons: SUPPRESSION_REASONS, page: p };
    },
  },
  {
    method: "POST",
    path: "mailer/do-not-email",
    access: "owner",
    handler: ({ body }) => runAction(addSuppressionsAction, { emails: body.emails, note: body.note ?? "" }),
  },
  {
    // POST, not DELETE with the address in the URL: addresses stay out of server logs.
    method: "POST",
    path: "mailer/do-not-email/remove",
    access: "owner",
    handler: ({ body }) => runAction(removeSuppressionAction, { email: body.email }),
  },
];
