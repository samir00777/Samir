import type { Project } from "@/types/content";

/** The address in the bar of the browser frame: the live site, the repository, or the name. */
export function projectAddress(project: Pick<Project, "live" | "repo" | "title">): string {
  const url = project.live ?? project.repo.url;
  return url ? url.replace(/^https?:\/\/(www\.)?/, "") : project.title;
}
