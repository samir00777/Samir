import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { textComponents } from "@/components/case-study/case-text";
import { JsonLd } from "@/components/layout/json-ld";
import { ReadingProgress } from "@/components/layout/reading-progress";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { formatDate } from "@/lib/format";
import { pageMetadata } from "@/lib/metadata";
import { getNotes } from "@/lib/notes";
import { noteData } from "@/lib/structured-data";

const findNote = (slug: string) => getNotes().find((note) => note.slug === slug);

export async function generateMetadata({ params }: PageProps<"/notes/[slug]">): Promise<Metadata> {
  const note = findNote((await params).slug);
  if (!note) return {};
  return pageMetadata({
    title: note.title,
    description: note.summary,
    path: `/notes/${note.slug}`,
    article: { publishedTime: note.date },
  });
}

export default async function NotePage({ params }: PageProps<"/notes/[slug]">) {
  const { slug } = await params;
  const note = findNote(slug);
  if (!note) notFound();

  const { default: Text } = await import(`@/content/notes/${slug}.mdx`);
  return (
    <>
      <JsonLd data={noteData(note)} />
      <ReadingProgress />
      <article className="container-site pt-8 pb-20 lg:pt-12 lg:pb-28">
        <Breadcrumbs items={[{ label: "Notes", href: "/notes" }, { label: note.title }]} />
        <header className="mt-8 mb-14 flex flex-col items-start gap-5">
          <h1 className="max-w-[22ch] type-display-l">{note.title}</h1>
          <p className="type-mono text-subtle">
            <time dateTime={note.date}>{formatDate(note.date)}</time> · {note.minutes} min read
          </p>
        </header>
        <div className="max-w-3xl">
          <Text components={textComponents} />
        </div>
      </article>
    </>
  );
}
