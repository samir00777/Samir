"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const PAUSE_MS = 60;

/**
 * Sections with `section-later` wait while the page opens. This lays them out one at a time as soon
 * as the page has loaded, so none of the steps is long, and the scroll bar and full-page pictures
 * are right. Without JavaScript the browser does it when the reader comes near.
 */
export function LaterSections() {
  const pathname = usePathname();

  useEffect(() => {
    const waiting = [...document.querySelectorAll<HTMLElement>(".section-later")];
    let timer = 0;
    const next = () => {
      const section = waiting.shift();
      if (!section) return;
      section.style.contentVisibility = "visible";
      timer = window.setTimeout(next, PAUSE_MS);
    };
    if (document.readyState === "complete") next();
    else window.addEventListener("load", next, { once: true });
    return () => {
      window.removeEventListener("load", next);
      window.clearTimeout(timer);
    };
  }, [pathname]);

  return null;
}
