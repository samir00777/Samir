import "server-only";

import type { NoteSummary } from "@/components/ui/note-card";

const MINIMUM_PUBLISHED = 2;

/** Published notes, newest first. Empty until two are published, so the page stays hidden. */
export function getNotes(): NoteSummary[] {
  const published: NoteSummary[] = [];
  return published.length >= MINIMUM_PUBLISHED ? published : [];
}
