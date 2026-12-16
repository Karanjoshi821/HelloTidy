"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * One column of a two-column admin page. On wide screens the shorter column
 * scrolls with the page until its end is in view, then stays put while the
 * longer one keeps scrolling. A column that fits the screen sticks to the top.
 */
export function StickyColumn({
  className,
  children,
  gap = 32,
}: {
  className?: string;
  children: ReactNode;
  /** Space kept above or below the column while it is stuck, in px. */
  gap?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState<number>();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setTop(Math.min(gap, window.innerHeight - el.offsetHeight - gap));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [gap]);

  return (
    <div ref={ref} className={cn(className, "lg:sticky lg:self-start")} style={top === undefined ? undefined : { top }}>
      {children}
    </div>
  );
}
