import "server-only";

import { type Activity, isActivity } from "./activity";

/** Where the server finds the Python API. In the browser it is always /api on the same site. */
function apiOrigin(): string {
  const {
    API_PROXY_URL,
    API_PORT = "8000",
    VERCEL_ENV,
    VERCEL_URL,
    VERCEL_PROJECT_PRODUCTION_URL,
  } = process.env;
  if (API_PROXY_URL) return API_PROXY_URL;
  if (VERCEL_ENV === "production") return `https://${VERCEL_PROJECT_PRODUCTION_URL}`;
  if (VERCEL_URL) return `https://${VERCEL_URL}`;
  return `http://127.0.0.1:${API_PORT}`;
}

/** Recent GitHub activity, or null when it cannot be read. It never throws. */
export async function getActivity(): Promise<Activity | null> {
  try {
    const response = await fetch(`${apiOrigin()}/api/github/activity`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(5000),
    });
    const data: unknown = response.ok ? await response.json() : null;
    return isActivity(data) ? data : null;
  } catch {
    return null;
  }
}
