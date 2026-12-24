import { SmartLink } from "./smart-link";
import { Card } from "./card";

export interface NoteSummary {
  slug: string;
  title: string;
  summary: string;
  date: string;
  minutes: number;
}

export function NoteCard({ note }: { note: NoteSummary }) {
  const date = new Date(note.date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return (
    <Card interactive className="flex flex-col gap-3 p-6">
      <p className="type-mono text-subtle">
        <time dateTime={note.date}>{date}</time> · {note.minutes} min read
      </p>
      <h3 className="type-heading">
        <SmartLink href={`/notes/${note.slug}`} className="cover-link">
          {note.title}
        </SmartLink>
      </h3>
      <p className="text-muted">{note.summary}</p>
    </Card>
  );
}
