import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

export interface TerminalResult {
  status: number;
  ms: number;
}

/** A request on a prompt line, then the status, the time and the answer. */
export function Terminal({
  command,
  result,
  actions,
  children,
  className,
}: {
  command: string;
  result?: TerminalResult;
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  const ok = result !== undefined && result.status < 400;
  return (
    <div
      className={cn(
        "min-w-0 overflow-hidden rounded-md border border-line-strong bg-surface-2",
        className,
      )}
    >
      <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line py-1.5 pr-1.5 pl-4">
        <p className="min-w-0 type-code wrap-anywhere">
          <span aria-hidden className="text-success select-none">
            ${" "}
          </span>
          {command}
        </p>
        {actions && <div className="flex items-center gap-1">{actions}</div>}
      </div>
      {result && (
        <p className="flex gap-4 px-4 pt-3 type-mono text-subtle">
          <span className={ok ? "text-success" : "text-danger"}>Status {result.status}</span>
          <span>{result.ms} ms</span>
        </p>
      )}
      {children}
    </div>
  );
}
