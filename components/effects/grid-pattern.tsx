import { cn } from "@/lib/cn";

/** The 64 px blueprint grid, faded at the edges. Decorative. */
export function GridPattern({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(var(--line)_1px,transparent_1px),linear-gradient(90deg,var(--line)_1px,transparent_1px)] mask-radial-from-30% mask-radial-to-75% bg-size-[64px_64px] bg-position-[center_top] opacity-40",
        className,
      )}
    />
  );
}
