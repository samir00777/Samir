"use client";

import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { setRecruiterView } from "@/lib/recruiter-view";

export function FullSiteButton() {
  return (
    <Button variant="ghost" onClick={() => setRecruiterView(false)} className="-ml-4">
      See the full site
      <ArrowRight aria-hidden className="size-4" strokeWidth={1.5} />
    </Button>
  );
}
