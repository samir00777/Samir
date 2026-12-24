"use client";

import { type PointerEvent, type ReactNode, useRef } from "react";

import { cn } from "@/lib/cn";

/** A soft light that follows the mouse inside a card. */
export function PointerLight({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  const move = (event: PointerEvent) => {
    const element = ref.current;
    if (!element || event.pointerType !== "mouse") return;
    const box = element.getBoundingClientRect();
    element.style.setProperty("--x", `${event.clientX - box.left}px`);
    element.style.setProperty("--y", `${event.clientY - box.top}px`);
  };

  return (
    <div ref={ref} onPointerMove={move} className={cn("group/light relative", className)}>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[radial-gradient(22rem_circle_at_var(--x,50%)_var(--y,0%),color-mix(in_srgb,var(--link)_9%,transparent),transparent_70%)] opacity-0 transition-opacity duration-(--dur-medium) motion-safe:group-hover/light:opacity-100"
      />
      {children}
    </div>
  );
}
