import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Search } from "lucide-react";
import { CampaignActions, LiveRefresh } from "@/components/admin/mailer/campaign-actions";
import { CampaignEditor } from "@/components/admin/mailer/campaign-editor";
import { CampaignStatusBadge, Progress, SEND_STATUS } from "@/components/admin/mailer/status";
import {
  adminInput,
  Card,
  EmptyState,
  listHref,
  PageHeader,
  Pagination,
  param,
  StatCard,
  Tabs,
} from "@/components/admin/ui";
import { buttonClasses } from "@/components/ui/button";
import { Badge } from "@/components/ui/layout";
import { requireOwner } from "@/lib/auth/dal";
import {
  getCampaign,
  getCampaignSends,
  getEditorData,
  MAILER_PAGE_SIZE,
  SEND_FILTERS,
  type SendFilter,
} from "@/lib/mailer/data";
import { SAMPLE_VARS, mergeText } from "@/lib/mailer/merge";
import { renderEmail } from "@/lib/mailer/render";
import { getMailerSettings, mailerBrand, mailerFooter } from "@/lib/mailer/settings";
import { cn, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Campaign" };

/** Internal page: always rendered per request, navigation may block. */
export const instant = false;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function CampaignPage({ params, searchParams }: PageProps<"/admin/mailer/campaigns/[id]">) {
  const user = await requireOwner();
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const c = await getCampaign(id);
  if (!c) notFound();
  const back = { href: "/admin/mailer", label: "Campaigns" };

  // Drafts open in the editor.
  if (c.status === "draft") {
    const data = await getEditorData();
    return (
      <div>
        <PageHeader title={c.name} back={back} badges={<CampaignStatusBadge status={c.status} />} />
        <CampaignEditor
          key={c.id}
          draft={{
            id: c.id,
            name: c.name,
            subject: c.subject,
            preheader: c.preheader,
            bodyHtml: c.bodyHtml,
            audience: c.audience,
          }}
          ctx={{ ...data, canSend: data.env.canSend }}
          me={user.email}
        />
      </div>
    );
  }

  const sp = await searchParams;
  const f = param(sp.f);
  const filter: SendFilter = f && f in SEND_FILTERS ? (f as SendFilter) : "all";
  const q = param(sp.q)?.trim().slice(0, 100) || undefined;
  const page = Math.max(1, Number.parseInt(param(sp.page) ?? "1", 10) || 1);
  const current = { f: filter === "all" ? undefined : filter, q };
  const path = `/admin/mailer/campaigns/${c.id}`;

  const [sends, settings] = await Promise.all([getCampaignSends(c.id, { filter, q, page }), getMailerSettings()]);
  const preview = renderEmail({
    subject: c.subject,
    preheader: c.preheader,
    bodyHtml: c.bodyHtml,
    vars: SAMPLE_VARS,
    brand: mailerBrand(),
    footer: mailerFooter(settings),
    unsubscribeUrl: "#unsubscribe",
  });
  const done = c.sent + c.failed + c.skipped;
  const pct = (n: number) => (c.sent ? `${Math.round((n / c.sent) * 100)}% of sent` : undefined);
  const audience = c.audience.tags.length ? `Tags: ${c.audience.tags.join(", ")}` : "All contacts";

  return (
    <div className="space-y-4">
      {c.status === "sending" && <LiveRefresh />}
      <PageHeader
        title={c.name}
        back={back}
        badges={<CampaignStatusBadge status={c.status} />}
        description={`${audience}${c.audience.excludeTags.length ? `, leaving out ${c.audience.excludeTags.join(", ")}` : ""}`}
        actions={<CampaignActions id={c.id} status={c.status} sent={c.sent} />}
      />

      <Card>
        {c.status === "scheduled" && c.scheduledAt ? (
          <p className="text-sm">
            Starts <strong>{formatDateTime(c.scheduledAt)}</strong>. Who gets it is worked out then. To change the
            email, unschedule it first.
          </p>
        ) : (
          <div className="space-y-2">
            <Progress done={done} total={c.total} />
            <p className="text-xs text-muted">
              {done.toLocaleString("en-IN")} of {c.total.toLocaleString("en-IN")} handled
              {sends.waiting
                ? ` · ${sends.waiting.toLocaleString("en-IN")} still waiting (sent a few at a time within today's limit)`
                : ""}
              {c.startedAt ? ` · started ${formatDateTime(c.startedAt)}` : ""}
              {c.completedAt ? ` · finished ${formatDateTime(c.completedAt)}` : ""}
              {settings.paused && c.status === "sending" ? " · paused on Sending" : ""}
            </p>
          </div>
        )}
      </Card>

      {c.status !== "scheduled" && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard
            label="Sent"
            value={c.sent.toLocaleString("en-IN")}
            hint={`of ${c.total.toLocaleString("en-IN")}`}
          />
          <StatCard label="Delivered" value={c.delivered.toLocaleString("en-IN")} hint={pct(c.delivered)} />
          <StatCard label="Opened" value={c.opened.toLocaleString("en-IN")} hint={pct(c.opened) ?? "Approximate"} />
          <StatCard label="Clicked" value={c.clicked.toLocaleString("en-IN")} hint={pct(c.clicked)} />
          <StatCard label="Failed" value={c.failed.toLocaleString("en-IN")} />
          <StatCard label="Skipped" value={c.skipped.toLocaleString("en-IN")} hint="Do-not-email or stopped" />
          <StatCard label="Bounced" value={c.bounced.toLocaleString("en-IN")} />
          <StatCard label="Marked as spam" value={c.complained.toLocaleString("en-IN")} />
        </div>
      )}

      {c.status !== "scheduled" && (
        <Card title="Who got it" bodyClassName="space-y-3">
          <Tabs
            label="Filter the log"
            items={(Object.keys(SEND_FILTERS) as SendFilter[]).map((key) => ({
              href: listHref(path, { q }, { f: key === "all" ? undefined : key }),
              label: SEND_FILTERS[key],
              active: filter === key,
            }))}
          />
          <form className="flex gap-2" action={path} role="search">
            {current.f && <input type="hidden" name="f" value={current.f} />}
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
              <input
                name="q"
                type="search"
                defaultValue={q}
                placeholder="Search an address"
                className={cn(adminInput, "pl-10")}
                aria-label="Search an address"
              />
            </div>
            <button type="submit" className={buttonClasses("secondary", "sm", "h-11 sm:h-10")}>
              Go
            </button>
          </form>
          {sends.rows.length === 0 ? (
            <EmptyState icon={Search} title="Nobody here" />
          ) : (
            <ul className="-mx-4 divide-y divide-line border-t border-line sm:-mx-5">
              {sends.rows.map((s) => {
                const st = SEND_STATUS[s.status];
                const extra = [
                  s.deliveredAt && "delivered",
                  s.openedAt && "opened",
                  s.clickedAt && "clicked",
                  s.scannedAt && "company link checker clicked (not counted)",
                  s.bouncedAt && "bounced",
                  s.complainedAt && "marked as spam",
                ].filter(Boolean);
                return (
                  <li key={s.id} className="flex flex-wrap items-start gap-x-4 gap-y-1 px-4 py-3 sm:px-5">
                    <span className="min-w-0 flex-1 basis-56">
                      <span className="block font-semibold break-all">{s.email}</span>
                      {s.name && <span className="block text-xs text-muted">{s.name}</span>}
                    </span>
                    <span className="w-full space-y-1 text-xs sm:w-72">
                      <span className="flex flex-wrap items-center gap-2">
                        <Badge tone={s.bouncedAt || s.complainedAt ? "danger" : st.tone}>{st.label}</Badge>
                        <span className="text-muted">
                          {s.sentAt
                            ? formatDateTime(s.sentAt)
                            : s.status === "pending" && s.attempts > 0
                              ? `Retry ${s.attempts + 1} of 3`
                              : ""}
                        </span>
                      </span>
                      {(extra.length > 0 || s.error) && (
                        <span className="block break-words text-muted">
                          {extra.length > 0 && <span className="text-ink">{extra.join(", ")}</span>}
                          {extra.length > 0 && s.error ? " · " : ""}
                          {s.error}
                        </span>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
          <Pagination
            page={page}
            pageCount={sends.pageCount}
            total={sends.total}
            pageSize={MAILER_PAGE_SIZE}
            noun={["person", "people"]}
            href={(p) => listHref(path, current, { page: p })}
          />
        </Card>
      )}

      <Card
        title="The email"
        description={`Subject: ${preview.subject}${c.preheader ? ` · ${mergeText(c.preheader, SAMPLE_VARS)}` : ""}`}
      >
        <iframe
          title="The email as sent"
          sandbox=""
          srcDoc={preview.html}
          className="h-[36rem] w-full rounded-xl border border-line bg-white"
        />
        <p className="mt-2 text-xs text-muted">Shown with sample values. Each person saw their own name and fields.</p>
      </Card>
    </div>
  );
}
