"use client";

import { useSyncExternalStore } from "react";

import { track } from "./analytics";
import { VIEW_KEY } from "./early-script";

const CHANGE = "site:view";

/** Read from the page itself, so it is right even before React has started. */
export const isOn = () => document.documentElement.dataset.view === "recruiter";

let announcement = "";
let focusWanted = false;

function apply(on: boolean) {
  // From the first switch on, the view that appears fades in (see motion.css).
  document.documentElement.dataset.viewChange = "";
  if (on) document.documentElement.dataset.view = "recruiter";
  else delete document.documentElement.dataset.view;
  announcement = `Recruiter view ${on ? "on" : "off"}`;
  window.dispatchEvent(new Event(CHANGE));
}

export function setRecruiterView(on: boolean) {
  focusWanted = true;
  if (on === isOn()) return;
  try {
    localStorage.setItem(VIEW_KEY, on ? "recruiter" : "full");
  } catch {
    // Storage can be blocked. The view still switches, it is only not remembered.
  }
  track(on ? "recruiter_view_on" : "recruiter_view_off");
  apply(on);
}

/** True once after a visitor switched the view, so the new view can take the focus. */
export function takeFocusRequest(): boolean {
  const wanted = focusWanted;
  focusWanted = false;
  return wanted;
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE, onChange);
  return () => window.removeEventListener(CHANGE, onChange);
}

export function useRecruiterView(): boolean {
  return useSyncExternalStore(subscribe, isOn, () => false);
}

/** What screen readers hear after a switch. Empty until the first one. */
export function useViewAnnouncement(): string {
  return useSyncExternalStore(
    subscribe,
    () => announcement,
    () => "",
  );
}
