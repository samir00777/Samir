"use client";

import { type PointerEvent, type ReactNode, useRef } from "react";

const REACH_PX = 6;

/** Pulls its child up to 6 px towards a mouse pointer. */
export function Magnet({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);

  const move = (event: PointerEvent) => {
    const element = ref.current;
    if (!element || event.pointerType !== "mouse") return;
    const box = element.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width - 0.5) * 2 * REACH_PX;
    const y = ((event.clientY - box.top) / box.height - 0.5) * 2 * REACH_PX;
    element.style.setProperty("--pull", `${x.toFixed(1)}px ${y.toFixed(1)}px`);
  };
  const release = () => ref.current?.style.setProperty("--pull", "0px 0px");

  return (
    <span ref={ref} onPointerMove={move} onPointerLeave={release} className="inline-flex">
      <span className="inline-flex transition-[translate] duration-(--dur-medium) ease-enter motion-safe:translate-(--pull,0px)">
        {children}
      </span>
    </span>
  );
}
