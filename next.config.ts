import type { NextConfig } from "next";

/**
 * On Vercel, /api/* is served by the Python function on the same domain.
 * Locally (or with a separate API host) Next.js forwards /api/* to API_PROXY_URL.
 */
const apiProxyUrl =
  process.env.API_PROXY_URL ??
  (process.env.NODE_ENV === "development" ? "http://127.0.0.1:8000" : undefined);

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  trailingSlash: false,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75],
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "radix-ui"],
  },
  async rewrites() {
    if (!apiProxyUrl) return [];
    return [{ source: "/api/:path*", destination: `${apiProxyUrl}/api/:path*` }];
  },
};

export default nextConfig;
