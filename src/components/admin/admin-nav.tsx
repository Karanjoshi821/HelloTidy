"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Activity,
  Boxes,
  ChartColumn,
  ChevronDown,
  ChevronRight,
  CreditCard,
  History,
  ListOrdered,
  Store,
  Tags,
  UserCog,
  UsersRound,
  ExternalLink,
  House,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Package,
  Search,
  Settings,
  ShoppingBag,
  ShoppingCart,
  TicketPercent,
  UserRound,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { logoutAction } from "@/app/admin/actions";
import { LogoMark } from "@/components/art";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./theme-toggle";

export type NavCounts = { unfulfilled: number; abandoned: number; lowStock: number; newMessages: number };

/** What shoppers can do right now, shown under the logo. */
export type StoreStatus = { onlinePayments: boolean; codEnabled: boolean };

type Item = {
  href: string;
  label: string;
  icon: LucideIcon;
  count?: number;
  /** Red count: work waiting today. Without it the count is grey, for information. */
  alert?: boolean;
  ownerOnly?: boolean;
  /** Only this exact path, so a sibling page isn't highlighted with it. */
  exact?: boolean;
  /** Other pages that belong to this item. */
  also?: RegExp;
};

/**
 * A heading in the menu with sub-items. It starts open while you're on one of
 * its pages. Clicking it closes it when open, opens it when closed, and goes
 * to its first page only when you aren't inside it yet.
 */
type Section = Omit<Item, "exact" | "also"> & { children: Item[]; within: string[] };

type Entry = Item | Section;
type Group = { heading?: string; entries: Entry[] };

const isSection = (e: Entry): e is Section => "children" in e;

function isActive(pathname: string, href: string, exact?: boolean): boolean {
  if (href === "/admin" || exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

const itemActive = (pathname: string, item: Item) =>
  isActive(pathname, item.href, item.exact) || Boolean(item.also?.test(pathname));

function menu(counts: NavCounts, role: "owner" | "staff"): Group[] {
  const groups: Group[] = [
    { entries: [{ href: "/admin", label: "Home", icon: House }] },
    {
      heading: "Sell",
      entries: [
        {
          href: "/admin/orders",
          label: "Orders",
          icon: ShoppingBag,
          count: counts.unfulfilled,
          alert: true,
          within: ["/admin/orders", "/admin/checkouts"],
          children: [
            { href: "/admin/orders", label: "All orders", icon: ListOrdered, count: counts.unfulfilled, alert: true },
            { href: "/admin/checkouts", label: "Abandoned carts", icon: ShoppingCart, count: counts.abandoned },
          ],
        },
        { href: "/admin/messages", label: "Messages", icon: MessageSquare, count: counts.newMessages, alert: true },
        { href: "/admin/customers", label: "Customers", icon: Users },
      ],
    },
    {
      heading: "Catalogue",
      entries: [
        {
          href: "/admin/products",
          label: "Products",
          icon: Package,
          count: counts.lowStock,
          alert: true,
          within: ["/admin/products"],
          children: [
            {
              href: "/admin/products",
              label: "Packs & prices",
              icon: Tags,
              exact: true,
              also: /^\/admin\/products\/(?!stock$)[^/]+$/,
            },
            { href: "/admin/products/stock", label: "Stock", icon: Boxes, count: counts.lowStock, alert: true },
          ],
        },
        { href: "/admin/discounts", label: "Discounts", icon: TicketPercent, ownerOnly: true },
      ],
    },
    {
      heading: "Marketing",
      entries: [{ href: "/admin/mailer", label: "Mailer", icon: Mail, ownerOnly: true }],
    },
    {
      heading: "Reports",
      entries: [
        { href: "/admin/analytics", label: "Sales", icon: ChartColumn, ownerOnly: true },
        { href: "/admin/visitors", label: "Traffic", icon: Activity, ownerOnly: true, exact: true },
        {
          href: "/admin/visitors/all",
          label: "Visitor list",
          icon: UsersRound,
          ownerOnly: true,
          also: /^\/admin\/visitors\/[0-9a-f-]{36}$/,
        },
      ],
    },
    {
      heading: "Store",
      entries: [
        {
          href: "/admin/settings",
          label: "Settings",
          icon: Settings,
          ownerOnly: true,
          within: ["/admin/settings"],
          children: [
            { href: "/admin/settings", label: "Checkout & COD", icon: CreditCard, exact: true },
            { href: "/admin/settings/store", label: "Store details", icon: Store },
            {
              href: "/admin/settings/staff",
              label: "Team",
              icon: UserCog,
            },
            { href: "/admin/settings/activity", label: "Activity log", icon: History },
          ],
        },
      ],
    },
  ];
  return groups
    .map((g) => ({ ...g, entries: g.entries.filter((e) => !e.ownerOnly || role === "owner") }))
    .filter((g) => g.entries.length > 0);
}

function CountBadge({ count, alert, active }: { count?: number; alert?: boolean; active: boolean }) {
  if (!count) return null;
  return (
    <span
      className={cn(
        "rounded-full px-2 py-0.5 text-xs font-bold",
        active ? "bg-white/20 text-white" : alert ? "bg-danger-soft text-danger" : "bg-surface text-muted",
      )}
    >
      {count}
      <span className="sr-only"> {alert ? "need attention" : "open"}</span>
    </span>
  );
}

function StatusLine({ status, role, onNavigate }: { status: StoreStatus; role: string; onNavigate: () => void }) {
  const parts = [
    { label: "Store live", on: true },
    { label: status.onlinePayments ? "Online pay on" : "Online pay off", on: status.onlinePayments },
    { label: status.codEnabled ? "COD on" : "COD off", on: status.codEnabled },
  ];
  const body = (
    <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted">
      {parts.map((p) => (
        <span key={p.label} className="inline-flex items-center gap-1">
          <span className={cn("size-1.5 rounded-full", p.on ? "bg-success" : "bg-muted/50")} aria-hidden="true" />
          {p.label}
        </span>
      ))}
    </span>
  );
  return role === "owner" ? (
    <Link
      href="/admin/settings"
      onClick={onNavigate}
      className="mx-3 mt-3 block rounded-xl px-3 py-2 hover:bg-surface"
      aria-label={`Store status: ${parts.map((p) => p.label).join(", ")}. Open checkout settings`}
    >
      {body}
    </Link>
  ) : (
    <div className="mx-3 mt-3 px-3 py-2">{body}</div>
  );
}

export function AdminNav({
  role,
  name,
  email,
  counts,
  status,
  setupOnly,
}: {
  role: "owner" | "staff";
  name: string;
  email: string;
  counts: NavCounts;
  status: StoreStatus;
  /** Signed in with a one-time password: only Account is reachable until it's changed. */
  setupOnly: boolean;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const close = () => setOpen(false);

  // Sections opened or closed by hand. Cleared on every page change, so the
  // section you land in opens by itself.
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const [togglePath, setTogglePath] = useState(pathname);
  if (togglePath !== pathname) {
    setTogglePath(pathname);
    setToggled({});
  }

  const groups = setupOnly ? [] : menu(counts, role);

  // Escape closes the drawer; page scroll is locked while it's open. Links close it on click.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.querySelector<HTMLElement>("a, button")?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [open]);

  const rowClass = (opts: { child?: boolean; active: boolean; expanded?: boolean }) =>
    cn(
      "flex h-10 items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold transition-colors",
      opts.child ? "ml-4 h-9 text-[13px]" : "w-full",
      opts.active
        ? "bg-ink text-white"
        : opts.expanded
          ? "text-ink hover:bg-surface"
          : "text-ink-soft hover:bg-surface hover:text-ink",
    );

  const rowBody = (item: Item, opts: { child?: boolean; active: boolean; expanded?: boolean; section?: boolean }) => {
    const Icon = item.icon;
    const Chevron = opts.expanded ? ChevronDown : ChevronRight;
    return (
      <>
        <Icon className={cn("shrink-0", opts.child ? "size-4" : "size-[18px]")} aria-hidden="true" />
        <span className="flex-1 truncate">{item.label}</span>
        {/* An open section shows counts on its sub-items instead. */}
        {!opts.expanded && <CountBadge count={item.count} alert={item.alert} active={opts.active} />}
        {opts.section && (
          <Chevron className={cn("size-4 shrink-0", opts.active ? "text-white/70" : "text-muted")} aria-hidden="true" />
        )}
      </>
    );
  };

  const row = (item: Item, opts: { child?: boolean; active: boolean }) => (
    <Link href={item.href} onClick={close} aria-current={opts.active ? "page" : undefined} className={rowClass(opts)}>
      {rowBody(item, opts)}
    </Link>
  );

  const sectionRow = (entry: Section, inSection: boolean, expanded: boolean) => {
    // Closed and somewhere else: open it and go to its first page.
    if (!expanded && !inSection) {
      return (
        <Link
          href={entry.href}
          onClick={() => {
            setToggled((t) => ({ ...t, [entry.href]: true }));
            close();
          }}
          aria-expanded={false}
          className={rowClass({ active: false })}
        >
          {rowBody(entry, { active: false, section: true })}
        </Link>
      );
    }
    // Open, or closed while you're on one of its pages: only open or close the list.
    return (
      <button
        type="button"
        onClick={() => setToggled((t) => ({ ...t, [entry.href]: !expanded }))}
        aria-expanded={expanded}
        className={rowClass({ active: inSection && !expanded, expanded })}
      >
        {rowBody(entry, { active: inSection && !expanded, expanded, section: true })}
      </button>
    );
  };

  const links = (
    <nav aria-label="Admin" className="flex-1 overflow-y-auto px-3 pt-2 pb-4">
      {groups.map((group, gi) => (
        <div key={group.heading ?? gi} className={cn(gi > 0 && "mt-4")}>
          {group.heading && (
            <p className="mb-1 px-3 text-[11px] font-bold tracking-wider text-muted uppercase">{group.heading}</p>
          )}
          <ul className="space-y-0.5">
            {group.entries.map((entry) => {
              if (!isSection(entry)) {
                return <li key={entry.href}>{row(entry, { active: itemActive(pathname, entry) })}</li>;
              }
              const inSection = entry.within.some((w) => isActive(pathname, w));
              const expanded = toggled[entry.href] ?? inSection;
              return (
                <li key={entry.href}>
                  {sectionRow(entry, inSection, expanded)}
                  {expanded && (
                    <ul className="mt-0.5 space-y-0.5">
                      {entry.children
                        .filter((c) => !c.ownerOnly || role === "owner")
                        .map((child) => (
                          <li key={child.href}>{row(child, { child: true, active: itemActive(pathname, child) })}</li>
                        ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  const status_ = setupOnly ? null : <StatusLine status={status} role={role} onNavigate={close} />;

  const tabs = setupOnly
    ? []
    : [
        { href: "/admin", label: "Home", icon: House, exact: true },
        {
          href: "/admin/orders",
          label: "Orders",
          icon: ShoppingBag,
          count: counts.unfulfilled,
          within: "/admin/checkouts",
        },
        { href: "/admin/messages", label: "Messages", icon: MessageSquare, count: counts.newMessages },
      ];

  const footer = (
    <div className="space-y-1 border-t border-line p-3">
      <div className="flex items-center gap-2">
        <ThemeToggle className="shrink-0" />
        <Link
          href="/admin/account"
          onClick={close}
          aria-current={isActive(pathname, "/admin/account") ? "page" : undefined}
          className={cn(
            "flex min-w-0 flex-1 items-center gap-3 rounded-xl px-3 py-2 text-sm hover:bg-surface",
            isActive(pathname, "/admin/account") && "bg-surface",
          )}
        >
          <UserRound className="size-[18px] shrink-0 text-muted" aria-hidden="true" />
          <span className="min-w-0 flex-1">
            <span className="block truncate font-semibold">{name}</span>
            <span className="block truncate text-xs text-muted">
              {email} · {role}
            </span>
          </span>
        </Link>
      </div>
      <div className="flex gap-1">
        <a
          href="/"
          target="_blank"
          rel="noopener"
          className="flex h-9 flex-1 items-center justify-center gap-2 rounded-xl text-sm font-semibold text-ink-soft hover:bg-surface"
        >
          <ExternalLink className="size-4" aria-hidden="true" /> View store
        </a>
        <form action={logoutAction} className="flex-1">
          <button
            type="submit"
            className="flex h-9 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-ink-soft hover:bg-surface"
          >
            <LogOut className="size-4" aria-hidden="true" /> Sign out
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <>
      {/* Phone / tablet top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-line bg-white px-2 lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="grid size-10 place-items-center rounded-full hover:bg-surface"
          aria-label="Open menu"
          aria-expanded={open}
          aria-controls="admin-drawer"
        >
          <Menu className="size-5" />
        </button>
        <Link href="/admin" className="flex items-center gap-2 font-extrabold" aria-label="Admin home">
          <LogoMark className="size-7" />
          <span>Admin</span>
        </Link>
        {!setupOnly && (
          <Link
            href="/admin/search"
            className="ml-auto grid size-10 place-items-center rounded-full hover:bg-surface"
            aria-label="Search"
          >
            <Search className="size-5" />
          </Link>
        )}
      </header>

      {/* Phone drawer */}
      {open && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          id="admin-drawer"
        >
          <button
            type="button"
            className="animate-fade-in absolute inset-0 bg-ink/40"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          />
          <div
            ref={panelRef}
            className="animate-drawer-in absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-white shadow-2xl"
          >
            <div className="flex h-14 items-center justify-between border-b border-line px-4">
              <span className="flex items-center gap-2 font-extrabold">
                <LogoMark className="size-7" /> Admin
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="grid size-10 place-items-center rounded-full hover:bg-surface"
                aria-label="Close menu"
              >
                <X className="size-5" />
              </button>
            </div>
            {status_}
            {links}
            {footer}
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-line bg-white lg:flex">
        <Link href="/admin" className="flex h-16 items-center gap-2 border-b border-line px-5 font-extrabold">
          <LogoMark className="size-8" />
          <span className="text-lg">Store admin</span>
        </Link>
        {!setupOnly && (
          <form action="/admin/search" role="search" className="relative px-3 pt-3">
            <Search className="pointer-events-none absolute top-1/2 left-6 mt-1.5 size-4 -translate-y-1/2 text-muted" />
            <input
              name="q"
              type="search"
              placeholder="Search"
              aria-label="Search orders, customers, products"
              className="h-9 w-full rounded-xl border border-line bg-surface pr-3 pl-9 text-sm outline-none focus:border-brand focus:bg-white"
            />
          </form>
        )}
        {status_}
        {links}
        {footer}
      </aside>

      {/* Phone bottom tabs: the daily pages one tap away, Menu for the rest */}
      {!setupOnly && (
        <nav
          aria-label="Quick links"
          className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
        >
          {tabs.map((tab) => {
            const active =
              isActive(pathname, tab.href, tab.exact) || Boolean(tab.within && isActive(pathname, tab.within));
            const Icon = tab.icon;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold",
                  active ? "text-brand" : "text-ink-soft",
                )}
              >
                <Icon className="size-5" aria-hidden="true" />
                {tab.label}
                {tab.count ? (
                  <span className="absolute top-1.5 left-1/2 ml-2 min-w-4 rounded-full bg-danger px-1 text-center text-[10px] leading-4 font-bold text-white">
                    {tab.count}
                    <span className="sr-only"> need attention</span>
                  </span>
                ) : null}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-expanded={open}
            aria-controls="admin-drawer"
            className="flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-ink-soft"
          >
            <Menu className="size-5" aria-hidden="true" />
            Menu
          </button>
        </nav>
      )}
    </>
  );
}
