"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Copy, OctagonX, Pencil, Trash2 } from "lucide-react";
import {
  cancelCampaignAction,
  deleteCampaignAction,
  duplicateCampaignAction,
  unscheduleCampaignAction,
  type MailerResult,
} from "@/app/admin/mailer-actions";
import { toast } from "@/components/admin/toaster";
import { Button } from "@/components/ui/button";
import type { MailerCampaignStatus } from "@/lib/db/schema";
import { Modal } from "./modal";

type Confirm = null | "cancel" | "delete" | "unschedule";

/** Stop, unschedule, duplicate and delete, on a campaign's report page. */
export function CampaignActions({ id, status, sent }: { id: string; status: MailerCampaignStatus; sent: number }) {
  const router = useRouter();
  const [busy, start] = useTransition();
  const [open, setOpen] = useState<Confirm>(null);

  function run(action: () => Promise<MailerResult>, after?: (r: MailerResult) => void) {
    start(async () => {
      const r = await action();
      if (!r.ok) return void toast.error(r.message);
      toast.success(r.message);
      setOpen(null);
      if (after) after(r);
      else router.refresh();
    });
  }

  const confirm = {
    cancel: {
      title: "Stop sending?",
      body: `Nobody else gets it. ${sent} already sent stay sent. You can't restart it, but you can duplicate it.`,
      label: "Stop sending",
      go: () => run(() => cancelCampaignAction(id)),
    },
    unschedule: {
      title: "Unschedule it?",
      body: "It goes back to being a draft and won't be sent until you schedule or send it again.",
      label: "Unschedule",
      go: () => run(() => unscheduleCampaignAction(id)),
    },
    delete: {
      title: "Delete this campaign?",
      body: "Its log of who got it is deleted too. This can't be undone.",
      label: "Delete",
      go: () =>
        run(
          () => deleteCampaignAction(id),
          () => router.replace("/admin/mailer"),
        ),
    },
  } as const;
  const c = open ? confirm[open] : null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {status === "sending" && (
        <Button type="button" size="sm" variant="outline" onClick={() => setOpen("cancel")}>
          <OctagonX className="size-4" /> Stop sending
        </Button>
      )}
      {status === "scheduled" && (
        <Button type="button" size="sm" variant="outline" onClick={() => setOpen("unschedule")}>
          <Pencil className="size-4" /> Unschedule and edit
        </Button>
      )}
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={busy}
        onClick={() =>
          run(
            () => duplicateCampaignAction(id),
            (r) => router.push(`/admin/mailer/campaigns/${r.id}`),
          )
        }
      >
        <Copy className="size-4" /> Duplicate
      </Button>
      {status !== "sending" && status !== "scheduled" && (
        <Button type="button" size="sm" variant="ghost" onClick={() => setOpen("delete")}>
          <Trash2 className="size-4" /> Delete
        </Button>
      )}

      <Modal
        open={c !== null}
        onClose={() => setOpen(null)}
        busy={busy}
        title={c?.title}
        description={c?.body}
        footer={
          <>
            <Button type="button" variant="outline" size="sm" onClick={() => setOpen(null)} disabled={busy}>
              Keep it
            </Button>
            <Button
              type="button"
              size="sm"
              variant={open === "unschedule" ? "primary" : "secondary"}
              disabled={busy}
              onClick={() => c?.go()}
            >
              {busy ? "One moment..." : c?.label}
            </Button>
          </>
        }
      />
    </div>
  );
}

/** Refreshes the page every so often while a campaign is sending, so the numbers move. */
export function LiveRefresh({ every = 30_000 }: { every?: number }) {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, every);
    return () => clearInterval(t);
  }, [router, every]);
  return null;
}
