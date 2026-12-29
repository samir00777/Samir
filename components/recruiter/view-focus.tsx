"use client";

import { useEffect } from "react";

import { isOn, takeFocusRequest, useRecruiterView } from "@/lib/recruiter-view";

/** After a switch, the page starts at the top and the heading of the new view has the focus. */
export function ViewFocus({ brief, full }: { brief: string; full: string }) {
  const on = useRecruiterView();
  useEffect(() => {
    if (!takeFocusRequest()) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    // `on` is still false in the first round when someone switches while the page starts.
    document.getElementById(isOn() ? brief : full)?.focus({ preventScroll: true });
  }, [on, brief, full]);
  return null;
}
