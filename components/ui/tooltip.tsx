"use client";

import { type ReactNode, useEffect, useState } from "react";

import { cn } from "@/lib/cn";

/**
 * A small label on hover and focus. It only repeats or adds detail for sighted readers, so it is
 * hidden from screen readers. The thing it describes must have its own name.
 */
export function Tooltip({
  content,
  children,
  align = "start",
  className,
}: {
  content: ReactNode;
  children: ReactNode;
  align?: "start" | "center" | "end";
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [open]);

  return (
    <span
      className={cn("relative inline-flex max-w-full", className)}
      onPointerEnter={(event) => event.pointerType === "mouse" && setOpen(true)}
      onPointerLeave={() => setOpen(false)}
      onFocus={(event) => event.target.matches(":focus-visible") && setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {children}
      {open && (
        <span
          aria-hidden
          className={cn(
            "absolute bottom-full z-50 pb-2",
            align === "start" && "left-0",
            align === "center" && "left-1/2 -translate-x-1/2",
            align === "end" && "right-0",
          )}
        >
          <span className="block w-max max-w-[min(20rem,75vw)] animate-fade rounded-sm border border-line-strong bg-surface-3 px-2.5 py-1.5 text-left font-sans text-[0.8125rem] leading-5 tracking-normal text-ink normal-case shadow-float">
            {content}
          </span>
        </span>
      )}
    </span>
  );
}
