import type { Metadata } from "next";
import { updateCheckoutSettingsAction } from "@/app/admin/settings-actions";
import { ActionForm } from "@/components/admin/action-form";
import { adminInput, Card, PageHeader } from "@/components/admin/ui";
import { buttonClasses } from "@/components/ui/button";
import { requireOwner } from "@/lib/auth/dal";
import { razorpayConfig } from "@/lib/env";
import { formatPaise } from "@/lib/money";
import { getStoreSettings } from "@/lib/settings";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Checkout & COD" };

/** Internal page: always rendered per request, navigation may block. */
export const instant = false;

export default async function CheckoutSettingsPage() {
  await requireOwner();
  const settings = await getStoreSettings();
  const razorpay = razorpayConfig();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Checkout & COD"
        description="How customers can pay. Online payments are switched on with Razorpay keys in Vercel."
      />

      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <Card
          title="Cash on Delivery"
          description="Used by checkout, the product page, FAQ and policy pages, which update as soon as you save."
        >
          <ActionForm action={updateCheckoutSettingsAction} className="grid gap-3">
            <input type="hidden" name="codSwitch" value="1" />
            <label className="flex items-start gap-3 rounded-xl border border-line p-3 text-sm font-semibold">
              <input
                type="checkbox"
                name="codEnabled"
                defaultChecked={settings.codEnabled}
                className="mt-0.5 size-5 accent-brand"
              />
              <span>
                Offer Cash on Delivery
                <span className="block text-xs font-normal text-muted">
                  Untick to switch COD off: checkout takes online payment only, and the site stops mentioning COD. Staff
                  can still take COD orders by phone.
                </span>
              </span>
            </label>
            <label className="grid gap-1 text-sm font-semibold">
              COD charge (₹)
              <input
                name="codFee"
                inputMode="decimal"
                defaultValue={String(settings.codFee / 100)}
                required
                className={adminInput}
              />
              <span className="text-xs font-normal text-muted">
                Added to COD orders and shown before ordering. ₹0 to make COD free.
              </span>
            </label>
            <label className="grid gap-1 text-sm font-semibold">
              COD available up to (₹ order total)
              <input
                name="codMaxOrderValue"
                inputMode="decimal"
                defaultValue={String(settings.codMaxOrderValue / 100)}
                required
                className={adminInput}
              />
              <span className="text-xs font-normal text-muted">
                Bigger orders must pay online. Limits fake bulk COD orders.
              </span>
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <button type="submit" className={buttonClasses("primary", "sm")}>
                Save
              </button>
              <span className="text-xs text-muted">
                {settings.codEnabled
                  ? `Now ${formatPaise(settings.codFee)} up to ${formatPaise(settings.codMaxOrderValue)}`
                  : "COD is off"}
                {settings.updatedBy ? ` · changed by ${settings.updatedBy}, ${formatDateTime(settings.updatedAt)}` : ""}
              </span>
            </div>
          </ActionForm>
        </Card>
        <Card title="Online payments" description="UPI, cards and netbanking through Razorpay.">
          <p className="text-sm">
            <span className={razorpay ? "font-semibold text-success" : "font-semibold text-danger"}>
              {razorpay ? "On" : "Off"}
            </span>
            <span className="text-muted">
              {razorpay
                ? razorpay.webhookSecret
                  ? " · payments are also confirmed by Razorpay's webhook."
                  : " · add RAZORPAY_WEBHOOK_SECRET in Vercel as a backup confirmation."
                : " · add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Vercel to take online payments."}
            </span>
          </p>
          {!razorpay && !settings.codEnabled && (
            <p className="mt-2 text-sm font-semibold text-danger">
              With COD off too, customers can&apos;t pay at all. Switch one of them on.
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}
