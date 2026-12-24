import { Stat } from "@/components/ui/stat";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";
import type { Project } from "@/types/content";

export const AT_A_GLANCE = { id: "at-a-glance", label: "At a glance" };

/** The key numbers of a project, each with its receipt and the day it was counted. */
export function AtAGlance({ project }: { project: Project }) {
  const { metrics, counted_on } = project;
  return (
    <section aria-labelledby={AT_A_GLANCE.id} className="flex flex-col gap-6">
      <h2 id={AT_A_GLANCE.id} className="scroll-mt-28 type-display-m">
        {AT_A_GLANCE.label}
      </h2>
      <ul
        className={cn(
          "grid gap-px overflow-hidden rounded-lg border border-line-strong bg-line sm:grid-cols-2",
          metrics.length === 3 && "sm:grid-cols-3",
        )}
      >
        {metrics.map((metric) => (
          <li key={metric.label} className="bg-surface p-5 sm:p-6">
            <Stat metric={metric} />
          </li>
        ))}
      </ul>
      {counted_on && (
        <p className="type-small text-subtle">
          Counted in the code on <time dateTime={counted_on}>{formatDate(counted_on)}</time>.
        </p>
      )}
    </section>
  );
}
