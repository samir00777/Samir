import type { CSSProperties } from "react";
import {
  siDjango,
  siDocker,
  siFastapi,
  siFlask,
  siGit,
  siGithubactions,
  siMongodb,
  siMysql,
  siPostgresql,
  siPython,
  siReact,
  siTailwindcss,
  siTypescript,
} from "simple-icons";

import { Marquee } from "@/components/effects/marquee";

const LOGOS = Object.fromEntries(
  [
    siPython,
    siDjango,
    siFastapi,
    siFlask,
    siPostgresql,
    siMysql,
    siMongodb,
    siDocker,
    siGit,
    siGithubactions,
    siReact,
    siTypescript,
    siTailwindcss,
  ].map((logo) => [logo.slug, logo]),
);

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
              <path d={logo.path} />
            </svg>
            {logo.title}
          </span>
        );
      })}
    </Marquee>
  );
}
