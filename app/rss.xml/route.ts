import { getContent } from "@/lib/content";
import { getNotes } from "@/lib/notes";
import { siteUrl } from "@/lib/site-url";

export const dynamic = "force-static";

const ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const escape = (text: string) => text.replace(/[&<>"]/g, (sign) => ENTITIES[sign] ?? sign);

/** The notes as a feed. It is valid, but empty, until notes are published. */
export function GET() {
  const { description } = getContent("pages").notes;
  const items = getNotes().map(({ slug, title, summary, date }) => {
    const link = `${siteUrl()}/notes/${slug}`;
    return `<item><title>${escape(title)}</title><link>${link}</link><guid>${link}</guid><pubDate>${new Date(date).toUTCString()}</pubDate><description>${escape(summary)}</description></item>`;
  });
  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${escape(getContent("profile").name)}</title><link>${siteUrl()}</link><description>${escape(description)}</description><language>en-IN</language><atom:link href="${siteUrl()}/rss.xml" rel="self" type="application/rss+xml"/>${items.join("")}</channel></rss>
`;
  return new Response(feed, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
