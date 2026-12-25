"use client";

import { Download, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";

import { ButtonLink, IconButton } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { CopyEmail } from "@/components/ui/email";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import type { EmailParts } from "@/lib/email";
import { isActive, type NavItem } from "@/lib/site";

const SWIPE_PX = 90;

/** The phone menu: a full screen of large links. Closes on Esc, a link, or a swipe down. */
export function MobileMenu({
  items,
  email,
  resume,
}: {
  items: NavItem[];
  email: EmailParts;
  resume: string;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const touchStart = useRef<number | null>(null);
  const close = () => setOpen(false);

  return (
    <div className="md:hidden">
      <IconButton
        label="Open menu"
        size="lg"
        className="-mr-3"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={(event) => {
          event.currentTarget.focus();
          setOpen(true);
        }}
      >
        <Menu aria-hidden className="size-6" strokeWidth={1.5} />
      </IconButton>
      <Dialog open={open} onClose={close} label="Menu" placement="sheet">
        <div
          className="flex min-h-full flex-col px-5 pb-8"
          onTouchStart={(event) => {
            touchStart.current = event.touches[0]?.clientY ?? null;
          }}
          onTouchEnd={(event) => {
            const end = event.changedTouches[0]?.clientY;
            const start = touchStart.current;
            const atTop = (event.currentTarget.parentElement?.scrollTop ?? 0) <= 0;
            if (atTop && start !== null && end !== undefined && end - start > SWIPE_PX) close();
          }}
        >
          <div className="flex h-16 items-center justify-end">
            <IconButton label="Close menu" size="lg" className="-mr-3" onClick={close}>
              <X aria-hidden className="size-6" strokeWidth={1.5} />
            </IconButton>
          </div>
          <nav aria-label="Menu" className="flex-1 py-6">
            <ul className="flex flex-col gap-2">
              {[{ href: "/", label: "Home" }, ...items].map(({ href, label }, index) => (
                <li
                  key={href}
                  className="animate-pop"
                  style={{ animationDelay: `${40 + index * 50}ms` }}
                >
                  <Link
                    href={href}
                    onClick={close}
                    aria-current={isActive(pathname, href) ? "page" : undefined}
                    className="flex min-h-14 items-center font-display text-[2.5rem] leading-none font-semibold tracking-[-0.03em] text-ink aria-[current=page]:text-yellow-text"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex flex-col gap-3 border-t border-line pt-6">
            <ButtonLink href={resume} variant="primary" size="lg" download>
              <Download aria-hidden className="size-5" strokeWidth={1.5} />
              Download résumé
            </ButtonLink>
            <div className="flex items-center justify-between gap-2">
              <CopyEmail email={email} size="md" className="-ml-4 min-w-0 shrink!" />
              <ThemeToggle />
            </div>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
