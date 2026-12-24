"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Fades in every `[data-reveal]` element once, when 15% of it is visible. Only elements that are
 * still below the fold are hidden first, so nothing flashes and nothing depends on JavaScript.
 * The observer reports every position once at the start. Asking each element instead would make
 * the browser lay out the page again and again.
 */
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, boundingClientRect: box, target } of entries) {
          const element = target as HTMLElement;
          const waiting = element.dataset.reveal === "waiting";
          if (waiting && isIntersecting) element.dataset.reveal = "shown";
          else if (box.top >= window.innerHeight) element.dataset.reveal = "waiting";
          else if (waiting) element.dataset.reveal = "";
          if (element.dataset.reveal !== "waiting") observer.unobserve(element);
        }
      },
      { threshold: 0.15 },
    );
    // "waiting" is included because this effect can run again before an element was shown.
    const pending = '[data-reveal=""], [data-reveal="waiting"]';
    for (const element of document.querySelectorAll(pending)) observer.observe(element);
    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
