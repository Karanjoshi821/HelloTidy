"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CalendarClock, Save, Send, TestTube2, Users } from "lucide-react";
import {
  previewAudienceAction,
  saveCampaignAction,
  scheduleCampaignAction,
  sendCampaignTestAction,
  startCampaignAction,
} from "@/app/admin/mailer-actions";
import { toast } from "@/components/admin/toaster";
import { adminInput, Card, Notice } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import type { MailerBrand, MailerFooter } from "@/lib/mailer/render";
import { cn } from "@/lib/utils";
import { EmailEditor } from "./email-editor";
import { Modal } from "./modal";

export interface CampaignDraft {
  id: string;
  name: string;
  subject: string;
  preheader: string | null;
  bodyHtml: string;
  audience: { tags: string[]; excludeTags: string[] };
}

export interface EditorContext {
  tags: { tag: string; count: number }[];
  fields: string[];
  brand: MailerBrand;
  footer: MailerFooter;
  sender: { name: string; email: string };
  canSend: boolean;
  paused: boolean;
  capToday: number;
  sentToday: number;
  /** Daily limits from today on, for the "how long will it take" estimate. */
  schedule: number[];
}

const CONFIRM_TYPING_ABOVE = 500;

/** A datetime-local value for an hour from now, India time. */
function inAnHourIst() {
  return new Date(Date.now() + 60 * 60_000 + 330 * 60_000).toISOString().slice(0, 16);
}

/** Days needed to send `n` emails at the warm-up limits (today counts what's left of it). */
function daysToSend(n: number, ctx: EditorContext): number | null {
  let left = n;
  for (let i = 0; i < ctx.schedule.length; i++) {
    left -= i === 0 ? Math.max(0, ctx.schedule[0] - ctx.sentToday) : ctx.schedule[i];
    if (left <= 0) return i + 1;
  }
  return null;
}

export function CampaignEditor({ draft, ctx, me }: { draft: CampaignDraft | null; ctx: EditorContext; me: string }) {
  const router = useRouter();
  const [id, setId] = useState(draft?.id);
  const [name, setName] = useState(draft?.name ?? "");
  const [subject, setSubject] = useState(draft?.subject ?? "");
  const [preheader, setPreheader] = useState(draft?.preheader ?? "");
  const [body, setBody] = useState(draft?.bodyHtml ?? "<p>Hi {{first_name|there}},</p><p><br></p>");
  const [mode, setMode] = useState<"everyone" | "tags">(draft?.audience.tags.length ? "tags" : "everyone");
  const [include, setInclude] = useState<string[]>(draft?.audience.tags ?? []);
  const [exclude, setExclude] = useState<string[]>(draft?.audience.excludeTags ?? []);
  const [count, setCount] = useState<{ matched: number; suppressed: number; reachable: number } | null>(null);
  const [busy, start] = useTransition();
  const [dialog, setDialog] = useState<null | "test" | "schedule" | "send">(null);
  const [testTo, setTestTo] = useState(me);
  const [testAs, setTestAs] = useState("");
  const [when, setWhen] = useState(inAnHourIst);
  const [typed, setTyped] = useState("");

  const audience = { tags: mode === "tags" ? include : [], excludeTags: exclude };
  const audienceKey = JSON.stringify(audience);

  // Live count of who it reaches.
  useEffect(() => {
    let live = true;
    const t = setTimeout(async () => {
      try {
        const r = await previewAudienceAction(JSON.parse(audienceKey));
        if (live && r.ok) setCount({ matched: r.matched, suppressed: r.suppressed, reachable: r.reachable });
      } catch {
        // Keep the last count; the next change tries again.
      }
    }, 250);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [audienceKey]);

  async function save(quiet = false): Promise<string | null> {
    const r = await saveCampaignAction({ id, name, subject, preheader, bodyHtml: body, audience });
    if (!r.ok || !r.id) {
      toast.error(r.message);
      return null;
    }
    if (!id) {
      setId(r.id);
      window.history.replaceState(null, "", `/admin/mailer/campaigns/${r.id}`);
    }
    if (!quiet) toast.success(r.message);
    return r.id;
  }

  function toggle(list: string[], set: (v: string[]) => void, t: string) {
    set(list.includes(t) ? list.filter((x) => x !== t) : [...list, t]);
  }

  const days = count ? daysToSend(count.reachable, ctx) : null;
  const sendBlocked = !ctx.canSend;

  return (
    <div className="space-y-4">
      {!ctx.canSend && (
        <Notice tone="warn">
          Sending isn&apos;t set up yet: add BREVO_API_KEY and MAILER_SECRET on the server. You can still write and save
          drafts. See Sending.
        </Notice>
      )}
      {ctx.paused && (
        <Notice tone="warn">All marketing email is paused (Sending tab). Nothing goes out until you resume.</Notice>
      )}

      <Card title="Campaign">
        <label className="grid content-start gap-1 text-sm font-semibold">
          Campaign name
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={100}
            placeholder="Salon owners, January"
            className={adminInput}
          />
          <span className="text-xs font-normal text-muted">
            Only you see this. Sent from {ctx.sender.name} &lt;{ctx.sender.email}&gt;.
          </span>
        </label>
      </Card>

      <Card title="Email">
        <div className="mb-4 grid gap-3 sm:grid-cols-2">
          <label className="grid content-start gap-1 text-sm font-semibold">
            Subject line
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              maxLength={200}
              placeholder="Cleaner walls for {{company|your business}}"
              className={adminInput}
            />
          </label>
          <label className="grid content-start gap-1 text-sm font-semibold">
            Preview text
            <input
              value={preheader}
              onChange={(e) => setPreheader(e.target.value)}
              maxLength={200}
              placeholder="The grey line after the subject in the inbox"
              className={adminInput}
            />
          </label>
        </div>
        <EmailEditor
          value={body}
          onChange={setBody}
          fields={ctx.fields}
          subject={subject}
          preheader={preheader}
          brand={ctx.brand}
          footer={ctx.footer}
        />
      </Card>

      <Card
        title="Who gets it"
        actions={
          count && (
            <span className={cn("inline-flex items-center gap-1.5 text-sm", count.reachable === 0 && "text-danger")}>
              <Users className="size-4" />
              <strong className="tabular-nums">{count.reachable.toLocaleString("en-IN")}</strong>{" "}
              {count.reachable === 1 ? "person" : "people"}
              {count.suppressed > 0 && (
                <span className="text-muted">({count.suppressed} on do-not-email, skipped)</span>
              )}
            </span>
          )
        }
      >
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Audience">
            {(["everyone", "tags"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={mode === m}
                onClick={() => setMode(m)}
                className={cn(
                  "h-9 rounded-full px-4 text-sm font-semibold",
                  mode === m ? "bg-ink text-white" : "bg-surface text-ink-soft hover:bg-line",
                )}
              >
                {m === "everyone" ? "All contacts" : "People with these tags"}
              </button>
            ))}
          </div>
          {mode === "tags" && (
            <div className="space-y-2">
              <p className="text-xs text-muted">Anyone with at least one of the chosen tags.</p>
              <div className="flex flex-wrap gap-1.5">
                {ctx.tags.length === 0 && (
                  <span className="text-sm text-muted">No tags yet. Add them on Contacts.</span>
                )}
                {ctx.tags.map((t) => (
                  <button
                    key={t.tag}
                    type="button"
                    aria-pressed={include.includes(t.tag)}
                    onClick={() => toggle(include, setInclude, t.tag)}
                    className={cn(
                      "h-8 rounded-full border px-3 text-xs font-semibold",
                      include.includes(t.tag)
                        ? "border-brand bg-brand text-white"
                        : "border-line bg-white text-ink-soft hover:border-ink/30",
                    )}
                  >
                    {t.tag} <span className="tabular-nums opacity-70">{t.count}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          {ctx.tags.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs text-muted">Leave out anyone with these tags:</p>
              <div className="flex flex-wrap gap-1.5">
                {ctx.tags.map((t) => (
                  <button
                    key={t.tag}
                    type="button"
                    aria-pressed={exclude.includes(t.tag)}
                    onClick={() => toggle(exclude, setExclude, t.tag)}
                    className={cn(
                      "h-8 rounded-full border px-3 text-xs font-semibold",
                      exclude.includes(t.tag)
                        ? "border-danger bg-danger-soft text-danger"
                        : "border-line bg-white text-ink-soft hover:border-ink/30",
                    )}
                  >
                    {exclude.includes(t.tag) ? "Not " : ""}
                    {t.tag}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </Card>

      <div className="sticky bottom-16 z-10 flex flex-wrap items-center gap-2 rounded-2xl bg-white p-3 shadow-card lg:bottom-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={busy}
          onClick={() => start(async () => void (await save()))}
        >
          <Save className="size-4" /> Save draft
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={busy || sendBlocked}
          onClick={() => setDialog("test")}
        >
          <TestTube2 className="size-4" /> Send a test
        </Button>
        <span className="ml-auto" />
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={busy || sendBlocked}
          onClick={() => setDialog("schedule")}
        >
          <CalendarClock className="size-4" /> Schedule
        </Button>
        <Button
          type="button"
          size="sm"
          disabled={busy || sendBlocked || !count || count.reachable === 0}
          onClick={() => {
            setTyped("");
            setDialog("send");
          }}
        >
          <Send className="size-4" /> Start sending
        </Button>
      </div>

      <Modal
        open={dialog === "test"}
        onClose={() => setDialog(null)}
        busy={busy}
        title="Send a test"
        description="The email as it is now, with [Test] in the subject. Nothing is saved or sent to anyone else."
        footer={
          <>
            <Button type="button" variant="outline" size="sm" onClick={() => setDialog(null)} disabled={busy}>
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={busy || !testTo}
              onClick={() =>
                start(async () => {
                  const r = await sendCampaignTestAction({
                    subject,
                    preheader,
                    bodyHtml: body,
                    to: testTo,
                    asContact: testAs,
                  });
                  if (!r.ok) toast.error(r.message);
                  else {
                    toast.success(r.message);
                    setDialog(null);
                  }
                })
              }
            >
              {busy ? "Sending..." : "Send test"}
            </Button>
          </>
        }
      >
        <div className="grid gap-3">
          <label className="grid content-start gap-1 text-sm font-semibold">
            Send to
            <input type="email" value={testTo} onChange={(e) => setTestTo(e.target.value)} className={adminInput} />
          </label>
          <label className="grid content-start gap-1 text-sm font-semibold">
            Fill in as (optional)
            <input
              type="email"
              value={testAs}
              onChange={(e) => setTestAs(e.target.value)}
              placeholder="A contact's email, to see their name and fields"
              className={adminInput}
            />
          </label>
        </div>
      </Modal>

      <Modal
        open={dialog === "schedule"}
        onClose={() => setDialog(null)}
        busy={busy}
        title="Schedule this campaign"
        description="India time. Who gets it is worked out when it starts, so people you add before then are included."
        footer={
          <>
            <Button type="button" variant="outline" size="sm" onClick={() => setDialog(null)} disabled={busy}>
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={busy || !when}
              onClick={() =>
                start(async () => {
                  const cid = await save(true);
                  if (!cid) return;
                  const r = await scheduleCampaignAction(cid, when);
                  if (!r.ok) return void toast.error(r.message);
                  toast.success(r.message);
                  setDialog(null);
                  router.push(`/admin/mailer/campaigns/${cid}`);
                  router.refresh();
                })
              }
            >
              {busy ? "Scheduling..." : "Schedule"}
            </Button>
          </>
        }
      >
        <label className="grid content-start gap-1 text-sm font-semibold">
          Start sending at
          <input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} className={adminInput} />
        </label>
      </Modal>

      <Modal
        open={dialog === "send"}
        onClose={() => setDialog(null)}
        busy={busy}
        title={`Send to ${count?.reachable.toLocaleString("en-IN")} ${count?.reachable === 1 ? "person" : "people"}?`}
        description={
          <>
            From {ctx.sender.name} &lt;{ctx.sender.email}&gt;. You can stop it part-way, but emails already sent stay
            sent.
          </>
        }
        footer={
          <>
            <Button type="button" variant="outline" size="sm" onClick={() => setDialog(null)} disabled={busy}>
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={
                busy || !count || (count.reachable > CONFIRM_TYPING_ABOVE && typed.trim() !== String(count.reachable))
              }
              onClick={() =>
                start(async () => {
                  const cid = await save(true);
                  if (!cid || !count) return;
                  const r = await startCampaignAction(cid, count.reachable);
                  if (!r.ok) return void toast.error(r.message);
                  toast.success(r.message);
                  setDialog(null);
                  router.push(`/admin/mailer/campaigns/${cid}`);
                  router.refresh();
                })
              }
            >
              {busy ? "Starting..." : "Start sending"}
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-sm">
          <p>
            Emails go out a few at a time between your sending hours, within the warm-up limit (today:{" "}
            {Math.max(0, ctx.capToday - ctx.sentToday)} more of {ctx.capToday}).{" "}
            {days === null
              ? "At the current limits this takes over a month."
              : days === 1
                ? "This should all go out today."
                : `At the current limits this takes about ${days} days.`}
          </p>
          {count && count.reachable > CONFIRM_TYPING_ABOVE && (
            <label className="grid content-start gap-1 font-semibold">
              Type {count.reachable} to confirm
              <input
                inputMode="numeric"
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                className={adminInput}
              />
            </label>
          )}
        </div>
      </Modal>
    </div>
  );
}
