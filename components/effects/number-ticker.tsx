"use client";

import { useEffect, useRef } from "react";

const DURATION_MS = 900;
const format = new Intl.NumberFormat("en-IN");

/**
 * Counts a number up once, when it scrolls into view. Values that are not plain numbers stay as
 * they are, and so does everything that is visible when the page opens or under reduced motion.
 */
export function NumberTicker({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = ref.current;
    const parts = /^(\d{1,3}(?:,\d{3})*|\d+)(\+?)$/.exec(value);
    if (!element || !parts?.[1]) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const target = Number(parts[1].replaceAll(",", ""));
    let frame = 0;
    let below = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry) return;
      below ||= entry.boundingClientRect.top >= window.innerHeight;
      if (!entry.isIntersecting && below) return;
      observer.disconnect();
      if (!below) return;
      const start = performance.now();
      const step = (now: number) => {
        const progress = Math.min(1, (now - start) / DURATION_MS);
        const eased = 1 - (1 - progress) ** 4;
        element.textContent =
          progress === 1 ? value : `${format.format(Math.round(target * eased))}${parts[2]}`;
        if (progress < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      element.textContent = value;
    };
  }, [value]);

  return (
    <>
      <span className="sr-only">{value}</span>
      <span ref={ref} aria-hidden>
        {value}
      </span>
    </>
  );
}
