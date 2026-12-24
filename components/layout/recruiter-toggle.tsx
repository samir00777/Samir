"use client";

import { ScanLine } from "lucide-react";

import { BorderBeam } from "@/components/effects/border-beam";
import { cn } from "@/lib/cn";
import { useToggleRecruiterView } from "@/lib/use-toggle-recruiter-view";

/** Turns the home page into a one-screen brief for someone who has ten seconds. */
export function RecruiterToggle({ className }: { className?: string }) {
  const [on, toggle] = useToggleRecruiterView();
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={toggle}
      className={cn(
        "relative inline-flex h-10 items-center gap-2 rounded-full border px-3.5 type-small font-medium whitespace-nowrap transition-colors duration-(--dur-small)",
        on
          ? "border-yellow bg-yellow text-on-yellow"
          : "border-line-strong text-ink hover:border-input hover:bg-surface-2",
        className,
      )}
    >
      {!on && <BorderBeam seconds={6} />}
      <ScanLine aria-hidden className="size-4 shrink-0" strokeWidth={1.5} />
      Recruiter view
    </button>
  );
}
