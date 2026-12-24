"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/cn";

export interface TocItem {
  id: string;
  label: string;
}

/** A table of contents that marks the section being read. */
export function Toc({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.find(({ isIntersecting }) => isIntersecting);
        if (entry) setActive(entry.target.id);
      },
      { rootMargin: "-15% 0px -70% 0px" },
    );
    for (const { id } of items) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [items]);

  return (
    <nav aria-label="On this page">
      <p className="mb-4 type-label text-subtle">On this page</p>
      <ol className="border-l border-line-strong">
        {items.map(({ id, label }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={id === active ? "location" : undefined}
              className={cn(
                "-ml-px block border-l py-1.5 pl-4 type-small transition-colors duration-(--dur-small)",
                id === active
                  ? "border-yellow-text text-ink"
                  : "border-transparent text-muted hover:text-ink",
              )}
            >
              {label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
