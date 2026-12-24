import { ArrowLeft, ArrowRight } from "lucide-react";

import { SmartLink } from "@/components/ui/smart-link";
import { TextLink } from "@/components/ui/text-link";
import { cn } from "@/lib/cn";
import type { Project } from "@/types/content";

function Neighbour({ project, next = false }: { project: Project; next?: boolean }) {
  const Arrow = next ? ArrowRight : ArrowLeft;
  return (
    <SmartLink
      href={`/work/${project.slug}`}
      className={cn(
        "group/next flex flex-1 flex-col gap-2 rounded-lg border border-line-strong bg-surface p-5 transition-colors duration-(--dur-small) hover:border-input hover:bg-surface-2 sm:p-6",
        next && "sm:items-end sm:text-right",
      )}
    >
      <span className="flex items-center gap-2 type-mono text-subtle">
        {!next && <Arrow aria-hidden className="size-3.5" strokeWidth={1.5} />}
        {next ? "Next project" : "Previous project"}
        {next && <Arrow aria-hidden className="size-3.5" strokeWidth={1.5} />}
      </span>
      <span className="type-heading">{project.title}</span>
    </SmartLink>
  );
}

/** Leads on to the projects before and after this one. */
export function ProjectNav({ projects, slug }: { projects: Project[]; slug: string }) {
  const index = projects.findIndex((project) => project.slug === slug);
  const previous = projects[index - 1];
  const next = projects[index + 1];
  return (
    <nav
      aria-label="More projects"
      className="mt-20 flex flex-col gap-6 border-t border-line pt-10"
    >
      <div className="flex flex-col gap-4 sm:flex-row">
        {previous && <Neighbour project={previous} />}
        {next && <Neighbour project={next} next />}
      </div>
      <p>
        <TextLink href="/work">Back to all work</TextLink>
      </p>
    </nav>
  );
}
