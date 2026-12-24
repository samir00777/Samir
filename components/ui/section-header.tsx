import { cn } from "@/lib/cn";
import type { SectionIntro } from "@/types/content";

/** Opens a section: a numbered eyebrow, the title and one line of introduction. */
export function SectionHeader({
  intro,
  index,
  id,
  className,
}: {
  intro: SectionIntro;
  /** Position on the page, shown as "01 / Selected work". */
  index?: number;
  /** Id of the heading, so the section can name itself with aria-labelledby. */
  id?: string;
  className?: string;
}) {
  return (
    <header className={cn("flex flex-col items-start gap-4", className)} data-reveal="">
      {intro.eyebrow && (
        <p className="type-label text-subtle">
          {index !== undefined && (
            <span aria-hidden>{String(index).padStart(2, "0")}&nbsp;/&nbsp;</span>
          )}
          {intro.eyebrow}
        </p>
      )}
      <h2 id={id} className="max-w-[18ch] type-display-l">
        {intro.title}
      </h2>
      {intro.intro && <p className="max-w-[52ch] type-body-l text-muted">{intro.intro}</p>}
    </header>
  );
}
