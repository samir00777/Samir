import { PrintButton } from "@/components/resume/print-button";
import { ResumeContacts } from "@/components/resume/resume-contacts";
import {
  ResumeEntry,
  ResumeJob,
  ResumeProject,
  ResumeSection,
} from "@/components/resume/resume-parts";
import { ResumeLink } from "@/components/ui/resume-link";
import { getContent, getProjects, getSkillGroups } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import { splitEmail } from "@/lib/email";
import { publicSiteUrl } from "@/lib/site-url";

const { title, description } = getContent("pages").resume;
const PROJECTS = 6;

export const metadata = pageMetadata({ title, description, path: "/resume" });

export default function ResumePage() {
  const profile = getContent("profile");
  const site = publicSiteUrl();
  const list = "flex flex-col gap-6 print:gap-2";

  return (
    <div className="container-site pt-10 pb-20 lg:pt-16 lg:pb-28 print:p-0">
      <div className="mb-10 flex flex-wrap gap-3 print:hidden">
        <ResumeLink href={profile.resume_pdf} variant="primary" label="Download PDF" />
        <PrintButton />
      </div>
      <article className="resume flex max-w-3xl flex-col gap-10 print:max-w-none print:gap-2">
        <header className="flex flex-col gap-4 print:gap-1">
          <h1 className="type-display-l">{profile.name}</h1>
          <p className="type-body-l text-muted">
            {profile.role} · {profile.location}
          </p>
          <ResumeContacts
            phone={profile.phone.split(" ")}
            email={splitEmail(profile.email)}
            links={[profile.github, profile.linkedin, ...(site ? [site] : [])]}
          />
        </header>
        <ResumeSection title="Summary">
          <p className="text-muted">{profile.recruiter_summary}</p>
        </ResumeSection>
        <ResumeSection title="Skills">
          <dl className="flex flex-col gap-2 print:gap-0">
            {getSkillGroups().map(({ group, skills }) => (
              <div key={group} className="sm:flex sm:gap-2">
                <dt className="shrink-0 font-medium">{group}:</dt>
                <dd className="text-muted">{skills.map(({ name }) => name).join(", ")}</dd>
              </div>
            ))}
          </dl>
        </ResumeSection>
        <ResumeSection title="Experience">
          <ul className={list}>
            {getContent("experience").map((job) => (
              <ResumeJob key={job.company} job={job} />
            ))}
          </ul>
        </ResumeSection>
        <ResumeSection title="Projects">
          <ul className={list}>
            {getProjects()
              .slice(0, PROJECTS)
              .map((project) => (
                <ResumeProject key={project.slug} project={project} />
              ))}
          </ul>
        </ResumeSection>
        <ResumeSection title="Education">
          <ul className={list}>
            {getContent("education").map(({ degree, school, place, period }) => (
              <ResumeEntry key={degree} title={degree} aside={period}>
                <p className="text-muted">
                  {school}, {place}
                </p>
              </ResumeEntry>
            ))}
          </ul>
        </ResumeSection>
        <ResumeSection title="Certifications">
          <ul className="flex flex-col gap-1 text-muted print:block">
            {getContent("certifications").map(({ name, issuer }) => (
              <li key={name} className="print:inline print:not-last:after:content-['_·_']">
                {name}, {issuer}
              </li>
            ))}
          </ul>
        </ResumeSection>
      </article>
    </div>
  );
}
