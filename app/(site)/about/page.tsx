import { JsonLd } from "@/components/layout/json-ld";
import { Certifications } from "@/components/sections/experience";
import { Portrait } from "@/components/sections/portrait";
import { PageHeader } from "@/components/ui/page-header";
import { TextLink } from "@/components/ui/text-link";
import { Timeline, TimelineItem } from "@/components/ui/timeline";
import { getContent } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import { profilePageData } from "@/lib/structured-data";

const { title, description, lead, story, timeline } = getContent("pages").about;

export const metadata = pageMetadata({ title, description, path: "/about" });

export default function AboutPage() {
  return (
    <div className="container-site pb-20 lg:pb-28">
      <JsonLd data={profilePageData()} />
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between lg:gap-16">
        <PageHeader title={title} lead={lead} />
        <Portrait className="mb-10 lg:mb-14" />
      </div>
      <div className="grid-site gap-y-16">
        <div className="col-span-12 flex flex-col gap-5 lg:col-span-7">
          {story.map((paragraph) => (
            <p key={paragraph} className="prose-width">
              {paragraph}
            </p>
          ))}
          <p className="mt-3">
            <TextLink href="/now">What I’m doing now</TextLink>
          </p>
        </div>
        <section aria-labelledby="rules" className="col-span-12 lg:col-span-5">
          <h2 id="rules" className="mb-4 type-heading">
            Four rules I build by
          </h2>
          <ol>
            {getContent("home").rules.map((rule) => (
              <li key={rule.title} className="border-t border-line-strong py-4 last:border-b">
                <p className="font-medium">{rule.title}</p>
                <p className="mt-1 type-small text-muted">{rule.short}</p>
              </li>
            ))}
          </ol>
        </section>
        <section aria-labelledby="timeline" className="col-span-12">
          <h2 id="timeline" className="mb-8 type-display-m">
            Timeline
          </h2>
          <Timeline>
            {timeline.map(({ when, what }) => (
              <TimelineItem key={when} when={when}>
                <p>{what}</p>
              </TimelineItem>
            ))}
          </Timeline>
        </section>
        <section aria-labelledby="certifications" className="col-span-12">
          <h2 id="certifications" className="mb-8 type-display-m">
            Certifications
          </h2>
          <Certifications />
        </section>
      </div>
    </div>
  );
}
