export interface TriedRequest {
  status: number;
  ms: number;
  body: unknown;
}

/** Calls one address of the API and measures it. Null when no JSON came back. */
export async function tryApi(path: string): Promise<TriedRequest | null> {
  const start = performance.now();
  try {
    const response = await fetch(path, {
      cache: "no-store",
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(15_000),
    });
    const body: unknown = await response.json();
    return { status: response.status, ms: Math.round(performance.now() - start), body };
  } catch {
    return null;
  }
}
