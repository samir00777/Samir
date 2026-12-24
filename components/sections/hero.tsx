import type { CSSProperties } from "react";

import { GridPattern } from "@/components/effects/grid-pattern";
import { Magnet } from "@/components/effects/magnet";
import { AvailabilityChip } from "@/components/ui/availability";
import { ButtonLink } from "@/components/ui/button";
import { CodeWindow } from "@/components/ui/code-window";
import { CopyEmail } from "@/components/ui/email";
import { ResumeLink } from "@/components/ui/resume-link";
import { ShowMoreCode } from "@/components/ui/show-more";
import { getContent, getExcerpt } from "@/lib/content";
import { splitEmail } from "@/lib/email";

export const HERO_TITLE = "hero-title";

const delay = (ms: number) => ({ "--intro-delay": `${ms}ms` }) as CSSProperties;

/** Who Samir is, what he wants, that he is available, and real code. */
export function Hero() {
  const { hero } = getContent("home");
  const profile = getContent("profile");
  const [before, after] = hero.headline_second.split(hero.highlight);

  return (
    <section aria-labelledby={HERO_TITLE} className="relative isolate overflow-x-clip">
      <GridPattern className="h-[44rem]" />
      <div
        aria-hidden
        className="intro-sweep pointer-events-none absolute -top-40 left-0 -z-10 h-[60rem] w-1/2 bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--link)_14%,transparent),transparent)] opacity-0"
      />
      <div className="container-site flex flex-col pt-10 pb-12 lg:pt-14 lg:pb-16">
        <p
          className="intro-fade mb-5 type-label text-muted max-sm:tracking-[0.04em]"
          style={delay(80)}
        >
          {hero.eyebrow}
        </p>
        <h1 id={HERO_TITLE} tabIndex={-1} className="type-display-xl outline-none">
          <span className="block overflow-hidden pb-[0.12em]">
            <span className="intro-rise block" style={delay(160)}>
              {hero.headline_first}{" "}
            </span>
          </span>
          <span className="-mt-[0.12em] block overflow-hidden pb-[0.14em] text-muted">
            <span className="intro-rise block" style={delay(220)}>
              {before}
              <span className="relative whitespace-nowrap text-ink">
                <span
                  aria-hidden
                  className="highlighter absolute inset-x-[-0.04em] bottom-[-0.02em] h-[0.11em] origin-left -skew-x-12 bg-yellow"
                />
                <span className="relative">{hero.highlight}</span>
              </span>
              {after}
            </span>
          </span>
        </h1>

        <div className="mt-8 grid-site gap-y-10 lg:mt-10">
          <div className="col-span-12 flex flex-col items-start gap-6 lg:col-span-6 xl:pr-10">
            <p className="intro-fade type-body-l text-muted" style={delay(520)}>
              {hero.copy}
            </p>
            <div className="intro-fade" style={delay(600)}>
              <AvailabilityChip text={profile.availability} />
            </div>
            <div className="intro-fade flex flex-wrap items-center gap-3" style={delay(640)}>
              <Magnet>
                <ButtonLink href="#selected-work" variant="primary" size="lg">
                  View my work
                </ButtonLink>
              </Magnet>
              <ResumeLink href={profile.resume_pdf} />
            </div>
            <div className="intro-fade -mt-3 -ml-5" style={delay(680)}>
              <CopyEmail email={splitEmail(profile.email)} />
            </div>
          </div>
          <div className="intro-slide col-span-12 min-w-0 lg:col-span-6" style={delay(760)}>
            <ShowMoreCode>
              <CodeWindow excerpts={hero.excerpts.map(getExcerpt)} rotate />
            </ShowMoreCode>
          </div>
        </div>
      </div>
    </section>
  );
}
