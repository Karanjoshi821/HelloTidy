import { Badge } from "@/components/ui/layout";
import type { MailerCampaignStatus, MailerSendStatus } from "@/lib/db/schema";

type Tone = "brand" | "sun" | "success" | "neutral" | "danger" | "warn";

export const CAMPAIGN_STATUS: Record<MailerCampaignStatus, { label: string; tone: Tone }> = {
  draft: { label: "Draft", tone: "neutral" },
  scheduled: { label: "Scheduled", tone: "sun" },
  sending: { label: "Sending", tone: "brand" },
  sent: { label: "Sent", tone: "success" },
  failed: { label: "Failed", tone: "danger" },
  cancelled: { label: "Stopped", tone: "neutral" },
};

export function CampaignStatusBadge({ status }: { status: MailerCampaignStatus }) {
  const s = CAMPAIGN_STATUS[status] ?? { label: status, tone: "neutral" as const };
  return <Badge tone={s.tone}>{s.label}</Badge>;
}

export const SEND_STATUS: Record<MailerSendStatus, { label: string; tone: Tone }> = {
  pending: { label: "Waiting", tone: "neutral" },
  sending: { label: "Sending", tone: "brand" },
  sent: { label: "Sent", tone: "success" },
  failed: { label: "Failed", tone: "danger" },
  skipped: { label: "Skipped", tone: "neutral" },
};

/** A thin bar: how much of the campaign is done. */
export function Progress({ done, total }: { done: number; total: number }) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <div
      className="h-2 w-full overflow-hidden rounded-full bg-surface"
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="Progress"
    >
      <div className="h-full rounded-full bg-brand" style={{ width: `${pct}%` }} />
    </div>
  );
}
