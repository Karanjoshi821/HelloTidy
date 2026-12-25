import type { Metadata } from "next";
import { restartWarmupAction, saveMailerSettingsAction, setMailerPausedAction } from "@/app/admin/mailer-actions";
import { ActionForm } from "@/components/admin/action-form";
import { MailerTabs } from "@/components/admin/mailer/mailer-tabs";
import { adminInput, Card, Notice, PageHeader } from "@/components/admin/ui";
import { buttonClasses } from "@/components/ui/button";
import { requireOwner } from "@/lib/auth/dal";
import { PAUSED_ITSELF } from "@/lib/mailer/auto-pause";
import { getSendingPage } from "@/lib/mailer/data";
import { cn, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Mailer sending" };

/** Internal page: always rendered per request, navigation may block. */
export const instant = false;

function EnvRow({ name, set, what }: { name: string; set: boolean; what: string }) {
  return (
    <li className="flex items-start justify-between gap-3 py-2">
      <span className="min-w-0">
        <code className="text-sm font-semibold">{name}</code>
        <span className="block text-xs text-muted">{what}</span>
      </span>
      <span className={cn("shrink-0 text-sm font-semibold", set ? "text-success" : "text-danger")}>
        {set ? "Set" : "Missing"}
      </span>
    </li>
  );
}

function Field({
  label,
  name,
  value,
  hint,
  type = "text",
}: {
  label: string;
  name: string;
  value: string | number | null;
  hint?: string;
  type?: string;
}) {
  return (
    <label className="grid content-start gap-1 text-sm font-semibold">
      {label}
      <input
        name={name}
        type={type}
        inputMode={type === "number" ? "numeric" : undefined}
        defaultValue={value ?? ""}
        className={adminInput}
      />
      {hint && <span className="text-xs font-normal text-muted">{hint}</span>}
    </label>
  );
}

const ymdLabel = (ymd: string) =>
  new Date(`${ymd}T00:00:00+05:30`).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "Asia/Kolkata",
  });

export default async function MailerSendingPage() {
  await requireOwner();
  const {
    settings: s,
    env,
    footer,
    capToday,
    sentToday,
    schedule,
    webhookUrl,
    cronUrl,
    workerStale: stale,
  } = await getSendingPage();

  return (
    <div className="space-y-4">
      <PageHeader
        title="Mailer"
        description="How marketing email is sent: Brevo, the warm-up, and the sender details."
      />
      <MailerTabs active="sending" />

      <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
        <Card
          title={s.paused ? "Sending is paused" : "Sending is on"}
          description={
            s.paused
              ? "Nothing goes out. Campaigns keep their place and carry on when you resume."
              : "Campaigns go out a few emails at a time, within today's limit and your sending hours."
          }
        >
          <div className="space-y-3">
            <p className="text-sm">
              Today: <strong className="tabular-nums">{sentToday}</strong> sent of{" "}
              <strong className="tabular-nums">{capToday}</strong> allowed
              {s.warmupStartedOn ? "" : " (the warm-up starts with your first campaign)"}.
            </p>
            <p className={cn("text-sm", stale && "font-semibold text-danger")}>
              Worker last ran: {s.lastRunAt ? formatDateTime(s.lastRunAt) : "never"}
              {stale ? ". It should run every 10 minutes; check the crontab." : ""}
            </p>
            {s.lastRunError && (
              <Notice tone="danger">
                {/* Brevo's answers can hold long links, which would stretch the page on a phone. */}
                <span className="wrap-anywhere">
                  {s.lastRunError.startsWith(PAUSED_ITSELF) ? s.lastRunError : `Last run failed: ${s.lastRunError}`}
                </span>
              </Notice>
            )}
            <ActionForm action={setMailerPausedAction}>
              <input type="hidden" name="paused" value={s.paused ? "false" : "true"} />
              <button type="submit" className={buttonClasses(s.paused ? "primary" : "outline", "sm")}>
                {s.paused ? "Resume sending" : "Pause all email"}
              </button>
            </ActionForm>
          </div>
        </Card>

        <Card title="Server setup" description="Set in the server's environment. Values are never shown here.">
          <ul className="divide-y divide-line">
            <EnvRow name="BREVO_API_KEY" set={env.apiKey} what="Brevo, SMTP & API, API keys. Needed to send." />
            <EnvRow name="MAILER_SECRET" set={env.secret} what="Signs unsubscribe links. Needed to send." />
            <EnvRow
              name="MAILER_CRON_SECRET"
              set={env.cronSecret}
              what="The crontab sends it to run the worker every 10 minutes."
            />
            <EnvRow
              name="MAILER_WEBHOOK_SECRET"
              set={env.webhookSecret}
              what="Delivery, open, bounce and spam tracking from Brevo."
            />
          </ul>
          <div className="mt-3 space-y-2 text-sm">
            <p className="font-semibold">Worker (crontab, every 10 minutes)</p>
            <code className="block rounded-xl bg-surface p-3 text-xs break-all">
              */10 * * * * curl -fsS -X POST -H &quot;Authorization: Bearer $MAILER_CRON_SECRET&quot; {cronUrl}
            </code>
            <p className="font-semibold">Brevo webhook URL</p>
            {webhookUrl ? (
              <>
                <code className="block rounded-xl bg-surface p-3 text-xs break-all select-all">{webhookUrl}</code>
                <p className="text-xs text-muted">
                  Brevo, Transactional, Settings, Webhook: add this URL with the events Delivered, Opened, Clicked, Hard
                  bounce, Invalid email, Blocked, Spam and Unsubscribed. Keep it private.
                </p>
              </>
            ) : (
              <p className="text-xs text-muted">Set MAILER_WEBHOOK_SECRET to get the URL.</p>
            )}
          </div>
        </Card>
      </div>

      <ActionForm action={saveMailerSettingsAction} className="grid gap-4 lg:grid-cols-2 lg:items-start">
        <Card title="Sender and footer" description="Who the email is from and what the footer says.">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Sender name" name="fromName" value={s.fromName} />
            <Field
              label="Sender email"
              name="fromEmail"
              value={s.fromEmail}
              type="email"
              hint="Must be on a domain verified in Brevo."
            />
            <Field
              label="Replies go to"
              name="replyTo"
              value={s.replyTo}
              type="email"
              hint="A real mailbox. Shown in the footer."
            />
            <Field label="Footer name" name="footerName" value={s.footerName} />
            <div className="sm:col-span-2">
              <Field
                label="Footer address"
                name="footerAddress"
                value={s.footerAddress}
                hint={`Leave empty to use the store address: ${footer.address}`}
              />
            </div>
          </div>
        </Card>

        <Card
          title="Warm-up and sending hours"
          description="A new domain that suddenly sends a lot lands in spam. Start small and grow each day."
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="First day's limit" name="warmupStartPerDay" value={s.warmupStartPerDay} type="number" />
            <Field
              label="Daily growth (%)"
              name="warmupGrowthPct"
              value={s.warmupGrowthPct}
              type="number"
              hint="Each day's limit is the day before's plus this."
            />
            <Field
              label="Most per day"
              name="maxPerDay"
              value={s.maxPerDay}
              type="number"
              hint="Brevo's free plan allows 300 a day, tests included."
            />
            <div className="grid grid-cols-2 gap-3">
              <Field label="From (hour)" name="sendHourStart" value={s.sendHourStart} type="number" />
              <Field label="Until (hour)" name="sendHourEnd" value={s.sendHourEnd} type="number" />
            </div>
          </div>
          <p className="mt-2 text-xs text-muted">Hours are India time, 0 to 24. 10 and 19 means 10 am to 7 pm.</p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <caption className="pb-2 text-left text-xs font-bold tracking-wider text-muted uppercase">
                Next 14 days
              </caption>
              <thead className="text-xs text-muted">
                <tr>
                  <th className="py-1 font-semibold">Date</th>
                  <th className="py-1 font-semibold">Day</th>
                  <th className="py-1 text-right font-semibold">Limit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {schedule.map((d, i) => (
                  <tr key={d.ymd}>
                    <td className="py-1.5">
                      {ymdLabel(d.ymd)}
                      {i === 0 ? " (today)" : ""}
                    </td>
                    <td className="py-1.5 text-muted tabular-nums">{d.day + 1}</td>
                    <td className="py-1.5 text-right font-semibold tabular-nums">{d.cap}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="flex flex-wrap items-center gap-3 lg:col-span-2">
          <button type="submit" className={buttonClasses("primary", "sm")}>
            Save
          </button>
          <span className="text-xs text-muted">
            {s.updatedBy && s.updatedAt ? `Changed by ${s.updatedBy}, ${formatDateTime(s.updatedAt)}` : ""}
          </span>
        </div>
      </ActionForm>

      {s.warmupStartedOn && (
        <Card
          title="Restart the warm-up"
          description={`Started ${ymdLabel(s.warmupStartedOn)}. After a long break from sending, start again from the first day's limit.`}
        >
          <ActionForm action={restartWarmupAction} confirm="Restart the warm-up from today?">
            <button type="submit" className={buttonClasses("outline", "sm")}>
              Restart from today
            </button>
          </ActionForm>
        </Card>
      )}
    </div>
  );
}
