import { notFound } from "next/navigation";

import { NoteCard } from "@/components/ui/note-card";
import { PageHeader } from "@/components/ui/page-header";
import { getContent } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import { getNotes } from "@/lib/notes";

const { title, description, lead } = getContent("pages").notes;

export const metadata = pageMetadata({ title, description, path: "/notes" });

export default function NotesPage() {
  const notes = getNotes();
  if (notes.length === 0) notFound();
  return (
    <div className="container-site pb-20 lg:pb-28">
      <PageHeader title={title} lead={lead} />
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
        {notes.map((note) => (
          <li key={note.slug} className="flex *:w-full">
            <NoteCard note={note} />
          </li>
        ))}
      </ul>
    </div>
  );
}
