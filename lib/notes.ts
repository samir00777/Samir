import "server-only";

import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import type { NoteSummary } from "@/components/ui/note-card";
import type { Note } from "@/types/content";

const notesDir = path.join(process.cwd(), "content/notes");
const MINIMUM_PUBLISHED = 2;
const WORDS_PER_MINUTE = 200;

export function getNoteText(slug: string): string {
  return readFileSync(path.join(notesDir, `${slug}.mdx`), "utf8");
}

export function readingMinutes(text: string): number {
  return Math.max(1, Math.round(text.split(/\s+/).length / WORDS_PER_MINUTE));
}

/** Notes to show, newest first. With fewer than two published, the section stays hidden. */
export function visibleNotes(notes: Note[]): (Note & { published_on: string })[] {
  const published = notes
    .flatMap((note) =>
      !note.draft && note.published_on ? [{ ...note, published_on: note.published_on }] : [],
    )
    .sort((a, b) => b.published_on.localeCompare(a.published_on));
  return published.length >= MINIMUM_PUBLISHED ? published : [];
}

export function getNotes(): NoteSummary[] {
  const notes = readdirSync(notesDir)
    .filter((file) => file.endsWith(".json"))
    .map((file) => JSON.parse(readFileSync(path.join(notesDir, file), "utf8")) as Note);
  return visibleNotes(notes).map(({ slug, title, summary, published_on }) => ({
    slug,
    title,
    summary,
    date: published_on,
    minutes: readingMinutes(getNoteText(slug)),
  }));
}
