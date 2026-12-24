import { afterEach, describe, expect, it, vi } from "vitest";

import { contentSecurityPolicy } from "@/lib/csp";
import { pageMetadata } from "@/lib/metadata";
import { siteUrl } from "@/lib/site-url";

afterEach(() => vi.unstubAllEnvs());

describe("the site address", () => {
  it("prefers the set address, then the one Vercel knows", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://samir.example/");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "samir.vercel.app");
    expect(siteUrl()).toBe("https://samir.example");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "http://localhost:3000");
    expect(siteUrl()).toBe("https://samir.vercel.app");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "");
    expect(siteUrl()).toBe("http://localhost:3000");
  });

  it("names the site in every title except the home page", () => {
    const base = { description: "x", path: "/about" };
    expect(pageMetadata({ ...base, title: "About" }).title).toEqual({
      absolute: "About — Samir Karavadara",
    });
    expect(pageMetadata({ ...base, title: "A", wholeTitle: "B" }).title).toEqual({ absolute: "B" });
  });
});

describe("the content policy", () => {
  it("is strict in production and allows only the Sentry address that is set", () => {
    const sentryDsn = "https://key@o1.ingest.sentry.io/2";
    const policy = contentSecurityPolicy({ nonce: "abc", secure: true, sentryDsn });
    expect(policy).toContain("script-src 'self' 'nonce-abc' 'strict-dynamic';");
    expect(policy).toContain("connect-src 'self' https://o1.ingest.sentry.io;");
    expect(policy).toContain("upgrade-insecure-requests");
    expect(contentSecurityPolicy({ nonce: "abc", sentryDsn: "" })).toContain("connect-src 'self';");
  });
});
