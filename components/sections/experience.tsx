import { TextLink } from "@/components/ui/text-link";
import { Timeline, TimelineItem } from "@/components/ui/timeline";
import { getContent, getProject } from "@/lib/content";

import { Section } from "./section";

export function Certifications() {
  return (
    <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
      {getContent("certifications").map(({ name, issuer, url }) => (
        <li key={name} className="border-t border-line pt-3">
          <p>{name}</p>
          <p className="type-small text-subtle">
            {issuer}
            {url && (
              <>
                {" · "}
                <TextLink href={url} aria-label={`Verify ${name} (opens in a new tab)`}>
                  Verify
                </TextLink>
              </>
            )}
          </p>
        </li>
      ))}
    </ul>
  );
}

export function Experience() {
  return (
    <Section id="experience" intro={getContent("home").experience} index={4}>
      <Timeline>
        {getContent("experience").map((job) => (
          <TimelineItem key={job.company} when={job.period}>
            <h3 className="type-heading">{job.role}</h3>
            <p className="mt-1 text-muted">{job.company}</p>
            <ul className="mt-5 flex prose-width flex-col gap-3 text-muted">
              {job.bullets.map((bullet) => (
                <li
                  key={bullet}
                  className="relative pl-5 before:absolute before:top-3 before:left-0 before:h-px before:w-2.5 before:bg-yellow-text"
                >
                  {bullet}
                </li>
              ))}
            </ul>
            <p className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
              {job.projects.flatMap((slug) => {
                const project = getProject(slug);
                if (!project) return [];
                return (
                  <TextLink key={slug} href={`/work/${slug}`}>
                    {project.title}
                  </TextLink>
                );
              })}
            </p>
          </TimelineItem>
        ))}
        {getContent("education").map((item) => (
          <TimelineItem key={item.degree} when={item.period}>
            <h3 className="type-heading">{item.degree}</h3>
            <p className="mt-1 text-muted">
              {item.school}, {item.place}
            </p>
          </TimelineItem>
        ))}
        <TimelineItem when="Certifications">
          <h3 className="sr-only">Certifications</h3>
          <Certifications />
        </TimelineItem>
      </Timeline>
    </Section>
  );
}
