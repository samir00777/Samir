import "server-only";

import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import type { CodeLine, HighlightedCode } from "@/types/code";
import type { CodeExcerpt, ContentFiles, Project, Receipt } from "@/types/content";

const contentDir = path.join(process.cwd(), "content");
const cache = new Map<string, unknown>();

/** Reads one JSON file. The shape is guaranteed by `pnpm check:content`, which runs in CI. */
function readJson<T>(file: string): T {
  const known = cache.get(file);
  if (known !== undefined) return known as T;
  const data: unknown = JSON.parse(readFileSync(path.join(contentDir, file), "utf8"));
  if (process.env.NODE_ENV === "production") cache.set(file, data);
  return data as T;
}

type SingleFile = Exclude<keyof ContentFiles, "project">;

export function getContent<Name extends SingleFile>(name: Name): ContentFiles[Name] {
  return readJson<ContentFiles[Name]>(`${name}.json`);
}

/** Published projects in their set order. Projects that are held back never leave this file. */
export function getProjects(): Project[] {
  return readdirSync(path.join(contentDir, "projects"))
    .filter((file) => file.endsWith(".json"))
    .map((file) => readJson<Project>(`projects/${file}`))
    .filter((project) => project.published)
    .sort((a, b) => a.order - b.order);
}

export function getProject(slug: string): Project | undefined {
  return getProjects().find((project) => project.slug === slug);
}

/** The MDX source of a case study. The page itself renders the compiled version. */
export function getProjectText(slug: string): string {
  return readFileSync(path.join(contentDir, "projects", `${slug}.mdx`), "utf8");
}

export interface Excerpt extends CodeExcerpt {
  lines: CodeLine[];
  /** The code as plain text, for the copy button. */
  text: string;
}

export function getExcerpt(id: string): Excerpt {
  const excerpt = getContent("code").find((item) => item.id === id);
  const lines = readJson<HighlightedCode>("generated/code.json")[id];
  if (!excerpt || !lines) throw new Error(`Unknown code excerpt: ${id}`);
  const text = lines.map((line) => line.map(([, part]) => part).join("")).join("\n");
  return { ...excerpt, lines, text };
}

export interface SkillProof {
  name: string;
  projects: { slug: string; title: string }[];
  receipt: Receipt | null;
}

/** Skill groups with proof a visitor can open. A skill without any public proof is left out. */
export function getSkillGroups(): { group: string; skills: SkillProof[] }[] {
  const published = getProjects();
  return getContent("skills")
    .groups.map(({ group, skills }) => ({
      group,
      skills: skills
        .map(({ name, projects = [], receipt = null }) => ({
          name,
          projects: published
            .filter(({ slug }) => projects.includes(slug))
            .map(({ slug, title }) => ({ slug, title })),
          receipt,
        }))
        .filter(({ projects, receipt }) => projects.length > 0 || receipt !== null),
    }))
    .filter(({ skills }) => skills.length > 0);
}
