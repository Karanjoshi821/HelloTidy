import { CheckCircle2, Clock, Mail, Send, TriangleAlert } from "lucide-react";
import { sendCustomerEmailAction } from "@/app/admin/order-actions";
import { buttonClasses } from "@/components/ui/button";
import type { Order } from "@/lib/db/schema";
import { emailConfig } from "@/lib/env";
import { customerEmailRows, previewCustomerEmail, type CustomerEmailRow } from "@/lib/notify/email";
import type { OrderWithItems } from "@/lib/notify/types";
import { cn, formatDateTime } from "@/lib/utils";
import { ActionForm } from "./action-form";
import { EmailPreview } from "./email-preview";
import { Card, Notice } from "./ui";

const STATE_ICON: Record<CustomerEmailRow["state"], { icon: typeof Mail; className: string }> = {
  sent: { icon: CheckCircle2, className: "bg-success/10 text-success" },
  failed: { icon: TriangleAlert, className: "bg-danger/10 text-danger" },
  ready: { icon: Mail, className: "bg-brand/10 text-brand" },
  upcoming: { icon: Clock, className: "bg-surface text-muted" },
};

function statusLine(row: CustomerEmailRow): string {
  if (row.state === "sent") return `Sent ${formatDateTime(row.at!)}${row.detail ? ` · ${row.detail}` : ""}`;
  if (row.state === "failed") return `Failed ${formatDateTime(row.at!)}: ${row.detail}`;
  return row.detail;
}

/** The order page's view of every email the customer gets: sent or not, when, and a button to send it again. */
export function CustomerEmailsCard({
  order,
  events,
  className,
}: {
  /** With its items, so each email can be previewed. */
  order: OrderWithItems & Pick<Order, "id" | "email" | "status" | "refundedAmount">;
  events: { type: string; message: string; createdAt: Date }[];
  className?: string;
}) {
  const configured = Boolean(emailConfig());
  const rows = configured && order.email ? customerEmailRows(order, events) : [];
  return (
    <Card
      title="Customer emails"
      description={order.email ? <span className="break-all">To {order.email}</span> : undefined}
      className={className}
      bodyClassName="pt-2 sm:pt-3"
    >
      {!configured ? (
        <Notice tone="warn">Email isn&apos;t set up. Add RESEND_API_KEY and EMAIL_FROM in Vercel.</Notice>
      ) : !order.email ? (
        <p className="text-sm text-muted">The customer didn&apos;t give an email address, so no emails go out.</p>
      ) : (
        <>
          <ul className="divide-y divide-line">
            {rows.map((row) => {
              const { icon: Icon, className: tone } = STATE_ICON[row.state];
              return (
                <li key={row.kind} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <span className={cn("grid size-9 shrink-0 place-items-center rounded-full", tone)}>
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <EmailPreview
                    src={`/admin/orders/${order.id}/emails/${row.kind}`}
                    label={row.label}
                    subject={previewCustomerEmail(order, row.kind).subject}
                    to={order.email!}
                  >
                    <span className={cn("block text-sm font-semibold", row.state === "upcoming" && "text-muted")}>
                      {row.label}
                      <span className="ml-1.5 text-xs font-semibold text-brand">Preview</span>
                    </span>
                    <span className={cn("block text-xs", row.state === "failed" ? "text-danger" : "text-muted")}>
                      {statusLine(row)}
                    </span>
                  </EmailPreview>
                  {row.canSend && (
                    <ActionForm
                      action={sendCustomerEmailAction}
                      confirm={`Send the ${row.label.toLowerCase()} email to ${order.email}?`}
                    >
                      <input type="hidden" name="orderId" value={order.id} />
                      <input type="hidden" name="kind" value={row.kind} />
                      <button
                        type="submit"
                        className={buttonClasses(row.state === "sent" ? "outline" : "primary", "sm", "h-9 px-3")}
                        aria-label={`${row.state === "sent" ? "Resend" : "Send"} ${row.label.toLowerCase()} email`}
                      >
                        <Send className="size-3.5" aria-hidden />
                        {row.state === "sent" ? "Resend" : row.state === "failed" ? "Retry" : "Send"}
                      </button>
                    </ActionForm>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="mt-4 border-t border-line pt-3 text-xs text-muted">
            These go out on their own as the order moves along. Use Send or Resend only if the customer didn&apos;t get
            one.
          </p>
        </>
      )}
    </Card>
  );
}
