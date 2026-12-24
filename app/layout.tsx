import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import type { ReactNode } from "react";

import { LaterSections } from "@/components/effects/later-sections";
import { RevealObserver } from "@/components/effects/reveal-observer";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { ToastHost } from "@/components/ui/toast-host";
import { getContent } from "@/lib/content";
import { fontVariables } from "@/lib/fonts";
import { earlyScript } from "@/lib/early-script";
import { siteUrl } from "@/lib/site-url";

import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: getContent("pages").home.title, template: "%s — Samir Karavadara" },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#07090f" },
    { media: "(prefers-color-scheme: light)", color: "#f7f6f2" },
  ],
};

export default async function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  // Reading the nonce also means that every page is rendered for its own request.
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <html lang="en-IN" className={fontVariables} suppressHydrationWarning>
      <body>
        <script
          nonce={nonce}
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: earlyScript }}
        />
        <ThemeProvider nonce={nonce}>
          {children}
          <ToastHost />
          <RevealObserver />
          <LaterSections />
        </ThemeProvider>
        {process.env.VERCEL && (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        )}
      </body>
    </html>
  );
}
