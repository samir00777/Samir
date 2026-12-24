import { Download, Mail } from "lucide-react";
import type { Metadata } from "next";
import type { ReactNode } from "react";

import { AskPanel } from "@/components/ask/ask-panel";
import { AskSheet } from "@/components/ask/ask-sheet";
import { Marquee } from "@/components/effects/marquee";
import { GridPattern } from "@/components/effects/grid-pattern";
import { Magnet } from "@/components/effects/magnet";
import { ReadingProgress } from "@/components/layout/reading-progress";
import { Accordion } from "@/components/ui/accordion";
import { Alert } from "@/components/ui/alert";
import { AvailabilityChip } from "@/components/ui/availability";
import { Badge, type BadgeKind, Chip } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Button, ButtonLink, IconButton } from "@/components/ui/button";
import { CalloutLine } from "@/components/ui/callout";
import { CodeWindow } from "@/components/ui/code-window";
import { CopyButton } from "@/components/ui/copy-button";
import { Monogram } from "@/components/ui/monogram";
import { NoteCard } from "@/components/ui/note-card";
import { CompactProjectCard, ProjectCard, ProjectRow } from "@/components/ui/project-card";
import { Receipt } from "@/components/ui/receipt";
import { SectionHeader } from "@/components/ui/section-header";
import { Stat } from "@/components/ui/stat";
import { Terminal } from "@/components/ui/terminal";
import { TextLink } from "@/components/ui/text-link";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Timeline, TimelineItem } from "@/components/ui/timeline";
import { Toc } from "@/components/ui/toc";
import { getContent, getExcerpt, getProjects } from "@/lib/content";

import { DialogDemo, FeedbackDemo, FormDemo, TabsDemo } from "./demos";

export const metadata: Metadata = {
  title: "Style guide",
  robots: { index: false, follow: false },
};

const COLOURS = [
  ["canvas", "bg-canvas"],
  ["surface", "bg-surface"],
  ["surface-2", "bg-surface-2"],
  ["surface-3", "bg-surface-3"],
  ["line-strong", "bg-line-strong"],
  ["input", "bg-input"],
  ["muted", "bg-muted"],
  ["link", "bg-link"],
  ["yellow", "bg-yellow"],
  ["python-blue", "bg-python-blue"],
  ["success", "bg-success"],
  ["danger", "bg-danger"],
] as const;

const BADGES: BadgeKind[] = ["major", "internship", "client", "personal", "in_progress", "private"];

const TYPE = [
  ["Display XL", "type-display-xl"],
  ["Display L", "type-display-l"],
  ["Display M", "type-display-m"],
  ["Heading", "type-heading"],
  ["Body L", "type-body-l"],
  ["Body", "type-body"],
  ["Small", "type-small"],
  ["Mono label", "type-label"],
  ["Code", "type-code"],
] as const;

const SECTIONS = [
  { id: "colour", label: "Colour" },
  { id: "type", label: "Type" },
  { id: "actions", label: "Actions" },
  { id: "proof", label: "Proof" },
  { id: "code", label: "Code" },
  { id: "cards", label: "Cards" },
  { id: "forms", label: "Forms" },
  { id: "structure", label: "Structure" },
];

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="flex flex-col gap-8 border-t border-line py-12"
    >
      <h2 id={`${id}-title`} className="type-heading">
        {title}
      </h2>
      {children}
    </section>
  );
}

const Row = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-wrap items-center gap-3">{children}</div>
);

export default function StyleGuidePage() {
  const home = getContent("home");
  const profile = getContent("profile");
  const projects = getProjects();
  const [first, second, third] = projects;
  const privateReceipt = home.rules.flatMap((rule) => rule.receipts).find((item) => !item.url);

  return (
    <main id="main" className="relative container-site py-16">
      <ReadingProgress />
      <GridPattern className="h-[640px]" />
      <div className="mb-12 flex items-center justify-between">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Style guide" }]} />
        <ThemeToggle />
      </div>
      <h1 className="mb-12 type-display-l">Style guide</h1>

      <div className="gap-12 xl:grid xl:grid-cols-[1fr_13rem]">
        <div className="min-w-0">
          <Section id="colour" title="Colour">
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
              {COLOURS.map(([name, className]) => (
                <li key={name} className="flex flex-col gap-2">
                  <span
                    aria-hidden
                    className={`h-16 rounded-sm border border-line-strong ${className}`}
                  />
                  <span className="type-mono text-muted">{name}</span>
                </li>
              ))}
            </ul>
            <div aria-hidden className="h-0.5 bg-(image:--python-line)" />
          </Section>

          <Section id="type" title="Type">
            {TYPE.map(([name, className]) => (
              <div key={name} className="flex flex-col gap-1">
                <p className="type-mono text-subtle">{name}</p>
                <p className={className}>Payments, once. ₹249 for 30 days.</p>
              </div>
            ))}
          </Section>

          <Section id="actions" title="Actions">
            <Row>
              <Button variant="primary">View my work</Button>
              <Button>Download résumé</Button>
              <Button variant="ghost">Cancel</Button>
              <Button variant="primary" loading>
                Send message
              </Button>
              <Button disabled>Send message</Button>
            </Row>
            <Row>
              <Magnet>
                <ButtonLink href="/work" variant="primary" size="lg">
                  View my work
                </ButtonLink>
              </Magnet>
              <ButtonLink href={profile.resume_pdf} size="lg">
                <Download aria-hidden className="size-5" strokeWidth={1.5} />
                Download résumé
              </ButtonLink>
              <IconButton label="Email me" size="lg" variant="secondary">
                <Mail aria-hidden className="size-5" strokeWidth={1.5} />
              </IconButton>
              <CopyButton
                text="example"
                label="Copy the example"
                message="Example copied"
                variant="ghost"
                size="lg"
              >
                Copy example
              </CopyButton>
            </Row>
            <Row>
              <TextLink href="/about">A link to a page</TextLink>
              <TextLink href={profile.github}>A link to GitHub</TextLink>
            </Row>
            <Row>
              <DialogDemo />
              <FeedbackDemo />
            </Row>
          </Section>

          <Section id="proof" title="Proof">
            <Row>
              {BADGES.map((kind) => (
                <Badge key={kind} kind={kind} />
              ))}
              <Chip>Django 5.2</Chip>
            </Row>
            <AvailabilityChip text={profile.availability} className="self-start" />
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {home.stats.map((metric) => (
                <Stat key={metric.label} metric={metric} />
              ))}
            </div>
            <div data-reveal="" className="flex flex-wrap items-center gap-4">
              <p className="type-heading">{home.rules[0]?.title}</p>
              <CalloutLine />
              {home.rules[0]?.receipts.map((receipt) => (
                <Receipt key={receipt.label} receipt={receipt} />
              ))}
            </div>
            {privateReceipt && <Receipt receipt={privateReceipt} />}
          </Section>

          <Section id="code" title="Code">
            <CodeWindow excerpts={home.hero.excerpts.map(getExcerpt)} rotate />
            <CodeWindow excerpts={[getExcerpt("balmoral-merge-cart")]} />
            <Terminal
              command="curl https://example.com/api/health"
              result={{ status: 200, ms: 42 }}
              actions={
                <Button size="md" variant="ghost">
                  Run
                </Button>
              }
            >
              <pre className="p-4 type-code">{'{ "status": "ok" }'}</pre>
            </Terminal>
          </Section>

          <Section id="assistant" title="Assistant">
            <AskPanel
              copy={{ placeholder: home.ask_placeholder, suggestions: home.ask_suggestions }}
            />
            <AskSheet
              title={home.ask.title}
              copy={{ placeholder: home.ask_placeholder, suggestions: home.ask_suggestions }}
            />
          </Section>

          <Section id="cards" title="Cards">
            <div className="grid gap-6 lg:grid-cols-2">
              {first && <ProjectCard project={first} beam />}
              {second && <ProjectCard project={second} />}
              {third && <ProjectCard project={third} />}
              <NoteCard
                note={{
                  slug: "example",
                  title: "Example note",
                  summary: "One sentence that says what the reader will learn.",
                  date: "2026-12-24",
                  minutes: 4,
                }}
              />
            </div>
            <div className="border-t border-line-strong">
              {projects.slice(4, 6).map((project) => (
                <ProjectRow key={project.slug} project={project} />
              ))}
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {projects.slice(4, 7).map((project) => (
                <CompactProjectCard key={project.slug} project={project} />
              ))}
            </div>
          </Section>

          <Section id="forms" title="Forms">
            <FormDemo />
            <div className="grid gap-4">
              <Alert tone="info">The API answers from the same content files as this site.</Alert>
              <Alert tone="success">Thanks. Your message is in my inbox.</Alert>
              <Alert tone="error">That didn’t go through. Try again, or email me directly.</Alert>
            </div>
          </Section>

          <Section id="structure" title="Structure">
            <SectionHeader intro={home.selected_work} index={1} />
            <TabsDemo />
            <Accordion
              items={getContent("faq").map(({ question, answer }) => ({
                title: question,
                content: <p>{answer}</p>,
              }))}
            />
            <Timeline>
              {getContent("pages").about.timeline.map(({ when, what }) => (
                <TimelineItem key={when} when={when}>
                  <p>{what}</p>
                </TimelineItem>
              ))}
            </Timeline>
            <Marquee label="Example strip">
              {getContent("skills").logos.map((name) => (
                <span key={name} className="px-6 text-muted">
                  {name}
                </span>
              ))}
            </Marquee>
            <span className="group/mark self-start">
              <Monogram />
            </span>
          </Section>
        </div>
        <aside className="hidden xl:block">
          <div className="sticky top-12 pt-12">
            <Toc items={SECTIONS} />
          </div>
        </aside>
      </div>
    </main>
  );
}
