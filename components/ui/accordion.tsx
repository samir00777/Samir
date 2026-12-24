import { Plus } from "lucide-react";
import type { ReactNode } from "react";

/** Questions that open in place. Native details elements, so they work without JavaScript. */
export function Accordion({ items }: { items: { title: string; content: ReactNode }[] }) {
  return (
    <div className="border-t border-line-strong">
      {items.map(({ title, content }) => (
        <details key={title} className="group/item border-b border-line-strong">
          <summary className="flex min-h-14 list-none items-center justify-between gap-6 py-4 [&::-webkit-details-marker]:hidden">
            <h3 className="type-heading">{title}</h3>
            <Plus
              aria-hidden
              className="size-5 shrink-0 text-subtle transition-transform duration-(--dur-small) ease-standard group-open/item:rotate-45"
              strokeWidth={1.5}
            />
          </summary>
          <div className="prose-width animate-fade pb-6 text-muted">{content}</div>
        </details>
      ))}
    </div>
  );
}
