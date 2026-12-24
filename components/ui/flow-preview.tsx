import type { Architecture } from "@/types/content";

import { NodeIcon } from "./node-icon";

/** The steps of a project as a small drawing, for cards of projects without public pictures. */
export function FlowPreview({ architecture }: { architecture: Architecture }) {
  return (
    <div
      aria-hidden
      className="flex flex-1 rounded-md border border-line-strong bg-surface-2 bg-[linear-gradient(var(--line)_1px,transparent_1px),linear-gradient(90deg,var(--line)_1px,transparent_1px)] bg-size-[32px_32px] p-6"
    >
      <ol className="flex flex-1 flex-col justify-between">
        {architecture.nodes.map((node) => (
          <li
            key={node.id}
            className="relative flex flex-1 items-start gap-3 pb-3 type-small text-ink before:absolute before:top-8 before:bottom-0 before:left-4 before:w-px before:bg-input last:flex-none last:pb-0 last:before:hidden"
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-sm border border-line-strong bg-surface">
              <NodeIcon name={node.icon} className="size-4 text-link" />
            </span>
            <span className="pt-1.5">{node.label}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
