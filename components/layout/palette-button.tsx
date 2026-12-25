"use client";

import { Search } from "lucide-react";
import { useSyncExternalStore } from "react";

import { openPalette } from "@/lib/palette";

const never = () => () => undefined;
const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform);

export function PaletteButton() {
  const mac = useSyncExternalStore(never, isMac, () => false);
  const keys = mac ? "⌘K" : "Ctrl K";
  return (
    <button
      type="button"
      onClick={(event) => {
        event.currentTarget.focus();
        openPalette();
      }}
      aria-keyshortcuts="Control+K Meta+K /"
      className="inline-flex h-10 items-center gap-2 rounded-sm border border-line-strong px-3 type-mono text-muted transition-colors duration-(--dur-micro) hover:border-input hover:text-ink"
    >
      <Search aria-hidden className="size-4" strokeWidth={1.5} />
      <span className="sr-only">Search</span>
      <kbd className="font-mono">{keys}</kbd>
    </button>
  );
}
