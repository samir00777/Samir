"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";

const row = "flex min-h-11 items-center justify-between gap-4 py-3 type-small";

/** PassDrive's cookie settings. Here the choice lives in state only, because this site has no cookies. */
export function ConsentPanel() {
  const [choice, setChoice] = useState<{ analytics: boolean } | null>(null);
  const [open, setOpen] = useState(false);
  const [analytics, setAnalytics] = useState(false);

  const choose = (allowed: boolean) => {
    setAnalytics(allowed);
    setChoice({ analytics: allowed });
    setOpen(false);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <p className="font-medium text-ink">Your cookie choices</p>
        <p className="type-small text-muted">
          Necessary cookies keep the site safe. Analytics stay off unless you accept them.
        </p>
      </div>
      {open && (
        <div className="flex flex-col divide-y divide-line rounded-sm border border-line-strong bg-surface-2 px-4">
          <p className={row}>
            <span className="text-ink">Necessary</span>
            <span className="text-muted">Always on</span>
          </p>
          <label className={`${row} cursor-pointer`}>
            <span className="text-ink">Analytics</span>
            <input
              type="checkbox"
              checked={analytics}
              onChange={(event) => setAnalytics(event.target.checked)}
              className="size-5 accent-(--link)"
            />
          </label>
        </div>
      )}
      <div className="flex flex-wrap gap-3">
        <Button variant="primary" onClick={() => choose(open ? analytics : true)}>
          {open ? "Save choices" : "Accept"}
        </Button>
        <Button onClick={() => choose(false)}>Reject</Button>
        <Button variant="ghost" aria-expanded={open} onClick={() => setOpen(!open)}>
          Settings
        </Button>
      </div>
      <p role="status" className="min-h-6 type-small text-muted">
        {choice && (
          <>
            Saved: necessary on, analytics{" "}
            <span className="font-medium text-ink">{choice.analytics ? "on" : "off"}</span>.
          </>
        )}
      </p>
    </div>
  );
}
