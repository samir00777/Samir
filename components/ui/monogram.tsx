import { cn } from "@/lib/cn";

/** The SK mark. Its border turns into the Python line when the link around it is hovered. */
export function Monogram({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative grid size-8 shrink-0 place-items-center rounded-[8px] bg-line-strong p-px",
        className,
      )}
    >
      <span className="absolute inset-0 rounded-[8px] bg-(image:--python-line) opacity-0 transition-opacity duration-(--dur-small) group-hover/mark:opacity-100" />
      <span className="relative grid size-full place-items-center rounded-[7px] bg-canvas font-display text-[0.9375rem] leading-none font-semibold tracking-[-0.04em] text-ink">
        SK
      </span>
    </span>
  );
}
