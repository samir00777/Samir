import { ButtonLink } from "@/components/ui/button";
import { EmailButton, EmailLink, EmailText } from "@/components/ui/email";
import { SmartLink } from "@/components/ui/smart-link";
import { TextLink } from "@/components/ui/text-link";
import { getContent, getProjects } from "@/lib/content";
import { splitEmail } from "@/lib/email";
import { allPages } from "@/lib/site";

import { Clock } from "./clock";

const link =
  "inline-flex min-h-8 items-center rounded-[2px] text-muted decoration-1 underline-offset-4 transition-colors duration-(--dur-micro) hover:text-ink hover:underline";

/** The closing call to action and the footer, on every page. */
export function Footer({ hasNotes }: { hasNotes: boolean }) {
  const profile = getContent("profile");
  const email = splitEmail(profile.email);
  const columns = [
    { title: "Site", links: allPages(hasNotes) },
    {
      title: "Work",
      links: getProjects()
        .filter((project) => project.featured)
        .map(({ slug, title }) => ({ href: `/work/${slug}`, label: title })),
    },
  ];

  return (
    <footer className="mt-12 border-t border-line lg:mt-20 print:hidden">
      <div className="container-site">
        <section aria-labelledby="closing-title" className="flex flex-col gap-8 py-16 lg:py-28">
          <h2 id="closing-title" data-reveal="" className="type-display-l">
            {getContent("home").closing}
          </h2>
          <div className="flex flex-wrap gap-3">
            <EmailButton email={email} />
            <ButtonLink href={profile.linkedin} size="lg">
              LinkedIn
            </ButtonLink>
            <ButtonLink href={profile.github} size="lg">
              GitHub
            </ButtonLink>
          </div>
        </section>

        <div className="grid grid-cols-2 gap-x-6 gap-y-10 border-t border-line py-12 md:grid-cols-[1fr_1fr_1.4fr_auto]">
          {columns.map(({ title, links }) => (
            <nav key={title} aria-label={`${title} links`}>
              <p className="mb-3 type-label text-subtle">{title}</p>
              <ul>
                {links.map(({ href, label }) => (
                  <li key={href}>
                    <SmartLink href={href} className={link}>
                      {label}
                    </SmartLink>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <div className="col-span-2 md:col-span-1">
            <p className="mb-3 type-label text-subtle">Elsewhere</p>
            <ul>
              <li>
                <SmartLink href={profile.github} className={link}>
                  GitHub
                </SmartLink>
              </li>
              <li>
                <SmartLink href={profile.linkedin} className={link}>
                  LinkedIn
                </SmartLink>
              </li>
              <li>
                <EmailLink email={email} className={link}>
                  <EmailText email={email} />
                </EmailLink>
              </li>
            </ul>
          </div>
          <div className="col-span-2 md:col-span-1">
            <Clock city={profile.city} timeZone={profile.time_zone} />
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-line py-8 type-small text-subtle">
          <p>
            Built with Next.js and a Python FastAPI backend ·{" "}
            <TextLink href={profile.site_repo}>Source</TextLink> ·{" "}
            <TextLink href="/api/docs">API docs</TextLink> · © {new Date().getFullYear()}{" "}
            {profile.name}
          </p>
          <p>No cookies. No tracking pixels.</p>
        </div>
      </div>
    </footer>
  );
}
