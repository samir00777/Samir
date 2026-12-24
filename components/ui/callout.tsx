import { cn } from "@/lib/cn";

/**
 * The line that connects a claim to its proof, like a dimension line on a drawing. It draws
 * itself once with its section. Desktop only and decorative: the receipt link says the same.
 */
export function CalloutLine({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      data-callout
      className={cn("hidden h-px min-w-8 flex-1 items-center bg-line-strong lg:flex", className)}
    >
      <span className="-ml-[2px] size-[5px] shrink-0 rounded-full bg-yellow-text" />
    </span>
  );
}
