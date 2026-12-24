import { ContactForm } from "@/components/contact/contact-form";
import { Clock } from "@/components/layout/clock";
import { AvailabilityChip } from "@/components/ui/availability";
import { ButtonLink } from "@/components/ui/button";
import { CopyEmail } from "@/components/ui/email";
import { GithubIcon } from "@/components/ui/github-icon";
import { PageHeader } from "@/components/ui/page-header";
import { ShowPhone } from "@/components/ui/show-phone";
import { getContent } from "@/lib/content";
import { splitEmail } from "@/lib/email";
import { pageMetadata } from "@/lib/metadata";

const { title, description, lead } = getContent("pages").contact;

export const metadata = pageMetadata({ title: "Contact", description, path: "/contact" });

export default function ContactPage() {
  const profile = getContent("profile");
  const email = splitEmail(profile.email);
  return (
    <div className="container-site pb-20 lg:pb-28">
      <PageHeader title={title} lead={lead} />
      <div className="grid-site gap-y-14">
        <div className="col-span-12 lg:col-span-7">
          <ContactForm email={email} />
        </div>
        <aside
          aria-labelledby="direct"
          className="col-span-12 flex flex-col items-start gap-5 self-start rounded-lg border border-line-strong bg-surface p-6 lg:col-span-4 lg:col-start-9"
        >
          <h2 id="direct" className="type-heading">
            Or reach me directly
          </h2>
          <CopyEmail email={email} size="md" className="-ml-4 max-w-full" />
          <div className="flex flex-wrap gap-3">
            <ButtonLink href={profile.linkedin}>LinkedIn</ButtonLink>
            <ButtonLink href={profile.github}>
              <GithubIcon />
              GitHub
            </ButtonLink>
            <ShowPhone parts={profile.phone.split(" ")} />
          </div>
          <AvailabilityChip text={profile.availability} />
          <Clock city={profile.city} timeZone={profile.time_zone} />
        </aside>
      </div>
    </div>
  );
}
