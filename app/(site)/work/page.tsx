import { ButtonLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { ProjectCard, ProjectRow } from "@/components/ui/project-card";
import { WorkFilters } from "@/components/work/work-filters";
import { getContent, getProjects } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import { parseWorkQuery, selectProjects } from "@/lib/work";

const { title, description, lead } = getContent("pages").work;

export const metadata = pageMetadata({ title, description, path: "/work" });

export default async function WorkPage({ searchParams }: PageProps<"/work">) {
  const query = parseWorkQuery(await searchParams);
  const all = getProjects();
  const projects = selectProjects(all, query);
  const cards = query.sort === "featured" ? projects.filter(({ featured }) => featured) : [];
  const rows = projects.filter((project) => !cards.includes(project));
  const found = projects.length === 1 ? "1 project" : `${projects.length} projects`;

  return (
    <div className="container-site pb-20 lg:pb-28">
      <PageHeader title={title} lead={`${all.length} projects. ${lead}`} />
      <WorkFilters projects={all} query={query} />
      <p role="status" className="pt-6 pb-5 type-mono text-subtle">
        {projects.length > 0 ? found : "No project with this tag yet."}
      </p>
      {projects.length === 0 && (
        <ButtonLink href="/work" size="lg">
          Show all
        </ButtonLink>
      )}
      {cards.length > 0 && (
        <section
          aria-label="Featured projects"
          className="grid grid-cols-1 gap-4 md:gap-6 lg:grid-cols-2"
        >
          {cards.map((project, index) => {
            const wide = cards.length % 2 === 1 && index === 0;
            return (
              <ProjectCard
                key={project.slug}
                project={project}
                level={2}
                wide={wide}
                narrow
                sizes={wide ? "(min-width: 1024px) 660px, 90vw" : "(min-width: 1024px) 560px, 90vw"}
              />
            );
          })}
        </section>
      )}
      {rows.length > 0 && (
        <section aria-label={cards.length > 0 ? "More projects" : "Projects"} className="mt-10">
          <ul className="border-t border-line-strong">
            {rows.map((project) => (
              <li key={project.slug}>
                <ProjectRow project={project} level={2} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
