import { cn } from "@/lib/cn";

/**
 * A light that travels along the border twice, then rests: the browser has to redraw it for every
 * frame. Phones skip it to save battery. Only for the Recruiter view toggle and GainzFit.
 */
export function BorderBeam({ seconds = 8, className }: { seconds?: number; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "mask-clip-[padding-box,border-box] pointer-events-none absolute -inset-px overflow-hidden rounded-[inherit] border border-transparent mask-[linear-gradient(#000,#000),linear-gradient(#000,#000)] mask-exclude mask-origin-border motion-reduce:hidden pointer-coarse:hidden",
        className,
      )}
    >
      <span
        data-loop
        className="beam-light absolute aspect-square w-16 bg-linear-to-l from-yellow to-transparent opacity-0"
        style={{
          offsetPath: "rect(0 auto auto 0 round 12px)",
          animation: `border-beam ${seconds}s linear 2`,
        }}
      />
    </span>
  );
}
