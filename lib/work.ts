import type { Project } from "@/types/content";

type Tag = Project["tags"][number];
export type WorkSort = "featured" | "recent";

export interface WorkQuery {
  tag: string | null;
  sort: WorkSort;
}

const TAGS: { tag: Tag; label: string }[] = [
  { tag: "django", label: "Django" },
  { tag: "fastapi", label: "FastAPI" },
  { tag: "flask", label: "Flask" },
  { tag: "payments", label: "Payments" },
  { tag: "auth", label: "Auth and roles" },
  { tag: "testing", label: "Testing" },
  { tag: "frontend", label: "Frontend" },
  { tag: "java", label: "Java" },
];

type Params = Record<string, string | string[] | undefined>;
const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/** Reads the filter and the sort order from the address. */
export function parseWorkQuery(params: Params): WorkQuery {
  return {
    tag: first(params.tag) || null,
    sort: first(params.sort) === "recent" ? "recent" : "featured",
  };
}

/** The address of a filter. The defaults are left out, so /work stays /work. */
export function workHref({ tag, sort }: WorkQuery): string {
  const params = new URLSearchParams();
  if (tag) params.set("tag", tag);
  if (sort !== "featured") params.set("sort", sort);
  const query = params.toString();
  return query ? `/work?${query}` : "/work";
}

/** Filters that lead somewhere, each with its number of projects. */
export function workFilters(projects: Project[]): { tag: Tag; label: string; count: number }[] {
  return TAGS.map(({ tag, label }) => ({
    tag,
    label,
    count: projects.filter((project) => project.tags.includes(tag)).length,
  })).filter(({ count }) => count > 0);
}

/** The projects of a filter: in their set order, or with the newest commit first. */
export function selectProjects(projects: Project[], { tag, sort }: WorkQuery): Project[] {
  const matching = projects.filter(({ tags }) => !tag || (tags as string[]).includes(tag));
  if (sort === "featured") return matching;
  return matching.toSorted((a, b) => (b.last_commit ?? "").localeCompare(a.last_commit ?? ""));
}
