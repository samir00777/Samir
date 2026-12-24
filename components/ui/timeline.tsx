import type { ReactNode } from "react";

/** A vertical list of moments, with the date on the left from 768 px. */
export function Timeline({ children }: { children: ReactNode }) {
  return <ol className="flex flex-col">{children}</ol>;
}

export function TimelineItem({ when, children }: { when: string; children: ReactNode }) {
  return (
    <li
      data-reveal=""
      className="group/time grid gap-x-10 gap-y-2 border-l border-line-strong pb-12 pl-6 last:pb-0 md:grid-cols-[11rem_1fr] md:border-l-0 md:pb-0 md:pl-0"
    >
      <p className="relative pt-1 type-mono text-subtle">
        <span
          aria-hidden
          className="absolute top-2 -left-[1.6875rem] size-1.5 rounded-full bg-yellow-text md:hidden"
        />
        {when}
      </p>
      <div className="relative min-w-0 md:border-l md:border-line-strong md:pb-12 md:pl-10 md:group-last/time:pb-0">
        <span
          aria-hidden
          className="absolute top-2 -left-[3.5px] hidden size-1.5 rounded-full bg-yellow-text md:block"
        />
        {children}
      </div>
    </li>
  );
}
