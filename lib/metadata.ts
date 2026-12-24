import type { Metadata } from "next";

import { siteUrl } from "./site-url";

const NAME = "Samir Karavadara";

/** Title, description, canonical address and link previews for one page. */
export function pageMetadata({
  title,
  description,
  path,
  wholeTitle = `${title} — ${NAME}`,
  article,
}: {
  title: string;
  description: string;
  path: string;
  /** Replaces the usual "{Page} — Samir Karavadara". */
  wholeTitle?: string;
  /** The date of a note. */
  article?: { publishedTime: string };
}): Metadata {
  const image = {
    url: `/og${path === "/" ? "/home" : path}`,
    width: 1200,
    height: 630,
    alt: wholeTitle,
  };
  return {
    metadataBase: new URL(siteUrl()),
    title: { absolute: wholeTitle },
    description,
    alternates: { canonical: path },
    openGraph: {
      title: wholeTitle,
      description,
      url: path,
      siteName: NAME,
      locale: "en_IN",
      images: [image],
      ...(article ? { type: "article", ...article } : { type: "website" }),
    },
    twitter: { card: "summary_large_image", title: wholeTitle, description, images: [image] },
  };
}
