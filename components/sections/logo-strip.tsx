import type { CSSProperties } from "react";

import { Marquee } from "@/components/effects/marquee";
import { LOGOS } from "@/lib/logos";

/** The logos of the tools Samir works with. They show their own colour on hover. */
export function LogoStrip({ slugs }: { slugs: string[] }) {
  return (
    <Marquee label="Tools I work with">
      {slugs.map((slug) => {
        const logo = LOGOS[slug];
        if (!logo) throw new Error(`No logo for "${slug}" in content/skills.json`);
        return (
          <span
            key={slug}
            className="flex shrink-0 items-center gap-3 pr-10 type-small whitespace-nowrap text-muted lg:pr-14"
          >
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              className="size-6 fill-current transition-colors duration-(--dur-small) hover:text-(--brand)"
              style={{ "--brand": `#${logo.hex}` } as CSSProperties}
            >
              <use href={`/logos.svg#${slug}`} />
            </svg>
            {logo.title}
          </span>
        );
      })}
    </Marquee>
  );
}
