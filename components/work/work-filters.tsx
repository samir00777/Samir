import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";
import { type WorkQuery, workFilters, workHref } from "@/lib/work";
import type { Project } from "@/types/content";

function FilterLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      scroll={false}
      prefetch={false}
      aria-current={active ? "true" : undefined}
      className={cn(
        "inline-flex min-h-9 items-center gap-2 rounded-sm border px-3 type-small transition-colors duration-(--dur-micro) pointer-coarse:min-h-11",
        active
          ? "border-ink bg-ink text-canvas"
          : "border-line-strong bg-surface text-ink hover:border-input hover:bg-surface-2",
      )}
    >
      {children}
    </Link>
  );
}

/** Filters and sort order as links, so every view of the list has its own address. */
export function WorkFilters({ projects, query }: { projects: Project[]; query: WorkQuery }) {
  return (
    <div className="flex flex-col gap-5 border-y border-line py-5 lg:flex-row lg:items-start lg:justify-between lg:gap-10">
      <nav aria-label="Filter by topic">
        <ul className="flex flex-wrap gap-2">
          <li>
            <FilterLink href={workHref({ ...query, tag: null })} active={!query.tag}>
              All
            </FilterLink>
          </li>
          {workFilters(projects).map(({ tag, label, count }) => (
            <li key={tag}>
              <FilterLink href={workHref({ ...query, tag })} active={query.tag === tag}>
                {label}
                <span className="type-mono opacity-70">
                  <span className="sr-only">, projects: </span>
                  {count}
                </span>
              </FilterLink>
            </li>
          ))}
        </ul>
      </nav>
      <nav aria-label="Sort" className="shrink-0">
        <ul className="flex flex-wrap gap-2">
          <li>
            <FilterLink
              href={workHref({ ...query, sort: "featured" })}
              active={query.sort === "featured"}
            >
              Featured
            </FilterLink>
          </li>
          <li>
            <FilterLink
              href={workHref({ ...query, sort: "recent" })}
              active={query.sort === "recent"}
            >
              Recently updated
            </FilterLink>
          </li>
        </ul>
      </nav>
    </div>
  );
}
