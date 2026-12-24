"use client";

import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";

import { track } from "./analytics";
import { VIEW_KEY } from "./early-script";

const CHANGE = "site:view";

const isOn = () => document.documentElement.dataset.view === "recruiter";

let announcement = "";
let focusWanted = false;

function apply(on: boolean) {
  if (on) document.documentElement.dataset.view = "recruiter";
  else delete document.documentElement.dataset.view;
  announcement = `Recruiter view ${on ? "on" : "off"}`;
  window.dispatchEvent(new Event(CHANGE));
}

/** The two views cross-fade where the browser can do it, and only on the page that has both. */
function crossFade(change: () => void) {
  const root = document.documentElement;
  const still =
    typeof document.startViewTransition !== "function" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    !document.querySelector("[data-brief]");
  if (still) {
    change();
    return;
  }
  root.dataset.viewChange = "";
  const transition = document.startViewTransition(() => flushSync(change));
  transition.ready.catch(() => undefined);
  void transition.finished.finally(() => delete root.dataset.viewChange);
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
  crossFade(() => apply(on));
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
