"use client";

import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";

/**
 * A GET filter form that leaves empty and default fields out of the URL
 * ("?device=mobile", not "?q=&period=all&device=mobile"). Without JavaScript
 * it submits normally and the page cleans the URL itself.
 */
export function CleanGetForm({
  action,
  defaults = {},
  ...props
}: Omit<ComponentProps<"form">, "action" | "onSubmit"> & {
  action: string;
  /** Field values that mean "no filter", e.g. { per: "50" }. */
  defaults?: Record<string, string>;
}) {
  const router = useRouter();
  return (
    <form
      {...props}
      action={action}
      onSubmit={(event) => {
        event.preventDefault();
        const params = new URLSearchParams();
        for (const [key, value] of new FormData(event.currentTarget)) {
          if (typeof value !== "string") continue;
          const v = value.trim();
          if (v && defaults[key] !== v) params.set(key, v);
        }
        const query = params.toString();
        router.push(query ? `${action}?${query}` : action);
      }}
    />
  );
}
