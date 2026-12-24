import { ArrowRight } from "lucide-react";

import { BorderBeam } from "@/components/effects/border-beam";
import { PointerLight } from "@/components/effects/pointer-light";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";
import { projectAddress } from "@/lib/project";
import type { Project } from "@/types/content";

import { Chip, ProjectBadges } from "./badge";
import { BrowserFrame } from "./browser-frame";
import { Card } from "./card";
import { FlowPreview } from "./flow-preview";
import { GithubIcon } from "./github-icon";
import { SmartLink } from "./smart-link";

function CodeLink({ project }: { project: Project }) {
  if (!project.repo.url) return null;
  return (
    <SmartLink
      href={project.repo.url}
      aria-label={`${project.title} on GitHub (opens in a new tab)`}
      className="relative z-10 grid size-11 shrink-0 place-items-center rounded-sm text-muted transition-colors duration-(--dur-micro) hover:bg-surface-3 hover:text-ink"
    >
      <GithubIcon />
    </SmartLink>
  );
}

/** The large card of a featured project. The whole card opens the case study. */
export function ProjectCard({
  project,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  beam = false,
  narrow = false,
  wide = false,
  level = 3,
  className,
}: {
  project: Project;
  sizes?: string;
  beam?: boolean;
  /** A narrow card lets its picture fill the height of the wide card beside it. */
  narrow?: boolean;
  /** Spans two columns, with the picture beside the text. */
  wide?: boolean;
  level?: 2 | 3;
  className?: string;
}) {
  const [screenshot] = project.screenshots;
  const Title = `h${level}` as const;
  return (
    <Card interactive className={cn(wide && "lg:col-span-2", className)}>
      {beam && <BorderBeam />}
      <PointerLight
        className={cn(
          "flex h-full flex-col gap-6 rounded-[inherit] p-5 sm:p-7",
          wide && "lg:grid lg:grid-cols-2 lg:gap-10",
        )}
      >
        <div className="contents lg:flex lg:flex-col lg:gap-6">
          <div className="flex min-h-11 items-center justify-between gap-4">
            <ProjectBadges project={project} />
            <CodeLink project={project} />
          </div>
          <div className="flex flex-col gap-3">
            <Title className="type-display-m">
              <SmartLink href={`/work/${project.slug}`} className="cover-link">
                {project.title}
              </SmartLink>
            </Title>
            <p className="max-w-[56ch] text-muted">{project.outcome}</p>
          </div>
          <ul
            aria-label="Key facts"
            className="flex flex-wrap gap-x-5 gap-y-1.5 type-mono text-ink"
          >
            {project.key_facts.map((fact) => (
              <li key={fact} className="flex items-center gap-2">
                <span aria-hidden className="h-px w-3 bg-yellow-text" />
                {fact}
              </li>
            ))}
          </ul>
          <ul aria-label="Stack" className="flex flex-wrap gap-1.5">
            {project.stack.map((item) => (
              <li key={item} className="flex">
                <Chip>{item}</Chip>
              </li>
            ))}
          </ul>
        </div>
        {screenshot ? (
          <BrowserFrame
            screenshot={screenshot}
            address={projectAddress(project)}
            sizes={sizes}
            grow={narrow}
          />
        ) : (
          project.architecture && <FlowPreview architecture={project.architecture} />
        )}
        <p aria-hidden className="inline-flex items-center gap-2 type-small font-medium text-link">
          Read the case study
          <ArrowRight
            className="size-4 transition-transform duration-(--dur-small) ease-standard motion-safe:group-hover/card:translate-x-1"
            strokeWidth={1.5}
          />
        </p>
      </PointerLight>
    </Card>
  );
}

/** One project as a row, for the list on the Work page. */
export function ProjectRow({ project, level = 3 }: { project: Project; level?: 2 | 3 }) {
  const Title = `h${level}` as const;
  return (
    <article className="group/card relative grid gap-x-6 gap-y-3 border-b border-line-strong py-6 md:grid-cols-[1fr_auto] md:items-center">
      <div className="flex min-w-0 flex-col gap-2.5">
        <Title className="type-heading">
          <SmartLink
            href={`/work/${project.slug}`}
            className="cover-link decoration-1 underline-offset-4 group-hover/card:underline"
          >
            {project.title}
          </SmartLink>
        </Title>
        <p className="max-w-[64ch] text-muted">{project.outcome}</p>
        <p className="type-mono text-subtle">
          {project.stack.join(" · ")} ·{" "}
          {project.last_commit ? `last commit ${formatDate(project.last_commit)}` : project.year}
        </p>
      </div>
      <div className="flex items-center justify-between gap-4 md:justify-end">
        <ProjectBadges project={project} />
        <CodeLink project={project} />
      </div>
    </article>
  );
}

/** A small card with only the title and the outcome. */
export function CompactProjectCard({
  project,
  className,
}: {
  project: Project;
  className?: string;
}) {
  return (
    <Card interactive className={cn("flex flex-col gap-3 p-5", className)}>
      <h3 className="font-semibold">
        <SmartLink href={`/work/${project.slug}`} className="cover-link">
          {project.title}
        </SmartLink>
      </h3>
      <p className="type-small text-muted">{project.outcome}</p>
      <p className="mt-auto pt-2 type-mono text-subtle">{project.stack.slice(0, 3).join(" · ")}</p>
    </Card>
  );
}
