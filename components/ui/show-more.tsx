"use client";

import { type ReactNode, useState } from "react";

import { Button } from "./button";

/** On phones a long code excerpt starts with eight lines. Wider screens always show all of it. */
export function ShowMoreCode({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div data-short={!open || undefined} className="group/more relative min-w-0">
      {children}
      {!open && (
        <Button onClick={() => setOpen(true)} className="mt-3 w-full lg:hidden">
          Show more code
        </Button>
      )}
    </div>
  );
}
