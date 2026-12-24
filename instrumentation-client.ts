import { reportError } from "@/lib/report-error";

window.addEventListener("error", ({ error, message }) => void reportError(error ?? message));
window.addEventListener("unhandledrejection", ({ reason }) => void reportError(reason));
