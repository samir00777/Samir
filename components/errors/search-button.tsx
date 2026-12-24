"use client";

import { Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { openPalette } from "@/lib/palette";

export function SearchButton() {
  return (
    <Button size="lg" onClick={openPalette}>
      <Search aria-hidden className="size-4" strokeWidth={1.5} />
      Search (Ctrl K)
    </Button>
  );
}
