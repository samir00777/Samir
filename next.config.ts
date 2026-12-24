import createMDX from "@next/mdx";
import type { NextConfig } from "next";

/**
 * On Vercel, /api/* is served by the Python function on the same domain.
 * Locally (or with a separate API host) Next.js forwards /api/* to API_PROXY_URL.
 */
const apiProxyUrl =
  process.env.API_PROXY_URL ??
  (process.env.NODE_ENV === "development"
    ? `http://127.0.0.1:${process.env.API_PORT ?? "8000"}`
    : undefined);

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  trailingSlash: false,
  agentRules: false,
  // Content is read from disk at run time, so it has to travel with the server functions.
  outputFileTracingIncludes: { "/**": ["./content/**/*"] },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75],
  },
  experimental: {
    optimizePackageImports: ["lucide-react"],
    // Both agent options write an AGENTS.md into the repository on every start.
    agentUpgrade: false,
  },
  async rewrites() {
    if (!apiProxyUrl) return [];
    return [{ source: "/api/:path*", destination: `${apiProxyUrl}/api/:path*` }];
  },
};

// Case studies and notes are compiled at build time, so no MDX code reaches the browser.
export default createMDX()(nextConfig);
