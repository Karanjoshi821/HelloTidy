"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bold,
  Code2,
  Heading2,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Monitor,
  MousePointerClick,
  RemoveFormatting,
  Smartphone,
  Type,
} from "lucide-react";
import { adminInput, adminSelect } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { BUILT_IN_FIELDS, FIELD_LABELS, SAMPLE_VARS, escapeHtml, mergeText } from "@/lib/mailer/merge";
import { renderEmail, type MailerBrand, type MailerFooter } from "@/lib/mailer/render";
import { cn } from "@/lib/utils";
import { Modal } from "./modal";

/*
 * The email body editor. "Editor" is a simple rich-text box (the browser's
 * contentEditable); "HTML" edits the same HTML directly. Both write one HTML
 * string. The preview renders exactly what the sender sends, in a sandboxed
 * frame, with sample values for merge fields.
 */

function ToolButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onMouseDown={(e) => e.preventDefault()} // keep the editor's selection
      onClick={onClick}
      className="grid size-9 place-items-center rounded-lg text-ink-soft hover:bg-surface hover:text-ink"
    >
      {children}
    </button>
  );
}

const fieldToken = (f: string) => (f === "first_name" ? "{{first_name|there}}" : `{{${f}}}`);

type Insert = null | "link" | "button" | "image";

export function EmailEditor({
  value,
  onChange,
  fields,
  subject,
  preheader,
  brand,
  footer,
}: {
  value: string;
  onChange: (html: string) => void;
  fields: string[];
  subject: string;
  preheader: string;
  brand: MailerBrand;
  footer: MailerFooter;
}) {
  const [mode, setMode] = useState<"rich" | "html">("rich");
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const editor = useRef<HTMLDivElement>(null);
  const saved = useRef<Range | null>(null);
  const [insert, setInsert] = useState<Insert>(null);
  const [url, setUrl] = useState("https://");
  const [label, setLabel] = useState("");

  // Load the HTML into the rich editor when it opens, or when it's replaced from outside.
  useEffect(() => {
    const el = editor.current;
    if (mode === "rich" && el && el.innerHTML !== value) el.innerHTML = value;
  }, [mode, value]);

  const sync = () => editor.current && onChange(editor.current.innerHTML);

  function keepSelection() {
    const sel = window.getSelection();
    if (sel && sel.rangeCount && editor.current?.contains(sel.anchorNode))
      saved.current = sel.getRangeAt(0).cloneRange();
  }
  function restoreSelection() {
    const el = editor.current;
    if (!el) return;
    el.focus();
    const sel = window.getSelection();
    if (saved.current && sel) {
      sel.removeAllRanges();
      sel.addRange(saved.current);
    }
  }
  function exec(cmd: string, arg?: string) {
    restoreSelection();
    document.execCommand(cmd, false, arg);
    sync();
  }
  function insertHtml(html: string) {
    if (mode === "html") {
      onChange(value + html);
      return;
    }
    exec("insertHTML", html);
  }

  function openInsert(kind: Exclude<Insert, null>) {
    keepSelection();
    setLabel(kind === "link" ? (window.getSelection()?.toString() ?? "") : "");
    setUrl("https://");
    setInsert(kind);
  }

  const allFields = useMemo(
    () => [...BUILT_IN_FIELDS, ...fields.filter((f) => !(BUILT_IN_FIELDS as readonly string[]).includes(f))],
    [fields],
  );

  const preview = useMemo(() => {
    const vars = { ...Object.fromEntries(fields.map((f) => [f, `[${f}]`])), ...SAMPLE_VARS };
    return {
      ...renderEmail({
        subject,
        preheader,
        bodyHtml: value || "<p style='color:#999'>Your email appears here.</p>",
        vars,
        brand,
        footer,
        unsubscribeUrl: "#unsubscribe",
      }),
      preheader: preheader ? mergeText(preheader, vars) : "",
    };
  }, [subject, preheader, value, fields, brand, footer]);

  const validUrl =
    insert === "image" ? /^https:\/\/\S+$/.test(url.trim()) : /^(https?:\/\/|mailto:)\S+$/.test(url.trim());

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <div className="min-w-0 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-full bg-surface p-1 text-sm" role="tablist" aria-label="Editor mode">
            {(["rich", "html"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                onClick={() => setMode(m)}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-full px-3 font-semibold",
                  mode === m ? "bg-white shadow-card" : "text-muted",
                )}
              >
                {m === "rich" ? <Type className="size-3.5" /> : <Code2 className="size-3.5" />}
                {m === "rich" ? "Editor" : "HTML"}
              </button>
            ))}
          </div>
          <select
            aria-label="Insert a merge field"
            value=""
            onChange={(e) => {
              if (e.target.value) insertHtml(fieldToken(e.target.value));
            }}
            className={cn(adminSelect, "w-auto")}
          >
            <option value="">Insert field...</option>
            {allFields.map((f) => (
              <option key={f} value={f}>
                {FIELD_LABELS[f] ?? f} {fieldToken(f)}
              </option>
            ))}
          </select>
        </div>

        {mode === "rich" ? (
          <div className="overflow-hidden rounded-xl border border-line bg-white">
            <div className="flex flex-wrap items-center gap-0.5 border-b border-line bg-surface/60 px-1.5 py-1">
              <ToolButton label="Bold" onClick={() => exec("bold")}>
                <Bold className="size-4" />
              </ToolButton>
              <ToolButton label="Italic" onClick={() => exec("italic")}>
                <Italic className="size-4" />
              </ToolButton>
              <ToolButton label="Heading" onClick={() => exec("formatBlock", "<h2>")}>
                <Heading2 className="size-4" />
              </ToolButton>
              <ToolButton label="Paragraph" onClick={() => exec("formatBlock", "<p>")}>
                <Type className="size-4" />
              </ToolButton>
              <ToolButton label="Bulleted list" onClick={() => exec("insertUnorderedList")}>
                <List className="size-4" />
              </ToolButton>
              <ToolButton label="Numbered list" onClick={() => exec("insertOrderedList")}>
                <ListOrdered className="size-4" />
              </ToolButton>
              <ToolButton label="Link" onClick={() => openInsert("link")}>
                <Link2 className="size-4" />
              </ToolButton>
              <ToolButton label="Button" onClick={() => openInsert("button")}>
                <MousePointerClick className="size-4" />
              </ToolButton>
              <ToolButton label="Image" onClick={() => openInsert("image")}>
                <ImagePlus className="size-4" />
              </ToolButton>
              <ToolButton
                label="Divider"
                onClick={() => insertHtml('<hr style="border:none;border-top:1px solid #e3e9e5;margin:24px 0">')}
              >
                <Minus className="size-4" />
              </ToolButton>
              <ToolButton label="Clear formatting" onClick={() => exec("removeFormat")}>
                <RemoveFormatting className="size-4" />
              </ToolButton>
            </div>
            <div
              ref={editor}
              role="textbox"
              aria-multiline="true"
              aria-label="Email body"
              contentEditable
              suppressContentEditableWarning
              onInput={sync}
              onBlur={() => {
                keepSelection();
                sync();
              }}
              onKeyUp={keepSelection}
              onMouseUp={keepSelection}
              onPaste={(e) => {
                // Paste as plain text: formatting from Word or web pages breaks in email.
                e.preventDefault();
                document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
                sync();
              }}
              className="min-h-80 px-5 py-4 text-base leading-relaxed outline-none sm:text-[15px] [&_a]:text-brand [&_a]:underline [&_h2]:mt-4 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-bold [&_hr]:my-5 [&_img]:max-w-full [&_img]:rounded [&_li]:ml-5 [&_ol]:list-decimal [&_p]:mb-3 [&_ul]:list-disc"
            />
          </div>
        ) : (
          <textarea
            aria-label="Email HTML"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            spellCheck={false}
            className="block min-h-[22rem] w-full rounded-xl border border-line bg-white p-4 font-mono text-[13px] leading-relaxed outline-none focus:border-brand"
          />
        )}
        <p className="text-xs text-muted">
          Fields like <code>{"{{first_name|there}}"}</code> are filled in for each person; the part after | is used when
          they have no value. The logo, footer and unsubscribe link are added for you.
        </p>
      </div>

      <div className="min-w-0 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold tracking-wider text-muted uppercase">Preview</span>
          <div className="inline-flex rounded-full bg-surface p-1" role="tablist" aria-label="Preview size">
            {(["desktop", "mobile"] as const).map((d) => (
              <button
                key={d}
                type="button"
                role="tab"
                aria-selected={device === d}
                aria-label={d === "desktop" ? "Desktop" : "Phone"}
                onClick={() => setDevice(d)}
                className={cn(
                  "grid h-8 w-9 place-items-center rounded-full",
                  device === d ? "bg-white shadow-card" : "text-muted",
                )}
              >
                {d === "desktop" ? <Monitor className="size-4" /> : <Smartphone className="size-4" />}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-hidden rounded-xl border border-line bg-surface">
          <div className="space-y-0.5 border-b border-line bg-white px-4 py-3 text-sm">
            <div className="truncate">
              <span className="text-muted">Subject: </span>
              <span className="font-semibold">{preview.subject || "(no subject)"}</span>
            </div>
            {preview.preheader && <div className="truncate text-xs text-muted">{preview.preheader}</div>}
          </div>
          <div className="flex justify-center p-3">
            <iframe
              title="Email preview"
              sandbox=""
              srcDoc={preview.html}
              className={cn(
                "h-[34rem] rounded-lg border border-line bg-white",
                device === "desktop" ? "w-full" : "w-[375px] max-w-full",
              )}
            />
          </div>
        </div>
        <p className="text-xs text-muted">
          Sample values: {SAMPLE_VARS.name}, {SAMPLE_VARS.company}, {SAMPLE_VARS.city}. Extra fields show as [field].
        </p>
      </div>

      <Modal
        open={insert !== null}
        onClose={() => setInsert(null)}
        title={insert === "button" ? "Add a button" : insert === "image" ? "Add an image" : "Add a link"}
        description={
          insert === "image"
            ? "Paste the link of an image already online (it must start with https://). Keep it under 600 px wide."
            : undefined
        }
        footer={
          <>
            <Button type="button" variant="outline" size="sm" onClick={() => setInsert(null)}>
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={!validUrl || (insert !== "image" && !label.trim())}
              onClick={() => {
                const href = escapeHtml(url.trim());
                const text = escapeHtml(label.trim());
                const html =
                  insert === "button"
                    ? `<p><a href="${href}" style="display:inline-block;background:#0f7a3c;color:#ffffff;padding:13px 26px;border-radius:999px;text-decoration:none;font-weight:700;">${text}</a></p>`
                    : insert === "image"
                      ? `<p><img src="${href}" alt="${text}" width="536"></p>`
                      : `<a href="${href}">${text}</a>`;
                setInsert(null);
                // Let the pop-up close and focus return before inserting.
                setTimeout(() => insertHtml(html), 0);
              }}
            >
              Add
            </Button>
          </>
        }
      >
        <div className="grid gap-3">
          <label className="grid content-start gap-1 text-sm font-semibold">
            {insert === "image" ? "Image link" : "Link"}
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://hellotidy.in"
              className={adminInput}
            />
          </label>
          <label className="grid content-start gap-1 text-sm font-semibold">
            {insert === "image" ? "Description (for people who can't see images)" : "Text"}
            <input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder={
                insert === "button"
                  ? "See bulk prices"
                  : insert === "image"
                    ? "Sponge cleaning a wall"
                    : "our price list"
              }
              className={adminInput}
            />
          </label>
        </div>
      </Modal>
    </div>
  );
}
