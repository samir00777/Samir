"use client";

import { useEffect, useState } from "react";

const timeIn = (timeZone: string) =>
  new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit" }).format();

/** The time where Samir is, so a recruiter abroad knows whether to call. */
export function Clock({ city, timeZone }: { city: string; timeZone: string }) {
  const [time, setTime] = useState(() => timeIn(timeZone));

  useEffect(() => {
    const update = () => setTime(timeIn(timeZone));
    update();
    const timer = setInterval(update, 10_000);
    return () => clearInterval(timer);
  }, [timeZone]);

  return (
    <p className="type-mono text-muted tabular-nums">
      {city} · <time suppressHydrationWarning>{time}</time> IST
    </p>
  );
}
