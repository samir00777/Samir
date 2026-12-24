import { cn } from "@/lib/cn";

export function AvailabilityDot() {
  return (
    <span aria-hidden className="relative inline-flex size-2 shrink-0">
      <span
        data-loop
        className="absolute inset-0 animate-pulse-dot rounded-full bg-success opacity-0"
      />
      <span className="relative size-2 rounded-full bg-success" />
    </span>
  );
}

/** Says that Samir is available, and for what. */
export function AvailabilityChip({ text, className }: { text: string; className?: string }) {
  return (
    <p
      className={cn(
        "inline-flex items-center gap-2.5 rounded-full border border-line-strong bg-surface px-3.5 py-1.5 type-small text-ink",
        className,
      )}
    >
      <AvailabilityDot />
      {text}
    </p>
  );
}
