"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Monogram } from "@/components/ui/monogram";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/cn";
import type { EmailParts } from "@/lib/email";
import { isActive, type NavItem } from "@/lib/site";

import { MobileMenu } from "./mobile-menu";
import { PaletteButton } from "./palette-button";
import { RecruiterToggle } from "./recruiter-toggle";

const SOLID_AFTER_PX = 24;
const HIDE_AFTER_PX = 160;

export interface NavbarProps {
  name: string;
  items: NavItem[];
  email: EmailParts;
  resume: string;
}

/** Sticky. Hides while the reader scrolls down and returns when they scroll up. */
export function Navbar({ name, items, email, resume }: NavbarProps) {
  const pathname = usePathname();
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = Math.max(0, window.scrollY);
      setSolid(y > SOLID_AFTER_PX);
      if (Math.abs(y - lastY.current) < 8) return;
      setHidden(y > lastY.current && y > HIDE_AFTER_PX);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      data-hidden={hidden || undefined}
      className={cn(
        "sticky top-0 z-50 border-b transition-[translate,background-color,border-color] duration-(--dur-medium) ease-standard focus-within:translate-y-0 data-hidden:not-focus-within:-translate-y-full print:hidden",
        solid
          ? "border-line bg-[color-mix(in_srgb,var(--bg)_82%,transparent)] backdrop-blur-md"
          : "border-transparent",
      )}
    >
      <div className="container-site flex h-16 items-center justify-between gap-4 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <Link href="/" className="group/mark flex min-h-11 items-center gap-3 rounded-sm">
          <Monogram />
          <span className="sr-only font-medium lg:not-sr-only">{name}</span>
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {items.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={isActive(pathname, href) ? "page" : undefined}
                  className="group/nav relative flex h-10 items-center rounded-sm px-3 type-small text-muted transition-colors duration-(--dur-micro) hover:text-ink aria-[current=page]:text-ink"
                >
                  {label}
                  <span
                    aria-hidden
                    className="absolute inset-x-3 bottom-1 h-0.5 origin-left scale-x-0 bg-(image:--python-line) transition-transform duration-(--dur-medium) ease-standard group-aria-[current=page]/nav:scale-x-100"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2 lg:justify-end">
          <RecruiterToggle />
          <div className="hidden items-center gap-1 md:flex">
            <span className="hidden lg:block">
              <PaletteButton />
            </span>
            <ThemeToggle />
          </div>
          <MobileMenu items={items} email={email} resume={resume} />
        </div>
      </div>
    </header>
  );
}
