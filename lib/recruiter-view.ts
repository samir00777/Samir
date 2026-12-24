"use client";

import { useSyncExternalStore } from "react";

import { track } from "./analytics";
import { VIEW_KEY } from "./recruiter-script";

const CHANGE = "site:view";

const isOn = () => document.documentElement.dataset.view === "recruiter";

export function setRecruiterView(on: boolean) {
  if (on === isOn()) return;
  if (on) document.documentElement.dataset.view = "recruiter";
  else delete document.documentElement.dataset.view;
  try {
    localStorage.setItem(VIEW_KEY, on ? "recruiter" : "full");
  } catch {
    // Storage can be blocked. The view still switches, it is only not remembered.
  }
  track(on ? "recruiter_view_on" : "recruiter_view_off");
  window.dispatchEvent(new Event(CHANGE));
}

export function useRecruiterView(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      window.addEventListener(CHANGE, onChange);
      return () => window.removeEventListener(CHANGE, onChange);
    },
    isOn,
    () => false,
  );
}
