import "server-only";
import {
  and,
  asc,
  count,
  desc,
  eq,
  gt,
  gte,
  ilike,
  inArray,
  isNull,
  lt,
  lte,
  or,
  sql,
  type AnyColumn,
  type SQL,
} from "drizzle-orm";
import { addDays, istYmd, startOfIndianDay } from "../dates";
import { getDb } from "../db";
import { customers, mailerSends, orders, visitorEvents, visitorSessions, visitors } from "../db/schema";
import { orderStep } from "./format";

/**
 * Admin → Visitors: traffic overview, live visitors, the visitor list and
 * one visitor's timeline, from our own tracker (service.ts). Days are IST.
 * Without cookie consent each visit is its own visitor, so "returning" only
 * counts people who accepted cookies.
 */

export type Range = { from: Date; to: Date; days: number };

const s = visitorSessions;
const e = visitorEvents;

/**
 * An order row is created the moment Razorpay opens, so a row alone only means
 * "opened payment". `confirmed_at` is set when the order is real: paid online,
 * or placed as Cash on Delivery. It stays set if the order is cancelled or
 * refunded later, because the visitor did buy.
 */
const openedPayment = sql<boolean>`exists (select 1 from ${orders} where ${orders.visitId} = ${s.id})`;
const ordered = sql<boolean>`exists (select 1 from ${orders} where ${orders.visitId} = ${s.id} and ${orders.confirmedAt} is not null)`;
const sessionEvent = (condition: SQL) =>
  sql<boolean>`exists (select 1 from ${e} where ${e.sessionId} = ${s.id} and ${condition})`;
const sawProduct = sessionEvent(sql`${e.type} = 'view' and ${e.path} like '/products/%'`);
const addedToCart = sessionEvent(sql`${e.type} = 'add_to_cart'`);
const startedCheckout = sessionEvent(
  sql`(${e.type} = 'begin_checkout' or (${e.type} = 'view' and ${e.path} like '/checkout%'))`,
);
/** One page, under 10 seconds, no checkout: GA4's idea of a visit that didn't engage. */
const bounced = sql<boolean>`(${s.pageviews} <= 1 and ${s.engagedSeconds} < 10 and not ${openedPayment})`;
/**
 * Likely a bot: one page, not a single second of reading time, no action
 * (PIN check, pack pick, cart...) and no order. Mostly company email filters
 * and link scanners: they run a real browser, so the user agent check in
 * service.ts lets them through, but they open the page and close it at once.
 * A real person who leaves within a second is hidden too; that visit tells us
 * nothing anyway. A cookie choice doesn't count as an action: some scanners
 * click the banner's first button.
 *
 * Also a bot: a visit from an email link that starts right after a company
 * link checker clicked one of our mailer emails (`mailer_sends.scanned_at`,
 * a click within minutes of sending). Those checkers stay several seconds and
 * may even pick a pack, so the first test misses them. Seen: the visit starts
 * 8 to 33 seconds after the click.
 */
const quickBot = sql<boolean>`(${s.pageviews} <= 1 and ${s.engagedSeconds} = 0 and not ${openedPayment} and not ${sessionEvent(sql`${e.type} not in ('view', 'consent')`)})`;
const mailerScanner = sql<boolean>`(lower(${s.medium}) = 'email' and not ${openedPayment} and exists (select 1 from ${mailerSends} where ${mailerSends.scannedAt} between ${s.startedAt} - interval '2 minutes' and ${s.startedAt} + interval '30 seconds'))`;
const likelyBot = sql<boolean>`(${quickBot} or ${mailerScanner})`;
const pagePath = (column: AnyColumn) => sql<string>`coalesce(split_part(${column}, '?', 1), '/')`;
const num = (expr: SQL) => sql<number>`${expr}`.mapWith(Number);

export type TrafficOptions = {
  /** Count likely bots too (hidden by default). */
  includeBots?: boolean;
};

function inRange(range: Range, opts: TrafficOptions = {}) {
  const dates = and(gte(s.startedAt, range.from), lt(s.startedAt, range.to))!;
  return opts.includeBots ? dates : and(dates, sql`not ${likelyBot}`)!;
}

async function totals(range: Range, opts: TrafficOptions = {}) {
  const db = await getDb();
  const [row] = await db
    .select({
      visits: count(),
      visitors: num(sql`count(distinct ${s.visitorId})`),
      pageviews: num(sql`coalesce(sum(${s.pageviews}), 0)`),
      engaged: num(sql`coalesce(avg(${s.engagedSeconds}), 0)`),
      bounced: num(sql`count(*) filter (where ${bounced})`),
      payment: num(sql`count(*) filter (where ${openedPayment})`),
      ordered: num(sql`count(*) filter (where ${ordered})`),
      returning: num(sql`count(*) filter (where not ${s.firstVisit})`),
    })
    .from(s)
    .where(inRange(range, opts));
  const visits = Number(row?.visits ?? 0);
  return {
    visits,
    visitors: row?.visitors ?? 0,
    pageviews: row?.pageviews ?? 0,
    avgEngagedSeconds: Math.round(row?.engaged ?? 0),
    bounceRate: visits ? Math.round(((row?.bounced ?? 0) / visits) * 100) : null,
    /** Visits that opened payment, paid or not. */
    payment: row?.payment ?? 0,
    /** Visits with a paid (or Cash on Delivery) order. */
    ordered: row?.ordered ?? 0,
    conversionRate: visits ? Math.round(((row?.ordered ?? 0) / visits) * 1000) / 10 : null,
    returning: row?.returning ?? 0,
  };
}

export async function getTrafficOverview(range: Range, opts: TrafficOptions = {}) {
  const db = await getDb();
  const previous: Range = { from: addDays(range.from, -range.days), to: range.from, days: range.days };
  const where = inRange(range, opts);
  const istDay = sql<string>`to_char(${s.startedAt} + interval '330 minutes', 'YYYY-MM-DD')`;
  const eventDates = and(gte(e.createdAt, range.from), lt(e.createdAt, range.to))!;
  const eventsInRange = opts.includeBots
    ? eventDates
    : and(eventDates, sql`not exists (select 1 from ${s} where ${s.id} = ${e.sessionId} and ${likelyBot})`)!;

  const [
    current,
    prior,
    seriesRows,
    [funnel],
    topPages,
    landing,
    exits,
    sources,
    campaigns,
    devices,
    browsers,
    systems,
    states,
    cities,
    actions,
    packs,
    [pins],
    [consent],
    [bots],
  ] = await Promise.all([
    totals(range, opts),
    totals(previous, opts),
    db.select({ day: istDay, visits: count() }).from(s).where(where).groupBy(istDay),
    db
      .select({
        visits: count(),
        product: num(sql`count(*) filter (where ${sawProduct})`),
        cart: num(sql`count(*) filter (where ${addedToCart})`),
        checkout: num(sql`count(*) filter (where ${startedCheckout})`),
        payment: num(sql`count(*) filter (where ${openedPayment})`),
        ordered: num(sql`count(*) filter (where ${ordered})`),
      })
      .from(s)
      .where(where),
    db
      .select({
        path: pagePath(e.path),
        views: count(),
        visits: num(sql`count(distinct ${e.sessionId})`),
        avgSeconds: num(sql`coalesce(avg(${e.seconds}), 0)`),
      })
      .from(e)
      .where(and(eq(e.type, "view"), eventsInRange))
      .groupBy(pagePath(e.path))
      .orderBy(desc(count()))
      .limit(15),
    db
      .select({
        path: pagePath(s.landingPage),
        visits: count(),
        bounced: num(sql`count(*) filter (where ${bounced})`),
        ordered: num(sql`count(*) filter (where ${ordered})`),
      })
      .from(s)
      .where(where)
      .groupBy(pagePath(s.landingPage))
      .orderBy(desc(count()))
      .limit(10),
    db
      .select({ path: pagePath(s.exitPage), visits: count() })
      .from(s)
      .where(where)
      .groupBy(pagePath(s.exitPage))
      .orderBy(desc(count()))
      .limit(10),
    db
      .select({
        source: sql<string>`coalesce(${s.source}, 'direct')`,
        medium: sql<string>`coalesce(${s.medium}, '')`,
        visits: count(),
        ordered: num(sql`count(*) filter (where ${ordered})`),
      })
      .from(s)
      .where(where)
      .groupBy(sql`coalesce(${s.source}, 'direct')`, sql`coalesce(${s.medium}, '')`)
      .orderBy(desc(count()))
      .limit(15),
    db
      .select({
        source: sql<string>`coalesce(${s.source}, 'direct')`,
        campaign: sql<string>`${s.campaign}`,
        visits: count(),
        ordered: num(sql`count(*) filter (where ${ordered})`),
      })
      .from(s)
      .where(and(where, sql`${s.campaign} is not null`))
      .groupBy(sql`coalesce(${s.source}, 'direct')`, s.campaign)
      .orderBy(desc(count()))
      .limit(15),
    db
      .select({ label: sql<string>`coalesce(${s.deviceType}, 'unknown')`, visits: count() })
      .from(s)
      .where(where)
      .groupBy(sql`coalesce(${s.deviceType}, 'unknown')`)
      .orderBy(desc(count())),
    db
      .select({
        label: sql<string>`coalesce(regexp_replace(${s.browser}, '\\s+\\d+$', ''), 'Unknown')`,
        visits: count(),
      })
      .from(s)
      .where(where)
      .groupBy(sql`coalesce(regexp_replace(${s.browser}, '\\s+\\d+$', ''), 'Unknown')`)
      .orderBy(desc(count()))
      .limit(8),
    db
      .select({
        label: sql<string>`coalesce(regexp_replace(${s.os}, '\\s+[0-9./]+$', ''), 'Unknown')`,
        visits: count(),
      })
      .from(s)
      .where(where)
      .groupBy(sql`coalesce(regexp_replace(${s.os}, '\\s+[0-9./]+$', ''), 'Unknown')`)
      .orderBy(desc(count()))
      .limit(8),
    db
      .select({
        label: sql<string>`coalesce(${s.region}, ${s.country}, 'Unknown')`,
        visits: count(),
        ordered: num(sql`count(*) filter (where ${ordered})`),
      })
      .from(s)
      .where(where)
      .groupBy(sql`coalesce(${s.region}, ${s.country}, 'Unknown')`)
      .orderBy(desc(count()))
      .limit(12),
    db
      .select({ city: sql<string>`${s.city}`, region: sql<string | null>`max(${s.region})`, visits: count() })
      .from(s)
      .where(and(where, sql`${s.city} is not null`))
      .groupBy(s.city)
      .orderBy(desc(count()))
      .limit(12),
    db
      .select({ type: e.type, times: count(), visits: num(sql`count(distinct ${e.sessionId})`) })
      .from(e)
      .where(and(eventsInRange, sql`${e.type} not in ('view', 'consent')`))
      .groupBy(e.type)
      .orderBy(desc(count())),
    db
      .select({
        pack: sql<string>`${e.data}->>'pack'`,
        picked: num(sql`count(*) filter (where ${e.type} = 'pack_select')`),
        carted: num(sql`count(*) filter (where ${e.type} = 'add_to_cart')`),
      })
      .from(e)
      .where(and(eventsInRange, inArray(e.type, ["pack_select", "add_to_cart"])))
      .groupBy(sql`${e.data}->>'pack'`)
      .orderBy(desc(count())),
    db
      .select({
        checks: count(),
        serviceable: num(sql`count(*) filter (where ${e.data}->>'serviceable' = 'true')`),
        notServiceable: num(sql`count(*) filter (where ${e.data}->>'serviceable' = 'false')`),
        noCod: num(sql`count(*) filter (where ${e.data}->>'cod' = 'false')`),
      })
      .from(e)
      .where(and(eventsInRange, eq(e.type, "pin_check"))),
    db
      .select({ visits: count(), accepted: num(sql`count(*) filter (where ${visitors.anonymous} = false)`) })
      .from(s)
      .innerJoin(visitors, eq(visitors.id, s.visitorId))
      .where(where),
    db
      .select({ bots: count() })
      .from(s)
      .where(and(inRange(range, { includeBots: true }), likelyBot)),
  ]);

  const byDay = new Map(seriesRows.map((r) => [r.day, Number(r.visits)]));
  const series: { label: string; value: number }[] = [];
  for (let d = range.from; d < range.to; d = addDays(d, 1)) {
    const key = istYmd(d);
    series.push({ label: key, value: byDay.get(key) ?? 0 });
  }

  return {
    current,
    previous: prior,
    series,
    funnel: {
      visits: Number(funnel?.visits ?? 0),
      product: funnel?.product ?? 0,
      cart: funnel?.cart ?? 0,
      checkout: funnel?.checkout ?? 0,
      payment: funnel?.payment ?? 0,
      ordered: funnel?.ordered ?? 0,
    },
    topPages,
    landing,
    exits,
    sources,
    campaigns,
    devices,
    browsers,
    systems,
    states,
    cities,
    actions,
    packs,
    pins: {
      checks: Number(pins?.checks ?? 0),
      serviceable: pins?.serviceable ?? 0,
      notServiceable: pins?.notServiceable ?? 0,
      noCod: pins?.noCod ?? 0,
    },
    consent: { visits: Number(consent?.visits ?? 0), accepted: consent?.accepted ?? 0 },
    /** Likely bots in this period, whether or not they're counted above. */
    bots: Number(bots?.bots ?? 0),
    includeBots: Boolean(opts.includeBots),
  };
}

export type TrafficOverview = Awaited<ReturnType<typeof getTrafficOverview>>;

/** Visits active in the last five minutes. */
export async function getLiveVisitors(now = new Date()) {
  const db = await getDb();
  const since = new Date(now.getTime() - 5 * 60 * 1000);
  const rows = await db
    .select({
      id: s.id,
      visitorId: s.visitorId,
      currentPage: s.currentPage,
      source: s.source,
      city: s.city,
      region: s.region,
      country: s.country,
      deviceType: s.deviceType,
      startedAt: s.startedAt,
      lastSeenAt: s.lastSeenAt,
      pageviews: s.pageviews,
    })
    .from(s)
    .where(gt(s.lastSeenAt, since))
    .orderBy(desc(s.lastSeenAt))
    .limit(50);
  return rows.map((r) => ({
    ...r,
    startedAt: r.startedAt.toISOString(),
    lastSeenAt: r.lastSeenAt.toISOString(),
  }));
}

export type LiveVisitor = Awaited<ReturnType<typeof getLiveVisitors>>[number];

export const VISITOR_FILTERS = {
  all: "All",
  returning: "Returning",
  carted: "Added to cart",
  checkout: "Reached checkout",
  payment: "Opened payment",
  bought: "Bought",
  accepted: "Accepted cookies",
} as const;
export type VisitorFilter = keyof typeof VISITOR_FILTERS;

/** Seen within (by last activity, IST days). */
export const VISITOR_PERIODS = { all: "All time", today: "Today", "7d": "Last 7 days", "30d": "Last 30 days" } as const;
export type VisitorPeriod = keyof typeof VISITOR_PERIODS;

/** How they first arrived, grouped. */
export const VISITOR_CHANNELS = {
  direct: "Direct",
  ai: "AI assistants",
  search: "Search",
  ads: "Ads",
  social: "Social",
  referral: "Other sites",
} as const;
export type VisitorChannel = keyof typeof VISITOR_CHANNELS;

export const VISITOR_DEVICES = { mobile: "Phone", desktop: "Computer", tablet: "Tablet" } as const;
export type VisitorDevice = keyof typeof VISITOR_DEVICES;

export const VISITOR_PLACES = { india: "India", abroad: "Outside India" } as const;
export type VisitorPlace = keyof typeof VISITOR_PLACES;

export const VISITOR_PAGE_SIZES = [25, 50, 100] as const;
const DEFAULT_PAGE_SIZE = 50;

/** A constant (no user input), inlined so the same expression can be grouped by. */
const AI_SOURCE = sql.raw(
  String.raw`'(^|\.)(chatgpt\.com|openai\.com|perplexity\.ai|gemini\.google\.com|bard\.google\.com|claude\.ai|copilot\.microsoft\.com|meta\.ai|grok\.com|x\.ai|deepseek\.com)$|^(chatgpt|openai|perplexity|gemini|bard|claude|copilot|grok|deepseek)$'`,
);
const visitorChannel = sql<string>`case
  when ${visitors.medium} = 'ai' or coalesce(${visitors.source}, '') ~* ${AI_SOURCE} then 'ai'
  when coalesce(${visitors.source}, '') in ('', 'direct') then 'direct'
  when ${visitors.medium} = 'organic' then 'search'
  when ${visitors.medium} in ('cpc', 'ppc', 'paid', 'paid_social') then 'ads'
  when ${visitors.medium} = 'social' then 'social'
  else 'referral' end`;
const visitorPlace = sql<string>`case
  when ${visitors.country} = 'IN' then coalesce(${visitors.region}, 'India')
  else coalesce(${visitors.country}, 'Unknown') end`;

const visitorHas = (type: string) =>
  sql<boolean>`exists (select 1 from ${e} where ${e.visitorId} = ${visitors.id} and ${e.type} = ${type})`;
const visitorOrders = sql`(${orders.visitorId} = ${visitors.id} or ${orders.visitId} in (select ${s.id} from ${s} where ${s.visitorId} = ${visitors.id}))`;
/** Same rule as a visit's: any order row is "opened payment", a confirmed one is "bought". */
const visitorPayment = sql<boolean>`exists (select 1 from ${orders} where ${visitorOrders})`;
const visitorBought = sql<boolean>`exists (select 1 from ${orders} where ${visitorOrders} and ${orders.confirmedAt} is not null)`;
/** One page, under 5 seconds, no checkout: often a bot or a mis-tap. */
const quickExit = sql<boolean>`(${visitors.pageviews} <= 1 and ${visitors.engagedSeconds} < 5 and not ${visitorPayment})`;
const engagedVisitor = sql<boolean>`(${visitors.pageviews} > 1 or ${visitors.engagedSeconds} >= 10)`;

export type VisitorListOptions = {
  filter?: string;
  period?: string;
  channel?: string;
  device?: string;
  place?: string;
  /** "1" hides quick exits. */
  hideQuick?: string;
  q?: string;
  page?: number;
  perPage?: number;
};

const pick = <T extends string>(value: string | undefined, allowed: Record<T, string>): T | undefined =>
  value && Object.hasOwn(allowed, value) ? (value as T) : undefined;

/** The list's choices, cleaned: unknown values fall back to "everything". */
export function visitorListParams(opts: VisitorListOptions) {
  const perPage = VISITOR_PAGE_SIZES.find((n) => n === opts.perPage) ?? DEFAULT_PAGE_SIZE;
  return {
    filter: pick<VisitorFilter>(opts.filter, VISITOR_FILTERS) ?? "all",
    period: pick<VisitorPeriod>(opts.period, VISITOR_PERIODS) ?? "all",
    channel: pick<VisitorChannel>(opts.channel, VISITOR_CHANNELS),
    device: pick<VisitorDevice>(opts.device, VISITOR_DEVICES),
    place: pick<VisitorPlace>(opts.place, VISITOR_PLACES),
    hideQuick: opts.hideQuick === "1",
    q:
      opts.q
        ?.trim()
        .replace(/^visitor\s+/i, "")
        .slice(0, 60) || undefined,
    page: Math.max(1, Math.floor(opts.page ?? 1)),
    perPage,
  };
}
export type VisitorListParams = ReturnType<typeof visitorListParams>;

const periodStart: Record<VisitorPeriod, () => Date | null> = {
  all: () => null,
  today: () => startOfIndianDay(0),
  "7d": () => startOfIndianDay(6),
  "30d": () => startOfIndianDay(29),
};

type Dimension = "filter" | "period" | "channel" | "device" | "place" | "quick" | "q";

/** WHERE parts for the list, by dimension, so a breakdown can leave its own one out. */
function visitorConditions(p: VisitorListParams): Record<Dimension, SQL | undefined> {
  const status: Record<VisitorFilter, SQL | undefined> = {
    all: undefined,
    returning: gt(visitors.visitCount, 1),
    carted: visitorHas("add_to_cart"),
    checkout: or(visitorHas("begin_checkout"), visitorPayment),
    payment: visitorPayment,
    bought: visitorBought,
    accepted: eq(visitors.anonymous, false),
  };
  const since = periodStart[p.period]();
  const like = p.q ? `%${p.q.replace(/[\\%_]/g, (c) => `\\${c}`)}%` : undefined;
  return {
    filter: status[p.filter],
    period: since ? gte(visitors.lastSeenAt, since) : undefined,
    channel: p.channel ? sql`${visitorChannel} = ${p.channel}` : undefined,
    device:
      p.device === "desktop"
        ? or(eq(visitors.deviceType, "desktop"), isNull(visitors.deviceType))
        : p.device
          ? eq(visitors.deviceType, p.device)
          : undefined,
    place:
      p.place === "india"
        ? eq(visitors.country, "IN")
        : p.place === "abroad"
          ? sql`coalesce(${visitors.country}, '') <> 'IN'`
          : undefined,
    quick: p.hideQuick ? sql`not ${quickExit}` : undefined,
    q: like
      ? or(
          // "Visitor 4b5461": the id's first characters.
          /^[0-9a-f]{4,}$/i.test(p.q ?? "") ? ilike(sql`${visitors.id}::text`, `${p.q}%`) : undefined,
          ilike(visitors.city, like),
          ilike(visitors.region, like),
          ilike(customers.name, like),
          ilike(visitors.landingPage, like),
        )
      : undefined,
  };
}

function whereWithout(conditions: Record<Dimension, SQL | undefined>, skip?: Dimension) {
  const parts = (Object.keys(conditions) as Dimension[]).filter((k) => k !== skip).map((k) => conditions[k]);
  return and(...parts.filter((x): x is SQL => x !== undefined));
}

export async function listVisitors(opts: VisitorListOptions) {
  const db = await getDb();
  const params = visitorListParams(opts);
  const where = whereWithout(visitorConditions(params));
  const { page, perPage } = params;

  const [rows, [{ total }]] = await Promise.all([
    db
      .select({
        id: visitors.id,
        anonymous: visitors.anonymous,
        firstSeenAt: visitors.firstSeenAt,
        lastSeenAt: visitors.lastSeenAt,
        visitCount: visitors.visitCount,
        pageviews: visitors.pageviews,
        engagedSeconds: visitors.engagedSeconds,
        source: visitors.source,
        medium: visitors.medium,
        campaign: visitors.campaign,
        landingPage: visitors.landingPage,
        deviceType: visitors.deviceType,
        os: visitors.os,
        browser: visitors.browser,
        deviceModel: visitors.deviceModel,
        city: visitors.city,
        region: visitors.region,
        country: visitors.country,
        customerName: customers.name,
        bought: visitorBought.mapWith(Boolean),
        /** Opened payment, whether or not they paid. */
        payment: visitorPayment.mapWith(Boolean),
        carted: visitorHas("add_to_cart").mapWith(Boolean),
        quick: quickExit.mapWith(Boolean),
      })
      .from(visitors)
      .leftJoin(customers, eq(customers.id, visitors.customerId))
      .where(where)
      .orderBy(desc(visitors.lastSeenAt))
      .limit(perPage)
      .offset((page - 1) * perPage),
    db
      .select({ total: count() })
      .from(visitors)
      .leftJoin(customers, eq(customers.id, visitors.customerId))
      .where(where),
  ]);
  const totalCount = Number(total);
  return {
    rows,
    total: totalCount,
    pageCount: Math.max(1, Math.ceil(totalCount / perPage)),
    params,
  };
}

/** Totals and breakdowns for the visitors the list's choices match. */
export async function getVisitorListSummary(params: VisitorListParams) {
  const db = await getDb();
  const conditions = visitorConditions(params);
  const where = whereWithout(conditions);
  const breakdown = (label: SQL<string>, skip: Dimension, limit = 8) =>
    db
      .select({ key: label, visitors: count(), all: num(sql`sum(count(*)) over ()`) })
      .from(visitors)
      .leftJoin(customers, eq(customers.id, visitors.customerId))
      .where(whereWithout(conditions, skip))
      .groupBy(label)
      .orderBy(desc(count()))
      .limit(limit);

  const [[totals], [quick], channels, devices, places] = await Promise.all([
    db
      .select({
        visitors: count(),
        visits: num(sql`coalesce(sum(${visitors.visitCount}), 0)`),
        pageviews: num(sql`coalesce(sum(${visitors.pageviews}), 0)`),
        engagedSeconds: num(sql`coalesce(sum(${visitors.engagedSeconds}), 0)`),
        engaged: num(sql`count(*) filter (where ${engagedVisitor})`),
        returning: num(sql`count(*) filter (where ${visitors.visitCount} > 1)`),
        accepted: num(sql`count(*) filter (where ${visitors.anonymous} = false)`),
        india: num(sql`count(*) filter (where ${visitors.country} = 'IN')`),
        carted: num(sql`count(*) filter (where ${visitorHas("add_to_cart")})`),
        checkout: num(sql`count(*) filter (where ${visitorHas("begin_checkout")} or ${visitorPayment})`),
        payment: num(sql`count(*) filter (where ${visitorPayment})`),
        bought: num(sql`count(*) filter (where ${visitorBought})`),
      })
      .from(visitors)
      .leftJoin(customers, eq(customers.id, visitors.customerId))
      .where(where),
    // Counted with quick exits shown, so hiding them doesn't make the number vanish.
    db
      .select({ quick: count() })
      .from(visitors)
      .leftJoin(customers, eq(customers.id, visitors.customerId))
      .where(and(whereWithout(conditions, "quick"), quickExit)),
    breakdown(visitorChannel, "channel"),
    breakdown(sql<string>`coalesce(${visitors.deviceType}, 'desktop')`, "device"),
    breakdown(visitorPlace, "place", 6),
  ]);

  /** `total` is everyone in that breakdown, beyond the rows shown. */
  const tidy = (rows: { key: string; visitors: number; all: number }[]) => ({
    total: rows[0]?.all ?? 0,
    rows: rows.map((r) => ({ key: r.key, visitors: Number(r.visitors) })),
  });
  return {
    visitors: Number(totals?.visitors ?? 0),
    visits: totals?.visits ?? 0,
    pageviews: totals?.pageviews ?? 0,
    engagedSeconds: totals?.engagedSeconds ?? 0,
    engaged: totals?.engaged ?? 0,
    quick: Number(quick?.quick ?? 0),
    returning: totals?.returning ?? 0,
    accepted: totals?.accepted ?? 0,
    india: totals?.india ?? 0,
    carted: totals?.carted ?? 0,
    checkout: totals?.checkout ?? 0,
    payment: totals?.payment ?? 0,
    bought: totals?.bought ?? 0,
    channels: tidy(channels),
    devices: tidy(devices),
    places: tidy(places),
  };
}

export type VisitorListSummary = Awaited<ReturnType<typeof getVisitorListSummary>>;

export async function getVisitorDetail(id: string) {
  const db = await getDb();
  const [visitor] = await db
    .select({ visitor: visitors, customerName: customers.name, customerPhone: customers.phone })
    .from(visitors)
    .leftJoin(customers, eq(customers.id, visitors.customerId))
    .where(eq(visitors.id, id))
    .limit(1);
  if (!visitor) return null;

  const sessions = await db.select().from(s).where(eq(s.visitorId, id)).orderBy(desc(s.startedAt)).limit(30);
  const sessionIds = sessions.map((x) => x.id);
  const [events, linkedOrders] = await Promise.all([
    sessionIds.length
      ? db
          .select({
            id: e.id,
            sessionId: e.sessionId,
            type: e.type,
            path: e.path,
            seconds: e.seconds,
            data: e.data,
            createdAt: e.createdAt,
          })
          .from(e)
          .where(inArray(e.sessionId, sessionIds))
          .orderBy(asc(e.createdAt))
          .limit(1000)
      : Promise.resolve([]),
    db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        total: orders.total,
        status: orders.status,
        paymentMethod: orders.paymentMethod,
        paymentStatus: orders.paymentStatus,
        createdAt: orders.createdAt,
        /** When it was paid, or confirmed as Cash on Delivery. Null: opened payment only. */
        confirmedAt: orders.confirmedAt,
        paidAt: orders.paidAt,
        visitId: orders.visitId,
      })
      .from(orders)
      .where(
        sessionIds.length
          ? or(eq(orders.visitorId, id), inArray(orders.visitId, sessionIds))
          : eq(orders.visitorId, id),
      )
      .orderBy(desc(orders.createdAt)),
  ]);

  return { ...visitor, sessions, events, orders: linkedOrders.map((o) => ({ ...o, step: orderStep(o) })) };
}

export type VisitorDetail = NonNullable<Awaited<ReturnType<typeof getVisitorDetail>>>;

/** "How they found us" on an order: its visit, and (with cookie consent) the visits before it. */
export async function getOrderVisit(order: { visitId: string | null; visitorId: string | null; createdAt: Date }) {
  if (!order.visitId && !order.visitorId) return null;
  const db = await getDb();
  const [visit] = order.visitId ? await db.select().from(s).where(eq(s.id, order.visitId)).limit(1) : [];
  const visitorId = order.visitorId ?? visit?.visitorId;
  if (!visitorId) return null;
  const [visitor] = await db.select().from(visitors).where(eq(visitors.id, visitorId)).limit(1);
  if (!visitor) return null;

  const [before] = await db
    .select({
      visits: count(),
      pageviews: num(sql`coalesce(sum(${s.pageviews}), 0)`),
      engaged: num(sql`coalesce(sum(${s.engagedSeconds}), 0)`),
    })
    .from(s)
    .where(and(eq(s.visitorId, visitorId), lte(s.startedAt, order.createdAt)));

  const steps = visit
    ? await db
        .select({ type: e.type, path: e.path, seconds: e.seconds, data: e.data, createdAt: e.createdAt })
        .from(e)
        .where(and(eq(e.sessionId, visit.id), lte(e.createdAt, new Date(order.createdAt.getTime() + 60_000))))
        .orderBy(asc(e.createdAt))
        .limit(40)
    : [];

  return {
    visitor,
    visit: visit ?? null,
    visitsBefore: Number(before?.visits ?? 0),
    pageviewsBefore: before?.pageviews ?? 0,
    engagedBefore: before?.engaged ?? 0,
    steps,
  };
}

export type OrderVisit = NonNullable<Awaited<ReturnType<typeof getOrderVisit>>>;
