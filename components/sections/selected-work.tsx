import { ArrowRight } from "lucide-react";

import { ButtonLink } from "@/components/ui/button";
import { CompactProjectCard, ProjectCard } from "@/components/ui/project-card";
import { getContent, getProjects } from "@/lib/content";

import { Section } from "./section";

const WIDE = "lg:col-span-7";
const NARROW = "lg:col-span-5";
const LAYOUT = [WIDE, NARROW, NARROW, WIDE];

export function SelectedWork() {
  const projects = getProjects();
  const featured = projects.filter((project) => project.featured).slice(0, 4);
  const others = projects.filter((project) => !project.featured).slice(0, 4);

  return (
    <Section id="selected-work" intro={getContent("home").selected_work} index={1}>
      <div className="grid-site gap-y-4 md:gap-y-6">
        {featured.map((project, index) => (
          <div
            key={project.slug}
            data-reveal=""
            className={`col-span-12 flex min-w-0 *:w-full ${LAYOUT[index]}`}
          >
            <ProjectCard
              project={project}
              beam={index === 0}
              narrow={LAYOUT[index] === NARROW}
              sizes={
                LAYOUT[index] === WIDE
                  ? "(min-width: 1024px) 660px, 90vw"
                  : "(min-width: 1024px) 450px, 90vw"
              }
            />
          </div>
        ))}
      </div>
      <div className="flex flex-col items-start gap-8">
        <ul className="grid w-full gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {others.map((project) => (
            <li key={project.slug} data-reveal="" className="flex *:w-full">
              <CompactProjectCard project={project} />
            </li>
          ))}
        </ul>
        <ButtonLink href="/work" size="lg">
          See all {projects.length} projects
          <ArrowRight aria-hidden className="size-4" strokeWidth={1.5} />
        </ButtonLink>
      </div>
    </Section>
  );
}
