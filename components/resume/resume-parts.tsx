import type { ReactNode } from "react";

import { SmartLink } from "@/components/ui/smart-link";
import type { Experience, Project } from "@/types/content";

export function ResumeSection({ title, children }: { title: string; children: ReactNode }) {
  const id = title.toLowerCase();
  return (
    <section aria-labelledby={id} className="border-t border-line-strong pt-6 print:pt-1.5">
      <h2 id={id} className="mb-4 type-heading print:mb-1">
        {title}
      </h2>
      {children}
    </section>
  );
}

/** One job, degree or project: the name on the left, the date or address on the right. */
export function ResumeEntry({
  title,
  aside,
  children,
}: {
  title: ReactNode;
  aside: ReactNode;
  children?: ReactNode;
}) {
  return (
    <li className="break-inside-avoid">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6">
        <h3 className="font-semibold">{title}</h3>
        <p className="type-small text-subtle">{aside}</p>
      </div>
      {children}
    </li>
  );
}

const bullets = "mt-2 flex list-disc flex-col gap-1 pl-5 text-muted print:mt-1 print:gap-0";

export function ResumeJob({ job }: { job: Experience }) {
  return (
    <ResumeEntry title={`${job.role}, ${job.company}`} aside={job.period}>
      <ul className={bullets}>
        {job.bullets.map((bullet) => (
          <li key={bullet}>{bullet}</li>
        ))}
      </ul>
    </ResumeEntry>
  );
}

export function ResumeProject({ project }: { project: Project }) {
  const { title, outcome, stack, key_facts, repo } = project;
  return (
    <ResumeEntry
      title={title}
      aside={
        repo.url ? (
          <SmartLink
            href={repo.url}
            className="wrap-anywhere text-link underline-offset-4 hover:underline"
          >
            {repo.url.replace("https://", "")}
          </SmartLink>
        ) : (
          `${repo.paused ? "W" : "Private code, w"}alkthrough on request`
        )
      }
    >
      <p className="mt-1 text-muted print:inline">{outcome}</p>{" "}
      <p className="mt-1 type-small text-muted print:inline">
        {key_facts.join(" · ")} · {stack.join(", ")}
      </p>
    </ResumeEntry>
  );
}
