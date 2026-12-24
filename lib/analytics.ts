type AnalyticsEvent =
  | "recruiter_view_on"
  | "recruiter_view_off"
  | "resume_download"
  | "email_copy"
  | "contact_sent"
  | "playground_run"
  | "palette_open";

declare global {
  interface Window {
    va?: (event: "event", properties: { name: string }) => void;
  }
}

/** Counts an action without cookies or personal data. Does nothing when analytics is off. */
export function track(name: AnalyticsEvent) {
  window.va?.("event", { name });
}
