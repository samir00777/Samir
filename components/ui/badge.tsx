import { Lock } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";
import type { Project } from "@/types/content";

const base =
  "type-mono inline-flex min-h-6 items-center gap-1.5 rounded-sm border px-2 py-0.5 text-left";

/** A small neutral label, for example one item of a stack. */
export function Chip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn(base, "border-line bg-surface-2 text-muted", className)}>{children}</span>
  );
}

const LABELS = {
  internship: "Internship",
  client: "Client project",
  personal: "Personal",
  major: "Major project",
  in_progress: "In progress",
  private: "Private code",
} as const;

export type BadgeKind = keyof typeof LABELS;

export function Badge({ kind }: { kind: BadgeKind }) {
  return (
    <span
      className={cn(
        base,
        kind === "in_progress"
          ? "border-[color-mix(in_srgb,var(--yellow-text)_45%,transparent)] text-yellow-text"
          : "border-line-strong text-ink",
      )}
    >
      {kind === "in_progress" && (
        <span aria-hidden className="size-1.5 rounded-full bg-yellow-text" />
      )}
      {kind === "private" && <Lock aria-hidden className="size-3" strokeWidth={1.5} />}
      {LABELS[kind]}
    </span>
  );
}

export function projectBadges(project: Pick<Project, "types" | "status" | "repo">): BadgeKind[] {
  const kinds: BadgeKind[] = [...project.types];
  if (project.status === "in_progress") kinds.push("in_progress");
  if (!project.repo.public && !project.repo.paused) kinds.push("private");
  return kinds;
}

export function ProjectBadges({ project }: { project: Project }) {
  return (
    <ul aria-label="Kind of project" className="flex flex-wrap gap-1.5">
      {projectBadges(project).map((kind) => (
        <li key={kind} className="flex">
          <Badge kind={kind} />
        </li>
      ))}
    </ul>
  );
}
