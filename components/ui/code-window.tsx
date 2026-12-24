import { cn } from "@/lib/cn";
import type { Excerpt } from "@/lib/content";

import { CodeLines } from "./code-lines";
import { CodeTabs } from "./code-tabs";
import { Receipt } from "./receipt";

const LANGUAGES = { python: "Python", typescript: "TypeScript", java: "Java" } as const;

/** Real code from a repository, one tab per excerpt, each with its receipt. */
export function CodeWindow({
  excerpts,
  rotate = false,
  className,
}: {
  excerpts: Excerpt[];
  /** Moves to the next tab every seven seconds until the visitor interacts. */
  rotate?: boolean;
  className?: string;
}) {
  const rows = Math.max(...excerpts.map((excerpt) => excerpt.lines.length));
  return (
    <div
      className={cn(
        "min-w-0 overflow-hidden rounded-md border border-line-strong bg-surface-2",
        className,
      )}
    >
      <CodeTabs
        rotate={rotate}
        items={excerpts.map((excerpt) => ({
          id: excerpt.id,
          tab: excerpt.tab,
          language: LANGUAGES[excerpt.language],
          text: excerpt.text,
          content: (
            <>
              <CodeLines excerpt={excerpt} rows={rows} />
              <div className="flex min-h-12 flex-wrap items-center gap-x-4 gap-y-1 border-t border-line px-4 py-2">
                {excerpt.illustration ? (
                  <span className="type-mono text-yellow-text">{excerpt.receipt.label}</span>
                ) : (
                  <Receipt receipt={excerpt.receipt} />
                )}
              </div>
            </>
          ),
        }))}
      />
    </div>
  );
}
