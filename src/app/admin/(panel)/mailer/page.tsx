import type { Metadata } from "next";
import Link from "next/link";
import { Mail, Plus } from "lucide-react";
import { MailerTabs } from "@/components/admin/mailer/mailer-tabs";
import { CampaignStatusBadge } from "@/components/admin/mailer/status";
import { Card, EmptyState, Notice, PageHeader } from "@/components/admin/ui";
import { buttonClasses } from "@/components/ui/button";
import { requireOwner } from "@/lib/auth/dal";
import { getCampaignList } from "@/lib/mailer/data";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Mailer" };

/** Internal page: always rendered per request, navigation may block. */
export const instant = false;

export default async function MailerPage() {
  await requireOwner();
  const { campaigns, contacts, suppressed, settings, env } = await getCampaignList();

  return (
    <div className="space-y-4">
      <PageHeader
        title="Mailer"
        description={`Marketing email to businesses you add yourself. ${contacts.toLocaleString("en-IN")} contacts, ${suppressed.toLocaleString("en-IN")} on do-not-email.`}
        actions={
          <Link href="/admin/mailer/campaigns/new" className={buttonClasses("primary", "sm")}>
            <Plus className="size-4" /> New campaign
          </Link>
        }
      />
      <MailerTabs active="campaigns" />
      {!env.canSend && (
        <Notice tone="warn">
          Sending isn&apos;t set up yet.{" "}
          <Link href="/admin/mailer/sending" className="font-semibold underline">
            See Sending
          </Link>{" "}
          for what to add.
        </Notice>
      )}
      {settings.paused && (
        <Notice tone="warn">
          All marketing email is paused.{" "}
          <Link href="/admin/mailer/sending" className="font-semibold underline">
            Resume it on Sending
          </Link>
          .
        </Notice>
      )}
      <Card bodyClassName="p-0 sm:p-0">
        {campaigns.length === 0 ? (
          <EmptyState
            icon={Mail}
            title="No campaigns yet"
            action={
              <Link href="/admin/mailer/campaigns/new" className={buttonClasses("primary", "sm")}>
                New campaign
              </Link>
            }
          >
            Add contacts first, then write an email and choose who gets it.
          </EmptyState>
        ) : (
          <ul className="divide-y divide-line">
            {campaigns.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/admin/mailer/campaigns/${c.id}`}
                  className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 hover:bg-surface sm:px-5"
                >
                  <span className="min-w-0 flex-1 basis-56">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="font-bold">{c.name}</span>
                      <CampaignStatusBadge status={c.status} />
                    </span>
                    <span className="block truncate text-sm text-muted">{c.subject || "(no subject)"}</span>
                    <span className="block text-xs text-muted">
                      {c.status === "scheduled" && c.scheduledAt
                        ? `Starts ${formatDateTime(c.scheduledAt)}`
                        : c.startedAt
                          ? `Started ${formatDateTime(c.startedAt)}`
                          : `Edited ${formatDateTime(c.updatedAt)}`}
                    </span>
                  </span>
                  {c.total > 0 && (
                    <span className="text-sm">
                      <span className="font-bold tabular-nums">
                        {c.sent.toLocaleString("en-IN")} / {c.total.toLocaleString("en-IN")} sent
                      </span>
                      <span className="block text-xs text-muted">
                        {c.opened} opened · {c.clicked} clicked
                        {c.failed + c.bounced ? ` · ${c.failed + c.bounced} failed or bounced` : ""}
                      </span>
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
