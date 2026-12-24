"use client";

import { type CSSProperties, useEffect, useId, useRef, useState } from "react";

import type { SkillProof } from "@/lib/content";

import { Receipt } from "./receipt";
import { TextLink } from "./text-link";

const PANEL_WIDTH = 288;

/** A skill that opens a small panel with the projects that prove it. */
export function SkillChip({ skill }: { skill: SkillProof }) {
  const [shift, setShift] = useState<number | null>(null);
  const open = shift !== null;
  const root = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setShift(null);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setShift(null);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggle = () => {
    if (open) return setShift(null);
    // Near the right edge the panel moves left, so it never leaves the screen.
    const left = root.current?.getBoundingClientRect().left ?? 0;
    const room = document.documentElement.clientWidth - 20 - left - PANEL_WIDTH;
    setShift(Math.min(0, room));
  };

  return (
    <span
      ref={root}
      className="relative inline-flex"
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          setShift(null);
        }
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={toggle}
        className="inline-flex min-h-9 items-center rounded-sm border border-line-strong bg-surface px-3 type-small text-ink transition-colors duration-(--dur-micro) hover:border-input hover:bg-surface-2 aria-expanded:border-input aria-expanded:bg-surface-3 pointer-coarse:min-h-11"
      >
        {skill.name}
      </button>
      {open && (
        <span
          id={panelId}
          role="group"
          aria-label={`Where I used ${skill.name}`}
          style={{ width: PANEL_WIDTH, "--shift": `${shift}px` } as CSSProperties}
          className="absolute top-full left-(--shift) z-40 mt-2 flex animate-pop flex-col gap-2 rounded-md border border-line-strong bg-surface-3 p-4 type-small text-muted shadow-float"
        >
          {skill.projects.length > 0 && (
            <span>
              Used in:{" "}
              {skill.projects.map(({ slug, title }, index) => (
                <span key={slug}>
                  {index > 0 && ", "}
                  <TextLink href={`/work/${slug}`}>{title}</TextLink>
                </span>
              ))}
            </span>
          )}
          {skill.receipt && <Receipt receipt={skill.receipt} />}
        </span>
      )}
    </span>
  );
}
