import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { Eye, Search } from "lucide-react";
import { CleanGetForm } from "@/components/admin/clean-get-form";
import { DeviceIcon } from "@/components/admin/live-visitors";
import {
  adminInput,
  adminSelect,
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
import { cn } from "@/lib/utils";
import { ago, formatDuration, pageName, sourceLabel } from "@/lib/visitors/format";
import { placeLabel } from "@/lib/visitors/location";
import {
  getVisitorListSummary,
  listVisitors,
  VISITOR_CHANNELS,
  VISITOR_DEVICES,
  VISITOR_FILTERS,
  VISITOR_PAGE_SIZES,
  VISITOR_PERIODS,
  VISITOR_PLACES,
  type VisitorListParams,
} from "@/lib/visitors/reports";
import { pruneVisitorData } from "@/lib/visitors/service";

export const metadata: Metadata = { title: "Visitor list" };

/** Internal page: always rendered per request, navigation may block. */
export const instant = false;

const PATH = "/admin/visitors/all";
const n = (value: number) => value.toLocaleString("en-IN");
const pct = (part: number, whole: number) => (whole ? `${Math.round((part / whole) * 100)}%` : "-");
const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

/** "US" → "United States"; Indian state names pass through. */
function placeName(key: string): string {
  if (!/^[A-Z]{2}$/.test(key)) return key;
  try {
    return regionNames.of(key) ?? key;
  } catch {
    return key;
  }
}

/** A search param that changes nothing: empty, or the default value. */
function isNoise(key: string, value: string | undefined): boolean {
  if (value === undefined || value.trim() === "") return true;
  return (
    (key === "filter" && value === "all") ||
    (key === "period" && value === "all") ||
    (key === "per" && value === "50") ||
    (key === "page" && value === "1")
  );
}

/** The list's choices as URL params, defaults left out. */
function currentParams(p: VisitorListParams): Record<string, string | undefined> {
  return {
    filter: p.filter === "all" ? undefined : p.filter,
    period: p.period === "all" ? undefined : p.period,
    src: p.channel,
    device: p.device,
    place: p.place,
    quick: p.hideQuick ? "1" : undefined,
    q: p.q,
    per: p.perPage === 50 ? undefined : String(p.perPage),
  };
}

export default async function VisitorListPage({ searchParams }: PageProps<"/admin/visitors/all">) {
  await requireOwner();
  after(() => pruneVisitorData());
  const sp = await searchParams;
  const { rows, total, pageCount, params } = await listVisitors({
    filter: param(sp.filter),
    period: param(sp.period),
    channel: param(sp.src),
    device: param(sp.device),
    place: param(sp.place),
    hideQuick: param(sp.quick),
    q: param(sp.q),
    page: Number.parseInt(param(sp.page) ?? "1", 10) || 1,
    perPage: Number.parseInt(param(sp.per) ?? "", 10) || undefined,
  });
  const summary = await getVisitorListSummary(params);
  const current = currentParams(params);
  // The filter form sends every field; drop the empty and default ones so the URL stays short.
  if (Object.entries(sp).some(([key, value]) => isNoise(key, param(value)))) {
    redirect(listHref(PATH, current, { page: params.page === 1 ? undefined : params.page }));
  }
  const href = (next: Record<string, string | number | undefined>) => listHref(PATH, current, next);
  const pageHref = (page: number) => href({ page: page === 1 ? undefined : page });
  const narrowed = Boolean(
    params.period !== "all" || params.channel || params.device || params.place || params.hideQuick || params.q,
  );
  const now = new Date();
  const s = summary;

  return (
    <div className="space-y-5">
      <PageHeader
        back={{ href: "/admin/visitors", label: "Traffic" }}
        title="Visitor list"
        description="Most recent first. Someone who declined cookies appears once per visit, without a cookie or IP. Kept for 12 months."
      />

      <Tabs
        label="Visitor filters"
        items={Object.entries(VISITOR_FILTERS).map(([key, label]) => ({
          href: href({ filter: key === "all" ? undefined : key, page: undefined }),
          label,
          active: params.filter === key,
        }))}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Visitors"
          value={n(s.visitors)}
          hint={`${n(s.visits)} visit${s.visits === 1 ? "" : "s"} · ${n(s.returning)} returning`}
        />
        <StatCard
          label="Pages viewed"
          value={n(s.pageviews)}
          hint={s.visitors ? `${(s.pageviews / s.visitors).toFixed(1)} per visitor` : undefined}
        />
        <StatCard
          label="Time on site"
          value={formatDuration(s.visitors ? s.engagedSeconds / s.visitors : 0)}
          hint="Average per visitor, while reading"
        />
        <StatCard
          label="Engaged"
          value={pct(s.engaged, s.visitors)}
          hint={
            <Link href={href({ quick: params.hideQuick ? undefined : "1", page: undefined })} className="underline">
              {n(s.quick)} quick exit{s.quick === 1 ? "" : "s"}
              {params.hideQuick ? " hidden" : ""}
            </Link>
          }
        />
        <StatCard
          label="Added to cart"
          value={n(s.carted)}
          hint={`${pct(s.carted, s.visitors)} of visitors`}
          href={href({ filter: "carted", page: undefined })}
        />
        <StatCard
          label="Reached checkout"
          value={n(s.checkout)}
          hint={`${pct(s.checkout, s.visitors)} of visitors`}
          href={href({ filter: "checkout", page: undefined })}
        />
        <StatCard
          label="Opened payment"
          value={n(s.payment)}
          hint={
            s.payment > s.bought ? `${n(s.payment - s.bought)} didn't pay` : `${pct(s.payment, s.visitors)} of visitors`
          }
          href={href({ filter: "payment", page: undefined })}
        />
        <StatCard
          label="Bought"
          value={n(s.bought)}
          hint={`${pct(s.bought, s.visitors)} conversion`}
          href={href({ filter: "bought", page: undefined })}
        />
      </div>
      {s.visitors > 0 && (
        <p className="text-sm text-muted">
          {pct(s.india, s.visitors)} from India · {n(s.accepted)} accepted cookies. Bought means paid, or a confirmed
          Cash on Delivery order.
        </p>
      )}

      <Card bodyClassName="grid gap-6 md:grid-cols-3">
        <Breakdown
          title="Came from"
          total={s.channels.total}
          rows={s.channels.rows.map((r) => ({
            label: VISITOR_CHANNELS[r.key as keyof typeof VISITOR_CHANNELS] ?? r.key,
            visitors: r.visitors,
            href: href({ src: params.channel === r.key ? undefined : r.key, page: undefined }),
            active: params.channel === r.key,
          }))}
        />
        <Breakdown
          title="Device"
          total={s.devices.total}
          rows={s.devices.rows.map((r) => ({
            label: VISITOR_DEVICES[r.key as keyof typeof VISITOR_DEVICES] ?? r.key,
            visitors: r.visitors,
            href: href({ device: params.device === r.key ? undefined : r.key, page: undefined }),
            active: params.device === r.key,
          }))}
        />
        <Breakdown
          title="Where"
          total={s.places.total}
          rows={s.places.rows.map((r) => {
            const abroad = /^[A-Z]{2}$/.test(r.key) || r.key === "Unknown";
            return {
              label: placeName(r.key),
              visitors: r.visitors,
              href: abroad
                ? href({ place: params.place === "abroad" ? undefined : "abroad", page: undefined })
                : href({ q: params.q === r.key ? undefined : r.key, page: undefined }),
              active: abroad ? params.place === "abroad" : params.q === r.key,
            };
          })}
        />
      </Card>

      <CleanGetForm
        action={PATH}
        defaults={{ period: "all", per: "50" }}
        className="rounded-2xl bg-white p-4 shadow-card sm:p-5"
      >
        {params.filter !== "all" && <input type="hidden" name="filter" value={params.filter} />}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
          <label className="col-span-2 grid gap-1 text-xs font-semibold">
            Search
            <span className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                name="q"
                defaultValue={params.q}
                placeholder="City, state, name, page or visitor id"
                className={cn(adminInput, "pl-9")}
              />
            </span>
          </label>
          <FilterSelect name="period" label="Last seen" value={params.period} options={VISITOR_PERIODS} />
          <FilterSelect name="src" label="Came from" value={params.channel} options={VISITOR_CHANNELS} any="Anywhere" />
          <FilterSelect name="device" label="Device" value={params.device} options={VISITOR_DEVICES} any="Any device" />
          <FilterSelect name="place" label="Where" value={params.place} options={VISITOR_PLACES} any="Anywhere" />
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-3">
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" name="quick" value="1" defaultChecked={params.hideQuick} className="size-4" />
            Hide quick exits <span className="hidden text-muted sm:inline">(1 page, under 5s: often bots)</span>
          </label>
          <label className="inline-flex items-center gap-2 text-sm whitespace-nowrap">
            Per page
            <select name="per" defaultValue={String(params.perPage)} className={cn(adminSelect, "sm:w-24")}>
              {VISITOR_PAGE_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
          <span className="flex gap-2 sm:ml-auto">
            {narrowed && (
              <Link
                href={listHref(PATH, { filter: current.filter }, {})}
                className={buttonClasses("ghost", "sm", "h-11 sm:h-10")}
              >
                Clear
              </Link>
            )}
            <button type="submit" className={buttonClasses("primary", "sm", "h-11 sm:h-10")}>
              Apply
            </button>
          </span>
        </div>
      </CleanGetForm>

      {total > 0 && (
        <Pagination
          page={params.page}
          pageCount={pageCount}
          total={total}
          pageSize={params.perPage}
          noun={["visitor", "visitors"]}
          href={pageHref}
        />
      )}

      <div className="rounded-2xl bg-white shadow-card">
        {rows.length === 0 ? (
          <EmptyState
            icon={Eye}
            title={params.filter === "all" && !narrowed ? "No visitors yet" : "No visitors match"}
            action={
              narrowed ? (
                <Link href={PATH} className={buttonClasses("outline", "sm")}>
                  Show everyone
                </Link>
              ) : undefined
            }
          >
            Visitors appear here as soon as someone opens the store. Your own visits while signed in to the admin
            aren&apos;t counted.
          </EmptyState>
        ) : (
          <ul className="divide-y divide-line">
            {rows.map((v) => (
              <li key={v.id}>
                <Link
                  href={`/admin/visitors/${v.id}`}
                  className={cn(
                    "flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 hover:bg-surface sm:px-5",
                    v.quick && "opacity-70",
                  )}
                >
                  <DeviceIcon type={v.deviceType} className="size-5 shrink-0 text-muted" />
                  <span className="min-w-0 flex-1 basis-56">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="font-bold">{v.customerName ?? `Visitor ${v.id.slice(0, 6)}`}</span>
                      {v.bought && <Badge tone="success">Bought</Badge>}
                      {!v.bought && v.payment && <Badge tone="warn">Opened payment</Badge>}
                      {!v.payment && v.carted && <Badge tone="sun">Added to cart</Badge>}
                      {v.quick && <Badge tone="neutral">Quick exit</Badge>}
                      {v.anonymous ? (
                        <span className="text-xs text-muted">anonymous</span>
                      ) : (
                        v.visitCount > 1 && <Badge tone="brand">{v.visitCount} visits</Badge>
                      )}
                    </span>
                    <span className="block truncate text-xs text-muted">
                      {placeLabel(v)} ·{" "}
                      {[v.deviceModel, v.os, v.browser].filter(Boolean).join(" · ") || "Unknown device"}
                    </span>
                  </span>
                  <span className="min-w-0 text-xs text-muted sm:w-56">
                    Came from <span className="font-semibold text-ink">{sourceLabel(v.source, v.medium)}</span>
                    {v.campaign ? ` (${v.campaign})` : ""}
                    {v.landingPage && (
                      <span className="block truncate">
                        Landed on <span className="text-ink">{pageName(v.landingPage)}</span>
                      </span>
                    )}
                  </span>
                  <span className="text-xs text-muted sm:w-36 sm:text-right">
                    {v.pageviews} page{v.pageviews === 1 ? "" : "s"} · {formatDuration(v.engagedSeconds)}
                    <br />
                    {ago(v.lastSeenAt, now)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      {pageCount > 1 && (
        <Pagination
          page={params.page}
          pageCount={pageCount}
          total={total}
          pageSize={params.perPage}
          noun={["visitor", "visitors"]}
          href={pageHref}
        />
      )}
    </div>
  );
}

function FilterSelect({
  name,
  label,
  value,
  options,
  any,
}: {
  name: string;
  label: string;
  value: string | undefined;
  options: Record<string, string>;
  /** First option meaning "no filter"; leave out when the options already include one. */
  any?: string;
}) {
  return (
    <label className="grid min-w-0 gap-1 text-xs font-semibold">
      {label}
      <select name={name} defaultValue={value ?? ""} className={adminSelect}>
        {any && <option value="">{any}</option>}
        {Object.entries(options).map(([key, text]) => (
          <option key={key} value={key}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Share bars; each row narrows the list to that value (tap again to undo). */
function Breakdown({
  title,
  total,
  rows,
}: {
  title: string;
  total: number;
  rows: { label: string; visitors: number; href: string; active: boolean }[];
}) {
  const max = Math.max(1, ...rows.map((r) => r.visitors));
  return (
    <section>
      <h2 className="mb-2 text-sm font-bold">{title}</h2>
      {rows.length === 0 ? (
        <p className="text-sm text-muted">No visitors.</p>
      ) : (
        <ul className="space-y-1">
          {rows.map((r) => (
            <li key={r.label}>
              <Link
                href={r.href}
                aria-current={r.active ? "true" : undefined}
                className={cn(
                  "block rounded-lg px-2 py-1.5 text-sm hover:bg-surface",
                  r.active && "bg-brand-soft ring-1 ring-brand/30",
                )}
              >
                <span className="flex items-baseline justify-between gap-2">
                  <span className="truncate font-medium">{r.label}</span>
                  <span className="shrink-0 text-muted tabular-nums">
                    <span className="font-semibold text-ink">{n(r.visitors)}</span> · {pct(r.visitors, total)}
                  </span>
                </span>
                <span className="mt-1 block h-1.5 rounded-full bg-line" aria-hidden="true">
                  <span
                    className="block h-full rounded-full bg-brand"
                    style={{ width: `${Math.max(2, (r.visitors / max) * 100)}%` }}
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
