"use client";

import { Pause, Play } from "lucide-react";
import { type ReactNode, useState } from "react";

import { IconButton } from "@/components/ui/button";

/** A slow strip that repeats. It waits on hover, has a pause button and stops for reduced motion. */
export function Marquee({ children, label }: { children: ReactNode; label: string }) {
  const [paused, setPaused] = useState(false);
  const state = paused ? "paused" : undefined;
  const Icon = paused ? Play : Pause;

  return (
    <div className="flex items-center gap-4">
      <div
        role="group"
        aria-label={label}
        className="group/marquee flex min-w-0 flex-1 overflow-hidden mask-x-from-90% mask-x-to-100% motion-reduce:overflow-visible motion-reduce:mask-none"
      >
        <div
          data-loop
          className="flex w-max shrink-0 animate-[marquee_48s_linear_infinite] group-hover/marquee:[animation-play-state:paused] motion-reduce:w-full motion-reduce:shrink motion-reduce:flex-wrap motion-reduce:gap-y-4"
          style={{ animationPlayState: state }}
        >
          {children}
          <div aria-hidden className="flex shrink-0 motion-reduce:hidden">
            {children}
          </div>
        </div>
      </div>
      <IconButton
        label={paused ? "Play the logo strip" : "Pause the logo strip"}
        onClick={() => setPaused(!paused)}
        className="motion-reduce:hidden"
      >
        <Icon aria-hidden className="size-4" strokeWidth={1.5} />
      </IconButton>
    </div>
  );
}
