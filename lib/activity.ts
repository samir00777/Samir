/** What GET /api/github/activity returns: api/_core/models/github.py. */
export interface Activity {
  updated_at: string;
  commits: { repo: string; message: string; url: string; at: string }[];
  languages: { name: string; percent: number }[];
  contributions: Day[] | null;
}

export interface Day {
  date: string;
  count: number;
}

export function isActivity(data: unknown): data is Activity {
  const activity = data as Partial<Activity> | null;
  return (
    typeof activity?.updated_at === "string" &&
    Array.isArray(activity.commits) &&
    Array.isArray(activity.languages)
  );
}

const UNITS = [
  ["year", 31_536_000],
  ["month", 2_592_000],
  ["day", 86_400],
  ["hour", 3_600],
  ["minute", 60],
] as const;

const relative = new Intl.RelativeTimeFormat("en-GB", { style: "short" });

/** "12 min ago". */
export function timeAgo(time: string, now: number): string {
  const seconds = Math.max(0, (now - Date.parse(time)) / 1000);
  for (const [unit, size] of UNITS) {
    if (seconds >= size) return relative.format(-Math.floor(seconds / size), unit);
  }
  return "just now";
}

/** 0 for a day without contributions, then 1 to 4 compared with the busiest day. */
export function levels(days: Day[]): number[] {
  const most = Math.max(1, ...days.map(({ count }) => count));
  return days.map(({ count }) => Math.ceil((count / most) * 4));
}

/** The calendar in words, for people who cannot see the squares. */
export function describeDays(days: Day[]): string {
  const total = days.reduce((sum, { count }) => sum + count, 0);
  return `${total} ${total === 1 ? "contribution" : "contributions"} in the last 26 weeks`;
}
