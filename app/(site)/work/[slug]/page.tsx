import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AT_A_GLANCE, AtAGlance } from "@/components/case-study/at-a-glance";
import { CaseHeader } from "@/components/case-study/case-header";
import { caseTextComponents } from "@/components/case-study/case-text";
import { ProjectNav } from "@/components/case-study/project-nav";
import { JsonLd } from "@/components/layout/json-ld";
import { ReadingProgress } from "@/components/layout/reading-progress";
import { BrowserFrame } from "@/components/ui/browser-frame";
import { Toc } from "@/components/ui/toc";
import { getProject, getProjects, getProjectText } from "@/lib/content";
import { getHeadings } from "@/lib/headings";
import { pageMetadata } from "@/lib/metadata";
import { projectAddress } from "@/lib/project";
import { breadcrumbData, projectData } from "@/lib/structured-data";

export const dynamicParams = false;

export function generateStaticParams() {
  return getProjects().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  const { slug, title, description } = project;
  return pageMetadata({ title: `${title} case study`, description, path: `/work/${slug}` });
}

export default async function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const { default: Text } = await import(`@/content/projects/${slug}.mdx`);
  const [screenshot] = project.screenshots;
  const full = project.depth === "full";

  return (
    <>
      <JsonLd data={projectData(project)} />
      <JsonLd
        data={breadcrumbData([
          { label: "Work", path: "/work" },
          { label: project.title, path: `/work/${slug}` },
        ])}
      />
      {full && <ReadingProgress />}
      <article className="container-site pb-20 lg:pb-28">
        <CaseHeader project={project} />
        {screenshot && (
          <BrowserFrame
            priority
            screenshot={screenshot}
            address={projectAddress(project)}
            sizes="(min-width: 1368px) 1240px, 90vw"
            className="mb-16 lg:mb-20"
          />
        )}
        {full ? (
          <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_13rem] xl:gap-20">
            <div className="min-w-0">
              <AtAGlance project={project} />
              <div className="mt-16 lg:mt-20">
                <Text components={caseTextComponents(project)} />
              </div>
            </div>
            <aside className="hidden xl:block">
              <div className="sticky top-28">
                <Toc items={[AT_A_GLANCE, ...getHeadings(getProjectText(slug))]} />
              </div>
            </aside>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-20 gap-y-12 border-t border-line pt-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <div className="-mt-5 min-w-0">
              <Text components={caseTextComponents(project)} />
            </div>
            <section aria-labelledby="key-facts" className="flex flex-col gap-4">
              <h2 id="key-facts" className="type-heading">
                Three facts
              </h2>
              <ul>
                {project.key_facts.map((fact) => (
                  <li key={fact} className="border-t border-line py-3 text-muted">
                    {fact}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        )}
        <ProjectNav projects={getProjects()} slug={slug} />
      </article>
    </>
  );
}
