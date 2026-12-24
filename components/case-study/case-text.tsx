import type { MDXComponents } from "mdx/types";
import type { ReactNode } from "react";

import { CodeWindow } from "@/components/ui/code-window";
import { Receipt } from "@/components/ui/receipt";
import { getExcerpt } from "@/lib/content";
import { headingId, splitHeading } from "@/lib/headings";
import type { Project, Receipt as ReceiptData } from "@/types/content";

import { ArchitectureDiagram } from "./architecture-diagram";
import { Screenshots } from "./screenshots";
import { SearchSketch } from "./search-sketch";

function Heading({ children }: { children?: ReactNode }) {
  const text = String(children);
  const { kicker, title } = splitHeading(text);
  return (
    <h2
      id={headingId(text)}
      className="mt-16 max-w-[24ch] scroll-mt-28 type-display-m first:mt-0 lg:mt-20"
    >
      {kicker && (
        <span className="mb-3 block type-label text-subtle">
          {kicker}
          <span className="sr-only">: </span>
        </span>
      )}
      {title}
    </h2>
  );
}

function Architecture({ project }: { project: Project }) {
  const { architecture, title } = project;
  if (!architecture) return null;
  return (
    <div className="mt-6 flex flex-col gap-8 rounded-lg border border-line-strong bg-surface p-5 sm:p-8">
      <ArchitectureDiagram architecture={architecture} label={`Architecture of ${title}`} />
      <ul className="flex flex-col gap-2 border-t border-line pt-6 text-muted">
        {architecture.explanation.map((line) => (
          <li key={line} className="prose-width">
            {line}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** How long texts are set: case studies and notes. */
export const textComponents: MDXComponents = {
  h2: Heading,
  p: (props) => <p className="mt-5 prose-width text-muted" {...props} />,
  strong: (props) => <strong className="font-semibold text-ink" {...props} />,
  ul: (props) => <ul className="mt-6 flex prose-width flex-col gap-3 text-muted" {...props} />,
  li: (props) => (
    <li
      className="relative pl-6 before:absolute before:top-[0.8rem] before:left-0 before:h-px before:w-3 before:bg-yellow-text"
      {...props}
    />
  ),
  code: (props) => (
    <code
      className="rounded-[4px] bg-surface-3 px-1.5 py-0.5 font-mono text-[0.85em] wrap-anywhere text-ink"
      {...props}
    />
  ),
  Code: ({ id }: { id: string }) => <CodeWindow excerpts={[getExcerpt(id)]} className="my-8" />,
  Receipt: (receipt: ReceiptData) => <Receipt receipt={receipt} />,
};

/** A case study can also place the parts that come from its project file. */
export function caseTextComponents(project: Project): MDXComponents {
  return {
    ...textComponents,
    ArchitectureDiagram: () => <Architecture project={project} />,
    Screenshots: () => <Screenshots project={project} />,
    SearchSketch,
  };
}
