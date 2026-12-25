"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Fades in every `[data-reveal]` element once, when its first 80 pixels are visible. A share of its
 * height would never be reached by a tall element on a short screen. Only elements that are still
 * below the fold are hidden first, so nothing flashes and nothing depends on JavaScript.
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
      { rootMargin: "0px 0px -80px 0px" },
    );
    // "waiting" is included because this effect can run again before an element was shown.
    const pending = '[data-reveal=""], [data-reveal="waiting"]';
    for (const element of document.querySelectorAll(pending)) observer.observe(element);
    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
