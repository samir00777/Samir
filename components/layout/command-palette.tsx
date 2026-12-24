"use client";

import { Command } from "cmdk";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Dialog } from "@/components/ui/dialog";
import { type EmailParts, joinEmail } from "@/lib/email";
import { addRecent, readRecent } from "@/lib/palette";
import type { NavItem } from "@/lib/site";
import { copyText, showToast } from "@/lib/toast";
import { useToggleRecruiterView } from "@/lib/use-toggle-recruiter-view";

export interface PaletteData {
  pages: NavItem[];
  projects: { slug: string; title: string; keywords: string[] }[];
  notes: { slug: string; title: string }[];
  email: EmailParts;
  resume: string;
  github: string;
  linkedin: string;
}

interface Entry {
  id: string;
  label: string;
  hint: string;
  keywords?: string[];
  run: () => void;
}

const OPEN = "Enter to open";
const group =
  "px-2 pb-2 [&_[cmdk-group-heading]]:type-label [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-4 [&_[cmdk-group-heading]]:pb-2 [&_[cmdk-group-heading]]:text-subtle";

/** Search over every page, project and action. */
export function CommandPalette({ data, onClose }: { data: PaletteData; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [recentIds] = useState(readRecent);
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [, toggleView] = useToggleRecruiterView();

  const goTo = (href: string) => () => router.push(href);
  const openTab = (href: string) => () => void window.open(href, "_blank", "noopener,noreferrer");

  const groups: { heading: string; entries: Entry[] }[] = [
    {
      heading: "Go to",
      entries: data.pages.map(({ href, label }) => ({
        id: `page:${href}`,
        label,
        hint: OPEN,
        run: goTo(href),
      })),
    },
    {
      heading: "Projects",
      entries: data.projects.map(({ slug, title, keywords }) => ({
        id: `project:${slug}`,
        label: title,
        hint: OPEN,
        keywords,
        run: goTo(`/work/${slug}`),
      })),
    },
    {
      heading: "Actions",
      entries: [
        {
          id: "copy-email",
          label: "Copy email",
          hint: "Enter to copy",
          keywords: ["contact", "mail"],
          run: () => void copyText(joinEmail(data.email), "Email copied"),
        },
        {
          id: "resume",
          label: "Download résumé",
          hint: "Enter to download",
          keywords: ["resume", "cv", "pdf"],
          run: () => window.location.assign(data.resume),
        },
        {
          id: "theme",
          label: "Switch theme",
          hint: "Enter to switch",
          keywords: ["dark", "light"],
          run: () => {
            const next = resolvedTheme === "light" ? "dark" : "light";
            setTheme(next);
            showToast(`${next === "dark" ? "Dark" : "Light"} theme on`);
          },
        },
        {
          id: "recruiter-view",
          label: "Switch Recruiter view",
          hint: "R",
          keywords: ["brief", "summary"],
          run: toggleView,
        },
        { id: "github", label: "Open GitHub", hint: OPEN, run: openTab(data.github) },
        { id: "linkedin", label: "Open LinkedIn", hint: OPEN, run: openTab(data.linkedin) },
        {
          id: "api-docs",
          label: "Open the API docs",
          hint: OPEN,
          keywords: ["fastapi", "swagger"],
          run: openTab("/api/docs"),
        },
      ],
    },
    {
      heading: "Notes",
      entries: data.notes.map(({ slug, title }) => ({
        id: `note:${slug}`,
        label: title,
        hint: OPEN,
        run: goTo(`/notes/${slug}`),
      })),
    },
  ];

  const all = groups.flatMap(({ entries }) => entries);
  const recent = query ? [] : recentIds.flatMap((id) => all.find((entry) => entry.id === id) ?? []);
  const shown = [{ heading: "Recent", entries: recent }, ...groups].filter(
    ({ entries }) => entries.length > 0,
  );

  return (
    <Dialog open onClose={onClose} label="Search" className="mt-[12vh] overflow-hidden p-0">
      <Command label="Search pages, projects and actions" loop>
        <Command.Input
          data-autofocus
          value={query}
          onValueChange={setQuery}
          placeholder="Search pages, projects and actions"
          className="h-14 w-full border-b border-line bg-transparent px-5 text-base text-ink outline-none placeholder:text-subtle"
        />
        <Command.List className="max-h-[min(24rem,55vh)] overflow-y-auto overscroll-contain">
          <Command.Empty className="px-5 py-8 text-muted">
            Nothing found. Try a project name or a technology.
          </Command.Empty>
          {shown.map(({ heading, entries }) => (
            <Command.Group key={heading} heading={heading} className={group}>
              {entries.map(({ id, label, hint, keywords, run }) => (
                <Command.Item
                  key={id}
                  value={`${heading}:${id}`}
                  keywords={[label, ...(keywords ?? [])]}
                  onSelect={() => {
                    addRecent(id);
                    onClose();
                    run();
                  }}
                  className="group/row flex min-h-11 cursor-pointer items-center justify-between gap-4 rounded-sm px-3 text-ink data-[selected=true]:bg-surface-3"
                >
                  <span className="truncate">{label}</span>
                  <span className="shrink-0 type-mono text-muted opacity-0 group-data-[selected=true]/row:opacity-100">
                    {hint}
                  </span>
                </Command.Item>
              ))}
            </Command.Group>
          ))}
        </Command.List>
      </Command>
    </Dialog>
  );
}
