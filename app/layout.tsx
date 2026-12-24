import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { RevealObserver } from "@/components/effects/reveal-observer";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { ToastHost } from "@/components/ui/toast-host";
import { fontVariables } from "@/lib/fonts";
import { recruiterViewScript } from "@/lib/recruiter-script";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Samir Karavadara — Python Backend Developer",
    template: "%s — Samir Karavadara",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#07090f" },
    { media: "(prefers-color-scheme: light)", color: "#f7f6f2" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en-IN" className={fontVariables} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: recruiterViewScript }} />
        <ThemeProvider>
          {children}
          <ToastHost />
          <RevealObserver />
        </ThemeProvider>
      </body>
    </html>
  );
}
