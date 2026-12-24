import type { ReactNode } from "react";

import { AvailabilityChip } from "@/components/ui/availability";
import { ButtonLink } from "@/components/ui/button";
import { CopyEmail } from "@/components/ui/email";
import { ResumeLink } from "@/components/ui/resume-link";
import { ShowPhone } from "@/components/ui/show-phone";
import { TextLink } from "@/components/ui/text-link";
import { getContent, getProject } from "@/lib/content";
import { splitEmail } from "@/lib/email";

import { FullSiteButton } from "./full-site-button";

export const BRIEF_TITLE = "brief-title";

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-x-6 gap-y-1 border-t border-line py-3 sm:grid-cols-[8.5rem_1fr]">
      <dt className="type-small text-subtle sm:pt-px">{label}</dt>
      <dd className="flex min-w-0 flex-col gap-1 text-[0.9375rem] leading-6">{children}</dd>
    </div>
  );
}

/** "IBM (2), University of Pennsylvania, LearnQuest" */
function issuers(): string {
  const counts = new Map<string, number>();
  for (const { issuer } of getContent("certifications")) {
    counts.set(issuer, (counts.get(issuer) ?? 0) + 1);
  }
  return [...counts].map(([name, count]) => (count > 1 ? `${name} (${count})` : name)).join(", ");
}

/** Everything a recruiter needs in ten seconds, on one screen. */
export function RecruiterBrief() {
  const profile = getContent("profile");
  const { recruiter } = getContent("home");
  return (
    <div
      data-brief=""
      className="container-site grid gap-x-16 gap-y-10 pt-8 pb-10 lg:min-h-[calc(100svh-4rem-1px)] lg:grid-cols-[5fr_7fr] lg:content-center lg:py-6"
    >
      <div className="flex flex-col items-start gap-5 lg:gap-6">
        <div>
          <h1 id={BRIEF_TITLE} tabIndex={-1} className="type-display-l outline-none">
            {profile.name}
          </h1>
          <p className="mt-3 type-body-l">{profile.role}</p>
          <p className="mt-1 type-small text-muted">
            {profile.city}, India · {profile.utc_label}
          </p>
        </div>
        <AvailabilityChip text={profile.availability} />
        <ResumeLink href={profile.resume_pdf} variant="primary" />
        <div className="flex flex-col items-start gap-3">
          <CopyEmail email={splitEmail(profile.email)} size="md" className="-ml-4" />
          <div className="flex flex-wrap gap-3">
            <ButtonLink href={profile.linkedin}>LinkedIn</ButtonLink>
            <ButtonLink href={profile.github}>GitHub</ButtonLink>
            <ShowPhone parts={profile.phone.split(" ")} />
          </div>
        </div>
        <div className="max-lg:hidden">
          <FullSiteButton />
        </div>
      </div>

      <section aria-labelledby="brief-glance">
        <h2 id="brief-glance" className="mb-3 type-heading">
          {recruiter.title}
        </h2>
        <dl className="border-b border-line">
          {getContent("experience").map((job) => (
            <Row key={job.company} label="Internship">
              {`${job.role}, ${job.company} (${job.period})`}
            </Row>
          ))}
          {getContent("education").map((item) => (
            <Row key={item.degree} label="Education">
              {`${item.degree}, ${item.school} (${item.period})`}
            </Row>
          ))}
          <Row label="Strongest stack">{recruiter.stack.join(" · ")}</Row>
          <Row label="Proof">
            {recruiter.proof.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </Row>
          <Row label="Top projects">
            {recruiter.projects.map((slug) => {
              const project = getProject(slug);
              return (
                project && (
                  <span key={slug} className="text-muted">
                    <TextLink href={`/work/${slug}`}>{project.title}</TextLink>
                    {`: ${project.outcome}`}
                  </span>
                )
              );
            })}
          </Row>
          <Row label="Certifications">{issuers()}</Row>
        </dl>
        <div className="mt-4 lg:hidden">
          <FullSiteButton />
        </div>
      </section>
    </div>
  );
}
