import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { GithubIcon } from "@/components/ui/github-icon";
import { type Activity, timeAgo } from "@/lib/activity";

import { ContributionCalendar } from "./contribution-calendar";

function ProfileButton({ href }: { href: string }) {
  return (
    <ButtonLink href={href}>
      <GithubIcon className="size-4" />
      See my GitHub
    </ButtonLink>
  );
}

function Languages({ languages }: { languages: Activity["languages"] }) {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="type-label text-subtle">Languages in my public code</h3>
      <ul className="flex flex-col gap-3">
        {languages.map(({ name, percent }) => (
          <li key={name} className="grid grid-cols-[6.5rem_1fr_3rem] items-center gap-3 type-small">
            <span>{name}</span>
            <span aria-hidden className="h-1.5 overflow-hidden rounded-full bg-surface-3">
              <span
                className="block h-full rounded-full bg-python-blue"
                style={{ width: `${percent}%` }}
              />
            </span>
            <span className="text-right type-mono text-muted">{Math.round(percent)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Commits({ commits, now }: { commits: Activity["commits"]; now: number }) {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="type-label text-subtle">Latest commits</h3>
      <ol className="flex flex-col border-b border-line">
        {commits.map(({ repo, message, url, at }) => (
          <li
            key={url}
            className="group/commit relative grid gap-x-6 gap-y-1 border-t border-line py-3.5 sm:grid-cols-[1fr_auto]"
          >
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="cover-link line-clamp-2 min-w-0 wrap-anywhere underline-offset-4 group-hover/commit:underline"
            >
              {message}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            <time dateTime={at} className="type-mono text-subtle sm:row-span-2 sm:pt-1">
              {timeAgo(at, now)}
            </time>
            <span className="type-mono text-muted max-sm:row-start-1">{repo}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** What Samir works on right now. Without an answer from GitHub it is one quiet card. */
export function GitHubActivity({
  activity,
  now,
  profile,
}: {
  activity: Activity | null;
  now: number;
  profile: string;
}) {
  if (!activity) {
    return (
      <Card className="flex flex-wrap items-center justify-between gap-4 p-6">
        <p className="text-muted">GitHub isn’t answering right now. My profile has it all.</p>
        <ProfileButton href={profile} />
      </Card>
    );
  }
  return (
    <div className="flex flex-col gap-8">
      <div className="grid grid-cols-1 gap-x-16 gap-y-12 lg:grid-cols-[7fr_5fr]">
        <Commits commits={activity.commits} now={now} />
        <div className="flex flex-col gap-10">
          {activity.contributions && <ContributionCalendar days={activity.contributions} />}
          <Languages languages={activity.languages} />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <ProfileButton href={profile} />
        <p className="type-mono text-subtle">Updated {timeAgo(activity.updated_at, now)}</p>
      </div>
    </div>
  );
}
