"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";

/**
 * A row in the customer emails list that opens the email, as the customer
 * sees it, in a pop-up. The HTML is fetched when opened and shown in a
 * sandboxed frame (no scripts, links open a new tab).
 */
export function EmailPreview({
  src,
  label,
  subject,
  to,
  children,
}: {
  src: string;
  label: string;
  subject: string;
  to: string;
  children: ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [html, setHtml] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // The page behind stays still while the pop-up is open. The scrollbar's
  // width is kept as padding so the page doesn't jump sideways.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const { overflow, paddingRight } = root.style;
    const scrollbar = window.innerWidth - root.clientWidth;
    root.style.overflow = "hidden";
    if (scrollbar > 0) root.style.paddingRight = `${scrollbar}px`;
    return () => {
      root.style.overflow = overflow;
      root.style.paddingRight = paddingRight;
    };
  }, [open]);

  async function show() {
    setOpen(true);
    if (html) return;
    setError(false);
    try {
      const res = await fetch(src, { cache: "no-store" });
      if (!res.ok) throw new Error(String(res.status));
      setHtml(await res.text());
    } catch {
      setError(true);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={show}
        className="min-w-0 flex-1 rounded-lg text-left hover:opacity-80 focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
        aria-label={`Preview the ${label.toLowerCase()} email`}
      >
        {children}
      </button>
      <dialog
        ref={dialogRef}
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        className="m-auto h-[min(92vh,900px)] w-[min(96vw,720px)] max-w-none overflow-hidden rounded-2xl bg-white p-0 shadow-2xl backdrop:bg-ink/50"
        aria-label={`${label} email preview`}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-start gap-3 border-b border-line px-4 py-3 sm:px-5">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold tracking-wide text-muted uppercase">{label}</p>
              <p className="truncate font-bold" title={subject}>
                {subject}
              </p>
              <p className="truncate text-xs text-muted">To {to}</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="grid size-9 shrink-0 place-items-center rounded-full hover:bg-surface"
              aria-label="Close preview"
            >
              <X className="size-5" />
            </button>
          </div>
          <div className="min-h-0 flex-1 bg-surface">
            {error ? (
              <p className="p-6 text-sm text-danger">Couldn&apos;t load the preview. Close and try again.</p>
            ) : html ? (
              <iframe
                title={`${label} email`}
                srcDoc={html}
                sandbox="allow-popups allow-popups-to-escape-sandbox"
                className="size-full border-0 bg-white"
              />
            ) : (
              <p className="p-6 text-sm text-muted" role="status">
                Loading the email...
              </p>
            )}
          </div>
          <p className="border-t border-line px-4 py-2 text-xs text-muted sm:px-5">
            Built from the order as it is now. Nothing is sent from here.
          </p>
        </div>
      </dialog>
    </>
  );
}
