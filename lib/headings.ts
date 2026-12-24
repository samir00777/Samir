import type { TocItem } from "@/components/ui/toc";

/** "The hard part: Fair order" has a kicker, "The hard part", and a title. */
export function splitHeading(text: string): { kicker: string | null; title: string } {
  const at = text.indexOf(": ");
  return at === -1
    ? { kicker: null, title: text }
    : { kicker: text.slice(0, at), title: text.slice(at + 2) };
}

/** The short name of a section, used for its link and in the table of contents. */
const label = (text: string) => {
  const { kicker, title } = splitHeading(text);
  return kicker ?? title;
};

export function headingId(text: string): string {
  return label(text)
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** The sections of an MDX text, for its table of contents. */
export function getHeadings(source: string): TocItem[] {
  return [...source.matchAll(/^## (.+)$/gm)].map(([, text = ""]) => ({
    id: headingId(text.trim()),
    label: label(text.trim()),
  }));
}
