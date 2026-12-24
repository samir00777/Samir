"use client";

import { Pause, Play } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";

import { cn } from "@/lib/cn";
import { usePrefersReducedMotion } from "@/lib/use-media-query";

import { IconButton } from "./button";
import { CopyButton } from "./copy-button";
import { Tabs } from "./tabs";

const ROTATE_MS = 7000;

interface CodeTab {
  id: string;
  tab: string;
  language: string;
  text: string;
  content: ReactNode;
}

/**
 * The tab bar of a code window. Rotation waits while the pointer or focus is inside, stops for
 * good after a choice, and never runs under reduced motion.
 */
export function CodeTabs({ items, rotate }: { items: CodeTab[]; rotate: boolean }) {
  const [active, setActive] = useState(items[0]?.id ?? "");
  const [stopped, setStopped] = useState(!rotate);
  const [inside, setInside] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  const current = items.find((item) => item.id === active) ?? items[0];
  const rotates = items.length > 1 && rotate && !reducedMotion;
  const running = rotates && !stopped && !inside;

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      if (document.hidden) return;
      setActive((id) => {
        const index = items.findIndex((item) => item.id === id);
        return items[(index + 1) % items.length]?.id ?? id;
      });
    }, ROTATE_MS);
    return () => clearInterval(timer);
  }, [running, active, items]);

  if (!current) return null;
  return (
    <div
      className="relative"
      onPointerEnter={() => setInside(true)}
      onPointerLeave={() => setInside(false)}
      onFocus={() => setInside(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setInside(false);
      }}
    >
      <div className="absolute top-0 right-0 z-10 flex h-11 items-center gap-1 bg-surface-2 pr-1 pl-2">
        <span className="hidden type-mono text-subtle sm:block">{current.language}</span>
        {rotates && (
          <IconButton
            label={stopped ? "Rotate the code tabs" : "Stop rotating the code tabs"}
            className="size-9!"
            onClick={() => setStopped(!stopped)}
          >
            {stopped ? (
              <Play aria-hidden className="size-4" strokeWidth={1.5} />
            ) : (
              <Pause aria-hidden className="size-4" strokeWidth={1.5} />
            )}
          </IconButton>
        )}
        <CopyButton
          text={current.text}
          label={`Copy the code of ${current.tab}`}
          message="Code copied"
          className="size-9!"
        />
      </div>
      <Tabs
        label="Code excerpts"
        active={active}
        onSelect={(id) => {
          setActive(id);
          setStopped(true);
        }}
        listClassName="border-b border-line pr-28"
        tabClassName="type-mono"
        items={items.map((item) => ({
          id: item.id,
          content: item.content,
          label: (
            <>
              {item.tab}
              <span
                aria-hidden
                className={cn(
                  "absolute inset-x-0 bottom-0 h-px origin-left bg-line-strong",
                  item.id !== active && "opacity-0",
                )}
              />
              {item.id === active && (
                <span
                  key={String(running)}
                  aria-hidden
                  data-loop
                  className="absolute inset-x-0 bottom-0 h-px origin-left bg-yellow"
                  style={
                    running ? { animation: `time-left ${ROTATE_MS}ms linear both` } : undefined
                  }
                />
              )}
            </>
          ),
        }))}
      />
    </div>
  );
}
