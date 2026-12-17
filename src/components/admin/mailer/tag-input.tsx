"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { normaliseTag } from "@/lib/mailer/csv";

/** Tags as chips: type and press Enter or comma, or pick one already in use. */
export function TagInput({
  id,
  value,
  onChange,
  suggestions = [],
  placeholder = "Type a tag and press Enter",
}: {
  id?: string;
  value: string[];
  onChange: (tags: string[]) => void;
  suggestions?: string[];
  placeholder?: string;
}) {
  const [text, setText] = useState("");
  const add = (raw: string) => {
    const t = normaliseTag(raw);
    if (t && !value.includes(t)) onChange([...value, t]);
    setText("");
  };
  const rest = suggestions.filter((s) => !value.includes(s)).slice(0, 12);
  return (
    <div className="space-y-2">
      <div className="flex min-h-11 flex-wrap items-center gap-1.5 rounded-xl border border-line bg-white px-2 py-1.5 focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/15 sm:min-h-10">
        {value.map((t) => (
          <span
            key={t}
            className="inline-flex h-7 items-center gap-1 rounded-md bg-surface pr-1 pl-2 text-xs font-semibold"
          >
            {t}
            <button
              type="button"
              aria-label={`Remove ${t}`}
              onClick={() => onChange(value.filter((x) => x !== t))}
              className="rounded p-0.5 hover:bg-line"
            >
              <X className="size-3" />
            </button>
          </span>
        ))}
        <input
          id={id}
          value={text}
          onChange={(e) => {
            const v = e.target.value;
            if (v.endsWith(",")) add(v.slice(0, -1));
            else setText(v);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add(text);
            } else if (e.key === "Backspace" && !text && value.length) onChange(value.slice(0, -1));
          }}
          onBlur={() => text && add(text)}
          placeholder={value.length ? "" : placeholder}
          className="h-8 min-w-24 flex-1 bg-transparent text-base outline-none sm:text-sm"
        />
      </div>
      {rest.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {rest.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onChange([...value, s])}
              className="h-7 rounded-md border border-dashed border-line px-2 text-xs text-muted hover:border-ink/30 hover:text-ink"
            >
              + {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
