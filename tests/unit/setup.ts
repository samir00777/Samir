import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";

/** Media queries that match in the current test, for example reduced motion. */
export const matchingQueries = new Set<string>();

beforeEach(() => {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: [...matchingQueries].some((part) => query.includes(part)),
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
});

afterEach(() => {
  cleanup();
  matchingQueries.clear();
  vi.unstubAllGlobals();
});
