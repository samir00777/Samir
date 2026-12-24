import type { ReactNode } from "react";

import { SectionHeader } from "@/components/ui/section-header";
import { cn } from "@/lib/cn";
import type { SectionIntro } from "@/types/content";

/** One block of the home page: a landmark named by its own heading. */
export function Section({
  id,
  intro,
  index,
  children,
  className,
}: {
  id: string;
  intro: SectionIntro;
  index?: number;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn(
        "container-site flex flex-col gap-10 section-gap section-later lg:gap-14",
        className,
      )}
    >
      <SectionHeader intro={intro} index={index} id={`${id}-title`} />
      {children}
    </section>
  );
}
