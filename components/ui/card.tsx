import type { ComponentPropsWithoutRef } from "react";

import { cn } from "@/lib/cn";

/** A bordered panel. With `interactive` it lifts 2 px on hover, for cards that are links. */
export function Card({
  interactive = false,
  className,
  ...props
}: ComponentPropsWithoutRef<"div"> & { interactive?: boolean }) {
  return (
    <div
      className={cn(
        "group/card relative rounded-md border border-line-strong bg-surface",
        interactive &&
          "transition-[translate,border-color] duration-(--dur-medium) ease-standard hover:border-input motion-safe:hover:-translate-y-0.5",
        className,
      )}
      {...props}
    />
  );
}
