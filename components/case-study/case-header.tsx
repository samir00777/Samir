import { ProjectBadges } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ButtonLink } from "@/components/ui/button";
import { GithubIcon } from "@/components/ui/github-icon";
import type { Project } from "@/types/content";

/** Title, outcome, facts and links of a project. */
export function CaseHeader({ project }: { project: Project }) {
  const facts = [
    ["Role", project.role],
    ["Timeline", project.timeline],
    ["Stack", project.stack.join(", ")],
  ] as const;

  return (
    <header className="flex flex-col gap-8 pt-8 pb-12 lg:pt-12 lg:pb-16">
      <Breadcrumbs items={[{ label: "Work", href: "/work" }, { label: project.title }]} />
      <div className="flex flex-col items-start gap-5">
        <ProjectBadges project={project} />
        <h1 className="max-w-[20ch] type-display-l">{project.title}</h1>
        <p className="max-w-[56ch] type-body-l text-muted">{project.outcome}</p>
      </div>
      <dl className="grid gap-x-10 gap-y-4 border-t border-line pt-6 type-mono sm:grid-cols-[auto_auto_1fr]">
        {facts.map(([name, value]) => (
          <div key={name} className="flex flex-col gap-1.5">
            <dt className="text-subtle">{name}</dt>
            <dd className="text-ink">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-wrap gap-3">
        {project.live && (
          <ButtonLink href={project.live} variant="primary" size="lg">
            Live demo
          </ButtonLink>
        )}
        {project.repo.url ? (
          <ButtonLink href={project.repo.url} size="lg">
            <GithubIcon />
            View code
          </ButtonLink>
        ) : (
          <ButtonLink href="/contact" size="lg">
            Walkthrough on request
          </ButtonLink>
        )}
      </div>
    </header>
  );
}
