const day = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** "2026-12-24" becomes "24 December 2026". */
export function formatDate(date: string): string {
  return day.format(new Date(date));
}
