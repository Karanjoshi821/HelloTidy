import type { Metadata } from "next";
import { Search, ShieldBan } from "lucide-react";
import { addSuppressionsAction, removeSuppressionAction } from "@/app/admin/mailer-actions";
import { ActionForm } from "@/components/admin/action-form";
import { MailerTabs } from "@/components/admin/mailer/mailer-tabs";
import {
  adminInput,
  adminTextarea,
  Card,
  EmptyState,
  listHref,
  PageHeader,
  Pagination,
  param,
  Tabs,
} from "@/components/admin/ui";
import { buttonClasses } from "@/components/ui/button";
import { Badge } from "@/components/ui/layout";
import { requireOwner } from "@/lib/auth/dal";
import { getSuppressionPage, MAILER_PAGE_SIZE, SUPPRESSION_REASONS } from "@/lib/mailer/data";
import { cn, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Do-not-email" };

/** Internal page: always rendered per request, navigation may block. */
export const instant = false;

const TONE = { unsubscribed: "neutral", bounced: "warn", complained: "danger", manual: "neutral" } as const;

export default async function DoNotEmailPage({ searchParams }: PageProps<"/admin/mailer/do-not-email">) {
  await requireOwner();
  const sp = await searchParams;
  const current = { q: param(sp.q)?.trim() || undefined, reason: param(sp.reason) || undefined };
  const page = Math.max(1, Number.parseInt(param(sp.page) ?? "1", 10) || 1);
  const { rows, total, pageCount, byReason } = await getSuppressionPage({ ...current, page });
  const path = "/admin/mailer/do-not-email";
  const all = Object.values(byReason).reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-4">
      <PageHeader
        title="Mailer"
        description="People who unsubscribed, bounced or marked an email as spam, and addresses you added. They're never emailed."
      />
      <MailerTabs active="do-not-email" />

      <div className="grid gap-4 lg:grid-cols-[1fr_20rem] lg:items-start">
        <div className="min-w-0 space-y-3">
          <Tabs
            label="Reason"
            items={[
              { href: listHref(path, { q: current.q }, {}), label: "All", active: !current.reason, count: all },
              ...(Object.keys(SUPPRESSION_REASONS) as (keyof typeof SUPPRESSION_REASONS)[]).map((key) => ({
                href: listHref(path, { q: current.q }, { reason: key }),
                label: SUPPRESSION_REASONS[key],
                active: current.reason === key,
                count: byReason[key] ?? 0,
              })),
            ]}
          />
          <form className="flex gap-2" action={path} role="search">
            {current.reason && <input type="hidden" name="reason" value={current.reason} />}
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
              <input
                name="q"
                type="search"
                defaultValue={current.q}
                placeholder="Search an address"
                className={cn(adminInput, "pl-10")}
                aria-label="Search the do-not-email list"
              />
            </div>
            <button type="submit" className={buttonClasses("secondary", "sm", "h-11 sm:h-10")}>
              Go
            </button>
          </form>
          <Card bodyClassName="p-0 sm:p-0">
            {rows.length === 0 ? (
              <EmptyState icon={ShieldBan} title={current.q || current.reason ? "Nobody matches" : "The list is empty"}>
                Unsubscribes, bounces and spam reports are added here by themselves.
              </EmptyState>
            ) : (
              <ul className="divide-y divide-line">
                {rows.map((r) => (
                  <li key={r.email} className="flex flex-wrap items-start gap-x-4 gap-y-1 px-4 py-3 sm:px-5">
                    <span className="min-w-0 flex-1 basis-56">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold break-all">{r.email}</span>
                        <Badge tone={TONE[r.reason] ?? "neutral"}>{SUPPRESSION_REASONS[r.reason] ?? r.reason}</Badge>
                      </span>
                      <span className="block text-xs text-muted">
                        {formatDateTime(r.createdAt)}
                        {r.campaignName ? ` · ${r.campaignName}` : ""}
                        {r.note ? ` · ${r.note}` : ""}
                        {r.createdBy ? ` · by ${r.createdBy}` : ""}
                      </span>
                    </span>
                    <ActionForm
                      action={removeSuppressionAction}
                      confirm={`Allow marketing email to ${r.email} again? Only do this if they asked for it.`}
                    >
                      <input type="hidden" name="email" value={r.email} />
                      <button type="submit" className={buttonClasses("ghost", "sm")}>
                        Remove
                      </button>
                    </ActionForm>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <Pagination
            page={page}
            pageCount={pageCount}
            total={total}
            pageSize={MAILER_PAGE_SIZE}
            noun={["address", "addresses"]}
            href={(p) => listHref(path, current, { page: p })}
          />
        </div>

        <Card title="Add addresses" description="For people who asked by phone or reply. They won't be emailed.">
          <ActionForm action={addSuppressionsAction} resetOnSuccess className="grid gap-3">
            <label className="grid content-start gap-1 text-sm font-semibold">
              Email addresses
              <textarea
                name="emails"
                rows={5}
                required
                placeholder={"one@example.com\ntwo@example.com"}
                className={adminTextarea}
              />
            </label>
            <label className="grid content-start gap-1 text-sm font-semibold">
              Note (optional)
              <input name="note" maxLength={300} placeholder="Asked on the phone" className={adminInput} />
            </label>
            <button type="submit" className={buttonClasses("primary", "sm")}>
              Add to the list
            </button>
          </ActionForm>
        </Card>
      </div>
    </div>
  );
}
