"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

import { track } from "@/lib/analytics";
import { isTyping, PALETTE_EVENT } from "@/lib/palette";
import { useToggleRecruiterView } from "@/lib/use-toggle-recruiter-view";

import type { PaletteData } from "./command-palette";

const CommandPalette = dynamic(
  () => import("./command-palette").then((module) => module.CommandPalette),
  { ssr: false },
);

/** Listens for the shortcuts. The palette itself loads the first time it opens. */
export function CommandHost({ data }: { data: PaletteData }) {
  const [open, setOpen] = useState(false);
  const [on, toggleView] = useToggleRecruiterView();
  const [changed, setChanged] = useState(false);

  useEffect(() => {
    const show = () => {
      setOpen(true);
      track("palette_open");
    };
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (key === "k" && (event.ctrlKey || event.metaKey) && !event.altKey) {
        event.preventDefault();
        setOpen((current) => !current);
        return;
      }
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
      if (isTyping(event.target) || document.querySelector("dialog[open]")) return;
      if (key === "/") {
        event.preventDefault();
        show();
      } else if (key === "r") {
        setChanged(true);
        toggleView();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(PALETTE_EVENT, show);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(PALETTE_EVENT, show);
    };
  }, [toggleView]);

  return (
    <>
      <p role="status" className="sr-only">
        {changed || on ? `Recruiter view ${on ? "on" : "off"}` : ""}
      </p>
      {open && <CommandPalette data={data} onClose={() => setOpen(false)} />}
    </>
  );
}
