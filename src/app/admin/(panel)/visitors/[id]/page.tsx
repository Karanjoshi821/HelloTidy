import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DeviceIcon } from "@/components/admin/live-visitors";
import { StatusBadge } from "@/components/admin/status";
import { Card, DefinitionList, PageHeader } from "@/components/admin/ui";
import { Badge } from "@/components/ui/layout";
import { requireOwner } from "@/lib/auth/dal";
import { istYmd } from "@/lib/dates";
import { formatPaise } from "@/lib/money";
import { cn, formatDateTime } from "@/lib/utils";
import { describeEvent, formatDuration, pageName, sourceLabel } from "@/lib/visitors/format";
import { placeLabel } from "@/lib/visitors/location";
import { getVisitorDetail } from "@/lib/visitors/reports";
import { StickyColumn } from "@/components/admin/sticky-column";

export const metadata: Metadata = { title: "Visitor" };

/** Internal page: always rendered per request, navigation may block. */
export const instant = false;

const DOT = { view: "bg-line", action: "bg-brand", sale: "bg-success" };
const istTime = (at: Date) =>
  at.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });

export default async function VisitorPage({ params }: PageProps<"/admin/visitors/[id]">) {
  await requireOwner();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const detail = await getVisitorDetail(id);
  if (!detail) notFound();
  const { visitor: v, customerName, customerPhone, sessions, events, orders } = detail;
  const eventsBySession = new Map<string, typeof events>();
  for (const ev of events) {
    const list = eventsBySession.get(ev.sessionId) ?? [];
    list.push(ev);
    eventsBySession.set(ev.sessionId, list);
  }

  const bought = orders.some((o) => o.confirmedAt);

  return (
    <div className="space-y-6">
      <PageHeader
        back={{ href: "/admin/visitors/all", label: "Visitor list" }}
        title={customerName ?? `Visitor ${v.id.slice(0, 6)}`}
        badges={
          <>
            {bought && <Badge tone="success">Bought</Badge>}
            {!bought && orders.length > 0 && <Badge tone="warn">Opened payment</Badge>}
            {v.anonymous ? <Badge tone="neutral">Anonymous</Badge> : <Badge tone="brand">Accepted cookies</Badge>}
          </>
        }
        description={
          v.anonymous
            ? "Declined (or didn't answer) the cookie banner: this is one visit, with no cookie or IP address."
            : `Accepted cookies ${v.consentAt ? formatDateTime(v.consentAt) : ""}. Visits from this browser are linked.`
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem] lg:items-start">
        <StickyColumn className="space-y-6">
          {sessions.length === 0 && (
            <Card>
              <p className="text-sm text-muted">No visits kept (older visits are deleted after 12 months).</p>
            </Card>
          )}
          {sessions.map((session, i) => {
            const list = eventsBySession.get(session.id) ?? [];
            const visitOrders = orders.filter((o) => o.visitId === session.id);
            const timeline = [
              ...list.map((ev) => ({
                key: ev.id,
                at: ev.createdAt,
                text: describeEvent(ev.type, ev.data, ev.path),
                kind: ev.type === "view" ? ("view" as const) : ("action" as const),
                seconds: ev.type === "view" ? ev.seconds : 0,
              })),
              ...visitOrders.flatMap((o) =>
                o.step
                  ? [{ key: `order-${o.id}`, at: o.step.at, text: o.step.label, kind: "sale" as const, seconds: 0 }]
                  : [],
              ),
            ].sort((a, b) => a.at.getTime() - b.at.getTime());
            return (
              <Card
                key={session.id}
                title={`Visit ${sessions.length - i}: ${formatDateTime(session.startedAt)}`}
                description={`${sourceLabel(session.source, session.medium)}${session.campaign ? ` (${session.campaign})` : ""} · ${session.pageviews} page${session.pageviews === 1 ? "" : "s"} · ${formatDuration(session.engagedSeconds)} · ${placeLabel(session)}`}
              >
                {session.referrer && <p className="mb-3 text-xs break-all text-muted">Referrer: {session.referrer}</p>}
                <ol className="relative space-y-2 border-l-2 border-line pl-4 text-sm">
                  {timeline.map((step) => (
                    <li key={step.key} className="relative">
                      <span
                        className={cn("absolute top-1.5 -left-[1.4rem] size-2.5 rounded-full", DOT[step.kind])}
                        aria-hidden="true"
                      />
                      <span className={step.kind === "view" ? "" : "font-semibold"}>{step.text}</span>
                      <span className="ml-2 text-xs whitespace-nowrap text-muted">
                        {/* A payment can arrive on a later day, from a reminder link. */}
                        {istYmd(step.at) === istYmd(session.startedAt) ? istTime(step.at) : formatDateTime(step.at)}
                        {step.seconds > 0 ? ` · ${formatDuration(step.seconds)}` : ""}
                      </span>
                    </li>
                  ))}
                  {timeline.length === 0 && <li className="text-muted">No pages recorded.</li>}
                </ol>
                {visitOrders.map((o) => (
                  <p key={o.id} className="mt-3 text-sm">
                    {o.confirmedAt ? "Order" : "Opened payment for order"}{" "}
                    <Link href={`/admin/orders/${o.id}`} className="font-mono font-semibold text-brand underline">
                      {o.orderNumber}
                    </Link>{" "}
                    {o.confirmedAt ? "placed in this visit." : "but didn't pay."}
                  </p>
                ))}
              </Card>
            );
          })}
        </StickyColumn>

        <StickyColumn className="space-y-6">
          <Card title="Visitor">
            <DefinitionList
              items={[
                { label: "First seen", value: formatDateTime(v.firstSeenAt) },
                { label: "Last seen", value: formatDateTime(v.lastSeenAt) },
                { label: "Visits", value: v.visitCount },
                { label: "Pages", value: v.pageviews },
                { label: "Time on site", value: formatDuration(v.engagedSeconds) },
                { label: "First came from", value: sourceLabel(v.source, v.medium) },
                ...(v.campaign ? [{ label: "Campaign", value: v.campaign }] : []),
                { label: "Landing page", value: pageName(v.landingPage) },
              ]}
            />
          </Card>
          <Card title="Device and place">
            <p className="mb-3 flex items-center gap-2 text-sm font-semibold capitalize">
              <DeviceIcon type={v.deviceType} className="size-4 text-muted" /> {v.deviceType ?? "Unknown"}
            </p>
            <DefinitionList
              items={[
                ...(v.deviceModel ? [{ label: "Model", value: v.deviceModel }] : []),
                { label: "System", value: v.os ?? "-" },
                { label: "Browser", value: v.browser ?? "-" },
                ...(v.screen ? [{ label: "Screen", value: v.screen }] : []),
                ...(v.language ? [{ label: "Language", value: v.language }] : []),
                { label: "Place", value: placeLabel(v) },
                ...(v.postalCode ? [{ label: "PIN area", value: v.postalCode }] : []),
                ...(v.ip ? [{ label: "IP", value: <span className="font-mono text-xs">{v.ip}</span> }] : []),
              ]}
            />
            <p className="mt-3 text-xs text-muted">
              Place is estimated from the network (Vercel), so it may be a nearby city.
            </p>
          </Card>
          {(customerName || orders.length > 0) && (
            <Card title="Orders">
              {customerName && v.customerId && (
                <p className="mb-2 text-sm">
                  <Link href={`/admin/customers/${v.customerId}`} className="font-semibold text-brand underline">
                    {customerName}
                  </Link>
                  {customerPhone ? <span className="text-muted"> · +91 {customerPhone}</span> : null}
                </p>
              )}
              <ul className="space-y-2 text-sm">
                {orders.map((o) => (
                  <li key={o.id} className="flex flex-wrap items-center justify-between gap-2">
                    <Link href={`/admin/orders/${o.id}`} className="font-mono font-semibold text-brand underline">
                      {o.orderNumber}
                    </Link>
                    <span className="flex items-center gap-2">
                      {formatPaise(o.total)} <StatusBadge status={o.status} />
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </StickyColumn>
      </div>
    </div>
  );
}
