"use client";

import { useTheme } from "next-themes";
import { useId } from "react";
import { flushSync } from "react-dom";

import { IconButton } from "./button";

/** Switches the theme. The new one spreads from the toggle where the browser supports it. */
export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const maskId = useId();

  const toggle = (event: React.MouseEvent<HTMLButtonElement>) => {
    const next = resolvedTheme === "light" ? "dark" : "light";
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still || typeof document.startViewTransition !== "function") {
      setTheme(next);
      return;
    }
    const box = event.currentTarget.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const root = document.documentElement;
    root.dataset.themeChange = "";
    const transition = document.startViewTransition(() => flushSync(() => setTheme(next)));
    transition.ready
      .then(() =>
        root.animate(
          {
            clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`],
          },
          {
            duration: 400,
            easing: "cubic-bezier(0.2, 0, 0, 1)",
            pseudoElement: "::view-transition-new(root)",
          },
        ),
      )
      .catch(() => undefined);
    void transition.finished.finally(() => delete root.dataset.themeChange);
  };

  return (
    <IconButton label="Switch between dark and light theme" onClick={toggle} className={className}>
      <svg aria-hidden viewBox="0 0 24 24" className="theme-icon size-5" fill="none">
        <mask id={maskId}>
          <rect width="24" height="24" fill="#fff" />
          <circle className="theme-icon-cut" cx="24" cy="4" r="7" fill="#000" />
        </mask>
        <circle
          className="theme-icon-disc"
          cx="12"
          cy="12"
          r="8"
          fill="currentColor"
          mask={`url(#${maskId})`}
        />
        <g
          className="theme-icon-rays"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        >
          <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </g>
      </svg>
    </IconButton>
  );
}
