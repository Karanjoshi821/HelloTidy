import type { Metadata } from "next";
import Link from "next/link";
import { Boxes } from "lucide-react";
import { adjustStockAction } from "@/app/admin/product-actions";
import { ActionForm } from "@/components/admin/action-form";
import { adminInput, adminSelect, Card, EmptyState, PageHeader } from "@/components/admin/ui";
import { buttonClasses } from "@/components/ui/button";
import { Badge } from "@/components/ui/layout";
import { requireAdmin } from "@/lib/auth/dal";
import { listPacksAdmin, listRecentStockMovements, STOCK_REASONS } from "@/lib/catalog/admin";
import { cn, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Stock" };

/** Internal page: always rendered per request, navigation may block. */
export const instant = false;

const REASON_LABELS: Record<string, string> = {
  ...STOCK_REASONS,
  order: "Order",
  cancelled: "Order cancelled",
};

/** "About 12 days left" at the last 30 days' pace; null when nothing sold. */
function daysLeft(stock: number, sold30: number): string | null {
  if (sold30 <= 0 || stock <= 0) return null;
  const days = Math.floor(stock / (sold30 / 30));
  return days > 365 ? "Over a year left" : `About ${days} day${days === 1 ? "" : "s"} left`;
}

export default async function StockPage() {
  await requireAdmin();
  const [rows, movements] = await Promise.all([listPacksAdmin(), listRecentStockMovements()]);
  const tracked = rows.filter((r) => r.pack.trackInventory);
  const untracked = rows.filter((r) => !r.pack.trackInventory && r.pack.status === "active");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stock"
        description="Record deliveries from the supplier, damaged units and corrections. Orders take stock off on their own."
      />

      <Card bodyClassName="p-0 sm:p-0">
        {tracked.length === 0 ? (
          <EmptyState icon={Boxes} title="No packs are tracking stock">
            Packs that don&apos;t track stock never show as sold out. Turn on &ldquo;Track inventory&rdquo; on a pack to
            count it here.
          </EmptyState>
        ) : (
          <ul className="divide-y divide-line">
            {tracked.map(({ pack, sold30 }) => {
              const low = pack.stock <= pack.lowStockThreshold;
              const out = pack.stock <= 0;
              const pace = daysLeft(pack.stock, sold30);
              return (
                <li key={pack.id} className="grid gap-3 px-4 py-4 sm:px-5 lg:grid-cols-[1fr_auto] lg:items-center">
                  <div className="min-w-0">
                    <Link
                      href={`/admin/products/${encodeURIComponent(pack.id)}`}
                      className="flex flex-wrap items-center gap-2 font-bold hover:underline"
                    >
                      {pack.name}
                      {pack.status === "hidden" && <Badge tone="neutral">Hidden</Badge>}
                      {out ? (
                        <Badge tone="danger">{pack.stock < 0 ? "Oversold" : "Sold out"}</Badge>
                      ) : (
                        low && <Badge tone="warn">Low</Badge>
                      )}
                    </Link>
                    <p className="text-sm text-muted">
                      <span className={cn("font-semibold text-ink", low && "text-warn", out && "text-danger")}>
                        {pack.stock.toLocaleString("en-IN")} on hand
                      </span>{" "}
                      · alert at {pack.lowStockThreshold} · {sold30} sold in 30 days
                      {pace ? ` · ${pace}` : ""}
                    </p>
                  </div>
                  <ActionForm
                    action={adjustStockAction}
                    resetOnSuccess
                    className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center"
                  >
                    <input type="hidden" name="id" value={pack.id} />
                    <select
                      name="direction"
                      defaultValue="add"
                      className={cn(adminSelect, "sm:w-28")}
                      aria-label={`Add or remove, ${pack.name}`}
                    >
                      <option value="add">Add</option>
                      <option value="remove">Remove</option>
                    </select>
                    <input
                      name="quantity"
                      type="number"
                      min={1}
                      max={1000000}
                      required
                      placeholder="Qty"
                      className={cn(adminInput, "sm:w-24")}
                      aria-label={`Quantity, ${pack.name}`}
                    />
                    <select
                      name="reason"
                      defaultValue="received"
                      className={cn(adminSelect, "sm:w-44")}
                      aria-label={`Reason, ${pack.name}`}
                    >
                      {Object.entries(STOCK_REASONS).map(([key, label]) => (
                        <option key={key} value={key}>
                          {label}
                        </option>
                      ))}
                    </select>
                    <input
                      name="note"
                      maxLength={200}
                      placeholder="Note (optional)"
                      className={cn(adminInput, "sm:w-40")}
                      aria-label={`Note, ${pack.name}`}
                    />
                    <button type="submit" className={buttonClasses("secondary", "sm", "h-11 sm:h-10")}>
                      Save
                    </button>
                  </ActionForm>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      {untracked.length > 0 && (
        <p className="text-sm text-muted">
          Not tracking stock (never shown as sold out):{" "}
          {untracked.map(({ pack }, i) => (
            <span key={pack.id}>
              {i > 0 && ", "}
              <Link
                href={`/admin/products/${encodeURIComponent(pack.id)}`}
                className="font-semibold text-ink underline"
              >
                {pack.name}
              </Link>
            </span>
          ))}
          .
        </p>
      )}

      <Card title="Recent stock changes" bodyClassName="p-0 sm:p-0">
        {movements.length === 0 ? (
          <p className="px-4 pb-4 text-sm text-muted sm:px-5 sm:pb-5">No stock changes yet.</p>
        ) : (
          <ul className="divide-y divide-line text-sm">
            {movements.map(({ movement: m, packName }) => (
              <li key={m.id} className="flex items-start gap-3 px-4 py-2.5 sm:px-5">
                <span className={cn("w-14 shrink-0 font-bold", m.delta > 0 ? "text-success" : "text-danger")}>
                  {m.delta > 0 ? `+${m.delta}` : m.delta}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="font-semibold">{packName}</span> · {REASON_LABELS[m.reason] ?? m.reason}
                  {m.note && <span className="text-muted"> · {m.note}</span>}
                  <span className="block text-xs text-muted">
                    {formatDateTime(m.createdAt)} · {m.actor}
                  </span>
                </span>
                <span className="text-muted">= {m.stockAfter}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
