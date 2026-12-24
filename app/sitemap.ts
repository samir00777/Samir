import type { MetadataRoute } from "next";

import { getProjects } from "@/lib/content";
import { getNotes } from "@/lib/notes";
import { allPages } from "@/lib/site";
import { siteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const notes = getNotes();
  const url = (path: string) => `${siteUrl()}${path === "/" ? "" : path}`;
  return [
    ...allPages(notes.length > 0).map(({ href }) => ({ url: url(href) })),
    ...getProjects().map(({ slug }) => ({ url: url(`/work/${slug}`) })),
    ...notes.map(({ slug, date }) => ({ url: url(`/notes/${slug}`), lastModified: date })),
  ];
}
