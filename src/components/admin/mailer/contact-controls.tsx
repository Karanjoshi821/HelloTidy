"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { FileUp, Pencil, Trash2, UserPlus } from "lucide-react";
import { deleteContactsAction, importContactsAction, updateContactAction } from "@/app/admin/mailer-actions";
import { toast } from "@/components/admin/toaster";
import { adminInput, adminSelect, adminTextarea } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/layout";
import { guessColumns, hasHeaderRow, looksLikeEmail, parseCsv, parsePasted, splitTags } from "@/lib/mailer/csv";
import { cn } from "@/lib/utils";
import { Modal } from "./modal";
import { TagInput } from "./tag-input";

const CHUNK = 500;
const MAX_ROWS = 10_000;

type Row = {
  email: string;
  name?: string;
  company?: string;
  city?: string;
  tags?: string[];
  fields?: Record<string, string>;
};
type Totals = { added: number; tagged: number; existing: number; invalid: number };

/** Sends rows in chunks (a server action's body is size-limited) and adds up the results. */
async function importInChunks(
  rows: Row[],
  tags: string[],
  tagExisting: boolean,
  source: "paste" | "import",
  onProgress?: (done: number) => void,
): Promise<Totals> {
  const total = { added: 0, tagged: 0, existing: 0, invalid: 0 };
  for (let i = 0; i < rows.length; i += CHUNK) {
    const r = await importContactsAction({ rows: rows.slice(i, i + CHUNK), tags, tagExisting, source });
    if (!r.ok) throw new Error(r.message);
    total.added += r.added;
    total.tagged += r.tagged;
    total.existing += r.existing;
    total.invalid += r.invalid;
    onProgress?.(Math.min(rows.length, i + CHUNK));
  }
  return total;
}

function summary(t: Totals) {
  const bits = [`${t.added} added`];
  if (t.existing) bits.push(`${t.existing} already on the list${t.tagged ? ` (${t.tagged} got the new tags)` : ""}`);
  if (t.invalid) bits.push(`${t.invalid} skipped as invalid`);
  return `${bits.join(", ")}.`;
}

/** Paste a list: one person per line. */
export function AddContactsButton({ tagSuggestions }: { tagSuggestions: string[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [busy, start] = useTransition();
  const parsed = useMemo(() => parsePasted(text), [text]);
  const valid = parsed.filter((p) => looksLikeEmail(p.email));

  return (
    <>
      <Button type="button" size="sm" variant="outline" onClick={() => setOpen(true)}>
        <UserPlus className="size-4" /> Add people
      </Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        busy={busy}
        title="Add people"
        description={
          <>
            One per line: <code>email</code>, <code>Name &lt;email&gt;</code> or <code>Name, email</code>.
          </>
        }
        footer={
          <>
            <Button type="button" variant="outline" size="sm" onClick={() => setOpen(false)} disabled={busy}>
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={busy || valid.length === 0}
              onClick={() =>
                start(async () => {
                  try {
                    const t = await importInChunks(valid, tags, true, "paste");
                    toast.success(summary(t));
                    setOpen(false);
                    setText("");
                    setTags([]);
                    router.refresh();
                  } catch (e) {
                    toast.error(e instanceof Error ? e.message : "Couldn't add them.");
                  }
                })
              }
            >
              {busy ? "Adding..." : `Add ${valid.length || ""}`}
            </Button>
          </>
        }
      >
        <div className="grid gap-3">
          <label className="grid content-start gap-1 text-sm font-semibold">
            People
            <textarea
              rows={7}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={"priya@example.com\nAmit Verma <amit@example.com>"}
              className={adminTextarea}
            />
            {text && (
              <span className="text-xs font-normal text-muted">
                {valid.length} valid
                {parsed.length - valid.length ? `, ${parsed.length - valid.length} not an email address (skipped)` : ""}
              </span>
            )}
          </label>
          <div className="grid content-start gap-1 text-sm font-semibold">
            <label htmlFor="add-tags">Tags</label>
            <TagInput id="add-tags" value={tags} onChange={setTags} suggestions={tagSuggestions} />
          </div>
        </div>
      </Modal>
    </>
  );
}

type Cols = { email: number; name: number | null; company: number | null; city: number | null; tags: number | null };

/** Import a CSV: pick the file, check the columns, tag, import. */
export function ImportCsvButton({ tagSuggestions }: { tagSuggestions: string[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [fileName, setFileName] = useState("");
  const [grid, setGrid] = useState<string[][]>([]);
  const [header, setHeader] = useState(true);
  const [cols, setCols] = useState<Cols>({ email: 0, name: null, company: null, city: null, tags: null });
  const [tags, setTags] = useState<string[]>([]);
  const [tagExisting, setTagExisting] = useState(true);
  const [progress, setProgress] = useState(0);
  const [busy, start] = useTransition();

  const head = useMemo(
    () => (header ? (grid[0] ?? []) : (grid[0] ?? []).map((_, i) => `Column ${i + 1}`)),
    [grid, header],
  );
  const body = useMemo(() => (header ? grid.slice(1) : grid), [grid, header]);
  const rows: Row[] = useMemo(() => {
    const mapped = new Set([cols.email, cols.name, cols.company, cols.city, cols.tags]);
    return body.slice(0, MAX_ROWS).map((r) => {
      const fields: Record<string, string> = {};
      head.forEach((h, i) => {
        if (mapped.has(i)) return;
        if (r[i]) fields[h || `column_${i + 1}`] = r[i];
      });
      const pick = (i: number | null) => (i !== null ? r[i] || undefined : undefined);
      return {
        email: r[cols.email] ?? "",
        name: pick(cols.name),
        company: pick(cols.company),
        city: pick(cols.city),
        tags: cols.tags !== null ? splitTags(r[cols.tags]) : undefined,
        fields: Object.keys(fields).length ? fields : undefined,
      };
    });
  }, [body, head, cols]);
  const valid = rows.filter((r) => looksLikeEmail(r.email));
  const dupes = valid.length - new Set(valid.map((r) => r.email.toLowerCase())).size;

  function reset() {
    setFileName("");
    setGrid([]);
    setTags([]);
    setProgress(0);
  }

  async function onFile(file: File) {
    if (!/\.(csv|txt|tsv)$/i.test(file.name)) {
      toast.error("Save the sheet as CSV first (File, Download, CSV in Google Sheets; Save As, CSV in Excel).");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      toast.error("That file is over 15 MB. Split it into smaller files.");
      return;
    }
    const g = parseCsv(await file.text());
    if (g.length === 0) {
      toast.error("That file is empty.");
      return;
    }
    const h = hasHeaderRow(g);
    setFileName(file.name);
    setGrid(g);
    setHeader(h);
    setCols(guessColumns(h ? g[0] : g[0].map((_, i) => `Column ${i + 1}`), (h ? g.slice(1) : g).slice(0, 25)));
  }

  const select = (key: keyof Cols, label: string, allowNone: boolean) => (
    <label className="grid content-start gap-1 text-sm font-semibold">
      {label}
      <select
        value={cols[key] === null ? "" : String(cols[key])}
        onChange={(e) =>
          setCols((c) => ({ ...c, [key]: e.target.value === "" ? (allowNone ? null : 0) : Number(e.target.value) }))
        }
        className={adminSelect}
      >
        {allowNone && <option value="">(none)</option>}
        {head.map((h, i) => (
          <option key={i} value={i}>
            {h || `Column ${i + 1}`}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <>
      <Button type="button" size="sm" onClick={() => setOpen(true)}>
        <FileUp className="size-4" /> Import CSV
      </Button>
      <Modal
        open={open}
        onClose={() => {
          setOpen(false);
          reset();
        }}
        busy={busy}
        wide
        title="Import contacts from a CSV"
        description={
          <>
            Save or download the sheet as CSV. Up to {MAX_ROWS.toLocaleString("en-IN")} rows at a time. Extra columns
            become merge fields, like <code>{"{{area}}"}</code>.
          </>
        }
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => (grid.length ? reset() : setOpen(false))}
              disabled={busy}
            >
              {grid.length ? "Choose another file" : "Cancel"}
            </Button>
            {grid.length > 0 && (
              <Button
                type="button"
                size="sm"
                disabled={busy || valid.length === 0}
                onClick={() =>
                  start(async () => {
                    try {
                      const t = await importInChunks(valid, tags, tagExisting, "import", setProgress);
                      toast.success(summary(t));
                      setOpen(false);
                      reset();
                    } catch (e) {
                      toast.error(e instanceof Error ? e.message : "The import stopped.");
                    }
                    router.refresh();
                  })
                }
              >
                {busy ? "Importing..." : `Import ${valid.length.toLocaleString("en-IN")}`}
              </Button>
            )}
          </>
        }
      >
        {grid.length === 0 ? (
          <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line px-6 py-10 text-center hover:border-ink/30">
            <FileUp className="size-6 text-muted" />
            <span className="text-sm font-semibold">Choose a CSV file</span>
            <span className="text-xs text-muted">It&apos;s read here in your browser; only the contacts are sent.</span>
            <input
              type="file"
              accept=".csv,.tsv,.txt,text/csv"
              className="sr-only"
              onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
            />
          </label>
        ) : (
          <div className="space-y-4">
            <p className="text-sm">
              <span className="font-semibold">{fileName}</span>{" "}
              <span className="text-muted">
                · {body.length.toLocaleString("en-IN")} rows
                {body.length > MAX_ROWS ? ` (only the first ${MAX_ROWS.toLocaleString("en-IN")} are imported)` : ""}
              </span>
            </p>
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={header}
                onChange={(e) => setHeader(e.target.checked)}
                className="size-5 accent-brand"
              />
              The first row is column names
            </label>
            <div className="grid gap-3 sm:grid-cols-3">
              {select("email", "Email column", false)}
              {select("name", "Name column", true)}
              {select("company", "Company column", true)}
              {select("city", "City column", true)}
              {select("tags", "Tags column", true)}
            </div>
            <div className="overflow-x-auto rounded-xl border border-line">
              <table className="w-full text-left text-xs">
                <thead className="bg-surface">
                  <tr>
                    {["Email", "Name", "Company", "City", "Tags", "Other fields"].map((h) => (
                      <th key={h} className="px-3 py-2 font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rows.slice(0, 5).map((r, i) => (
                    <tr key={i}>
                      <td className={cn("px-3 py-2", !looksLikeEmail(r.email) && "text-danger")}>
                        {r.email || "(empty)"}
                      </td>
                      <td className="px-3 py-2">{r.name}</td>
                      <td className="px-3 py-2">{r.company}</td>
                      <td className="px-3 py-2">{r.city}</td>
                      <td className="px-3 py-2">{r.tags?.join(", ")}</td>
                      <td className="px-3 py-2 text-muted">
                        {r.fields
                          ? Object.entries(r.fields)
                              .map(([k, v]) => `${k}: ${v}`)
                              .join(" · ")
                              .slice(0, 80)
                          : ""}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-muted">
              {valid.length.toLocaleString("en-IN")} with a valid email
              {rows.length - valid.length
                ? `, ${(rows.length - valid.length).toLocaleString("en-IN")} without one (skipped)`
                : ""}
              {dupes ? `, ${dupes} repeated in the file (added once)` : ""}.
            </p>
            <div className="grid content-start gap-1 text-sm font-semibold">
              <label htmlFor="import-tags">Tag everyone in this file</label>
              <TagInput
                id="import-tags"
                value={tags}
                onChange={setTags}
                suggestions={tagSuggestions}
                placeholder="e.g. salons-noida"
              />
            </div>
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={tagExisting}
                onChange={(e) => setTagExisting(e.target.checked)}
                className="size-5 accent-brand"
              />
              Also add these tags to people already in your contacts
            </label>
            {busy && (
              <p className="text-sm" role="status">
                Importing... {progress.toLocaleString("en-IN")} of {valid.length.toLocaleString("en-IN")}
              </p>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}

export interface ContactRowView {
  id: string;
  email: string;
  name: string | null;
  company: string | null;
  city: string | null;
  tags: string[];
  fieldCount: number;
  suppressed: string | null;
}

const SUPPRESSED_LABEL: Record<string, string> = {
  unsubscribed: "Unsubscribed",
  bounced: "Bounced",
  complained: "Marked as spam",
  manual: "Do not email",
};

function EditContact({ contact, tagSuggestions }: { contact: ContactRowView; tagSuggestions: string[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(contact.name ?? "");
  const [company, setCompany] = useState(contact.company ?? "");
  const [city, setCity] = useState(contact.city ?? "");
  const [tags, setTags] = useState(contact.tags);
  const [busy, start] = useTransition();

  function save() {
    start(async () => {
      const r = await updateContactAction({ id: contact.id, name, company, city, tags });
      if (!r.ok) return void toast.error(r.message);
      toast.success(r.message);
      setOpen(false);
      router.refresh();
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="grid size-9 place-items-center rounded-full text-ink-soft hover:bg-surface hover:text-ink"
        aria-label={`Edit ${contact.email}`}
      >
        <Pencil className="size-4" />
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        busy={busy}
        title={contact.email}
        footer={
          <>
            <Button type="button" variant="outline" size="sm" onClick={() => setOpen(false)} disabled={busy}>
              Cancel
            </Button>
            <Button type="button" size="sm" disabled={busy} onClick={save}>
              {busy ? "Saving..." : "Save"}
            </Button>
          </>
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid content-start gap-1 text-sm font-semibold">
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={200} className={adminInput} />
          </label>
          <label className="grid content-start gap-1 text-sm font-semibold">
            Company
            <input
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              maxLength={200}
              className={adminInput}
            />
          </label>
          <label className="grid content-start gap-1 text-sm font-semibold">
            City
            <input value={city} onChange={(e) => setCity(e.target.value)} maxLength={100} className={adminInput} />
          </label>
          <div className="grid content-start gap-1 text-sm font-semibold sm:col-span-2">
            <label htmlFor={`tags-${contact.id}`}>Tags</label>
            <TagInput id={`tags-${contact.id}`} value={tags} onChange={setTags} suggestions={tagSuggestions} />
          </div>
        </div>
      </Modal>
    </>
  );
}

/** The contacts on this page, with checkboxes for deleting, and an edit button each. */
export function ContactsTable({ contacts, tagSuggestions }: { contacts: ContactRowView[]; tagSuggestions: string[] }) {
  const router = useRouter();
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [confirm, setConfirm] = useState(false);
  const [busy, start] = useTransition();
  const ids = contacts.map((c) => c.id);
  const all = ids.length > 0 && ids.every((i) => sel.has(i));
  const toggle = (id: string) =>
    setSel((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  return (
    <>
      {sel.size > 0 && (
        <div className="flex items-center justify-between gap-3 border-b border-line bg-surface/60 px-4 py-2 text-sm sm:px-5">
          <span className="font-semibold">{sel.size} selected</span>
          <Button type="button" size="sm" variant="outline" onClick={() => setConfirm(true)}>
            <Trash2 className="size-4" /> Delete
          </Button>
        </div>
      )}
      <ul className="divide-y divide-line">
        <li className="flex items-center gap-3 px-4 py-2 text-xs font-semibold text-muted sm:px-5">
          <input
            type="checkbox"
            aria-label="Select all on this page"
            checked={all}
            onChange={() => setSel(all ? new Set() : new Set(ids))}
            className="size-4 accent-brand"
          />
          Select all on this page
        </li>
        {contacts.map((c) => (
          <li key={c.id} className="flex items-start gap-3 px-4 py-3 sm:px-5">
            <input
              type="checkbox"
              aria-label={`Select ${c.email}`}
              checked={sel.has(c.id)}
              onChange={() => toggle(c.id)}
              className="mt-1 size-4 accent-brand"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold break-all">{c.email}</span>
                {c.suppressed && <Badge tone="danger">{SUPPRESSED_LABEL[c.suppressed] ?? c.suppressed}</Badge>}
              </div>
              <div className="text-xs text-muted">
                {[c.name, c.company, c.city].filter(Boolean).join(" · ") || "No name"}
                {c.fieldCount ? ` · ${c.fieldCount} extra field${c.fieldCount === 1 ? "" : "s"}` : ""}
              </div>
              {c.tags.length > 0 && (
                <div className="mt-1 flex flex-wrap gap-1">
                  {c.tags.map((t) => (
                    <span key={t} className="rounded-md bg-surface px-1.5 py-0.5 text-xs font-medium text-ink-soft">
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <EditContact
              key={`${c.id}-${c.tags.join(",")}-${c.name}-${c.company}-${c.city}`}
              contact={c}
              tagSuggestions={tagSuggestions}
            />
          </li>
        ))}
      </ul>
      <Modal
        open={confirm}
        onClose={() => setConfirm(false)}
        busy={busy}
        title={`Delete ${sel.size} contact${sel.size === 1 ? "" : "s"}?`}
        description="They're removed from your list. Past campaign logs keep their address. To make sure someone is never emailed again, add them to Do-not-email instead."
        footer={
          <>
            <Button type="button" variant="outline" size="sm" onClick={() => setConfirm(false)} disabled={busy}>
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              disabled={busy}
              onClick={() =>
                start(async () => {
                  const r = await deleteContactsAction([...sel]);
                  if (!r.ok) return void toast.error(r.message);
                  toast.success(r.message);
                  setConfirm(false);
                  setSel(new Set());
                  router.refresh();
                })
              }
            >
              {busy ? "Deleting..." : "Delete"}
            </Button>
          </>
        }
      />
    </>
  );
}
