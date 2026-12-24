import { NumberTicker } from "@/components/effects/number-ticker";
import { cn } from "@/lib/cn";
import type { Metric } from "@/types/content";

import { Receipt } from "./receipt";

/** A key number, what it counts, and the proof. */
export function Stat({ metric, className }: { metric: Metric; className?: string }) {
  return (
    <div className={cn("flex min-w-0 flex-col items-start gap-2", className)}>
      <p className="flex flex-col gap-2">
        <span className="type-display-m tabular-nums">
          <NumberTicker value={metric.value} />
        </span>
        <span className="type-small text-muted">{metric.label}</span>
      </p>
      <Receipt receipt={metric.receipt} />
    </div>
  );
}
