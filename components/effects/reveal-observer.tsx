"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Fades in every `[data-reveal]` element once, when 15% of it is visible. Only elements that are
 * still below the fold are hidden first, so nothing flashes and nothing depends on JavaScript.
 */
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          (target as HTMLElement).dataset.reveal = "shown";
          observer.unobserve(target);
        }
      },
      { threshold: 0.15 },
    );
    // "waiting" is included because this effect can run again before an element was shown.
    const pending = '[data-reveal=""], [data-reveal="waiting"]';
    for (const element of document.querySelectorAll<HTMLElement>(pending)) {
      if (element.getBoundingClientRect().top < window.innerHeight) {
        element.dataset.reveal = "";
        continue;
      }
      element.dataset.reveal = "waiting";
      observer.observe(element);
    }
    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
