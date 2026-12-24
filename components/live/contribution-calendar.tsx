import { type Day, describeDays, levels } from "@/lib/activity";

/** One square a day, one column a week. The words beside it say the same. */
export function ContributionCalendar({ days }: { days: Day[] }) {
  const level = levels(days);
  return (
    <figure className="flex flex-col gap-3">
      <div aria-hidden className="grid grid-flow-col grid-rows-7 gap-[3px]">
        {days.map(({ date, count }, index) => (
          <span
            key={date}
            title={`${count} on ${date}`}
            className="aspect-square rounded-[2px] bg-surface-3"
            style={
              count > 0
                ? {
                    backgroundColor: `color-mix(in srgb, var(--success) ${(level[index] ?? 0) * 25}%, var(--surface-3))`,
                  }
                : undefined
            }
          />
        ))}
      </div>
      <figcaption className="type-small text-muted">{describeDays(days)}</figcaption>
    </figure>
  );
}
