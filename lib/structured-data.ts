import type { Project } from "@/types/content";

import { getContent } from "./content";
import { PORTRAIT } from "./portrait";
import { siteUrl } from "./site-url";

/** A Django or Flask project is written in Python, also when its stack does not say so. */
function languages({ tags, stack }: Project): string[] {
  const found = [
    tags.some((tag) => ["python", "django", "flask", "fastapi"].includes(tag)) && "Python",
    tags.includes("java") && "Java",
    stack.includes("TypeScript") && "TypeScript",
  ];
  return found.filter((name) => name !== false);
}

type Thing = Record<string, unknown>;

const withContext = (thing: Thing): Thing => ({ "@context": "https://schema.org", ...thing });

const personId = () => `${siteUrl()}/#person`;

function person(): Thing {
  const profile = getContent("profile");
  const [education] = getContent("education");
  return {
    "@type": "Person",
    "@id": personId(),
    name: profile.name,
    jobTitle: profile.role,
    description: profile.pitch,
    url: siteUrl(),
    ...(PORTRAIT && { image: siteUrl() + PORTRAIT }),
    address: {
      "@type": "PostalAddress",
      addressLocality: profile.city,
      addressRegion: "Gujarat",
      addressCountry: "IN",
    },
    alumniOf: { "@type": "CollegeOrUniversity", name: education?.school },
    sameAs: [profile.github, profile.linkedin],
    knowsAbout: getContent("home").recruiter.stack,
  };
}

export const personData = () => withContext(person());

export const profilePageData = () =>
  withContext({ "@type": "ProfilePage", url: `${siteUrl()}/about`, mainEntity: person() });

export function projectData(project: Project): Thing {
  return withContext({
    "@type": "SoftwareSourceCode",
    name: project.title,
    description: project.outcome,
    url: `${siteUrl()}/work/${project.slug}`,
    author: { "@type": "Person", "@id": personId(), name: getContent("profile").name },
    programmingLanguage: languages(project),
    keywords: project.stack.join(", "),
    ...(project.repo.url && { codeRepository: project.repo.url }),
  });
}

export function breadcrumbData(items: { label: string; path: string }[]): Thing {
  return withContext({
    "@type": "BreadcrumbList",
    itemListElement: items.map(({ label, path }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: label,
      item: `${siteUrl()}${path}`,
    })),
  });
}

export function noteData(note: {
  slug: string;
  title: string;
  summary: string;
  date: string;
}): Thing {
  return withContext({
    "@type": "BlogPosting",
    headline: note.title,
    description: note.summary,
    datePublished: note.date,
    url: `${siteUrl()}/notes/${note.slug}`,
    author: { "@type": "Person", "@id": personId(), name: getContent("profile").name },
  });
}
