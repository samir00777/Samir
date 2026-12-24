"use client";

import { type KeyboardEvent, type ReactNode, useId, useRef, useState } from "react";

import { cn } from "@/lib/cn";

export interface TabItem {
  id: string;
  label: ReactNode;
  content: ReactNode;
}

/** The ARIA tabs pattern: arrow keys, Home and End move between tabs. */
export function Tabs({
  items,
  label,
  active: controlled,
  onSelect,
  tabClassName,
  listClassName,
}: {
  items: TabItem[];
  label: string;
  /** Pass `active` and `onSelect` to control the tabs from outside. */
  active?: string;
  onSelect?: (id: string) => void;
  tabClassName?: string;
  listClassName?: string;
}) {
  const [own, setOwn] = useState(items[0]?.id ?? "");
  const active = controlled ?? own;
  const baseId = useId();
  const list = useRef<HTMLDivElement>(null);

  const select = (id: string) => {
    setOwn(id);
    onSelect?.(id);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const index = items.findIndex((item) => item.id === active);
    const next = {
      ArrowRight: (index + 1) % items.length,
      ArrowLeft: (index - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    }[event.key];
    const item = next === undefined ? undefined : items[next];
    if (!item) return;
    event.preventDefault();
    select(item.id);
    list.current?.querySelector<HTMLElement>(`[data-tab="${item.id}"]`)?.focus();
  };

  return (
    <>
      <div
        ref={list}
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
        className={cn("flex overflow-x-auto", listClassName)}
      >
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`${baseId}-${item.id}-tab`}
            data-tab={item.id}
            aria-selected={item.id === active}
            aria-controls={`${baseId}-${item.id}-panel`}
            tabIndex={item.id === active ? 0 : -1}
            onClick={() => select(item.id)}
            className={cn(
              "relative min-h-11 shrink-0 px-4 text-muted -outline-offset-2! transition-colors duration-(--dur-micro) hover:text-ink aria-selected:text-ink",
              tabClassName,
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
      {items.map((item) => (
        <div
          key={item.id}
          role="tabpanel"
          id={`${baseId}-${item.id}-panel`}
          aria-labelledby={`${baseId}-${item.id}-tab`}
          hidden={item.id !== active}
        >
          {item.content}
        </div>
      ))}
    </>
  );
}
