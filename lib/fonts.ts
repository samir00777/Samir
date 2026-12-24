import localFont from "next/font/local";

/** Display face. Downloaded by scripts/fetch-fonts.mjs, because its licence forbids sharing it here. */
export const clash = localFont({
  src: "../fonts/clash/ClashDisplay-Semibold.woff2",
  weight: "600",
  display: "swap",
  variable: "--font-clash",
  fallback: ["system-ui", "sans-serif"],
});

export const geist = localFont({
  src: "../fonts/geist/Geist-Latin.woff2",
  weight: "400 600",
  display: "swap",
  variable: "--font-geist",
  fallback: ["system-ui", "sans-serif"],
});

/** Labels, receipts and code. Not preloaded: only two files may block the first paint. */
export const geistMono = localFont({
  src: "../fonts/geist/GeistMono-Latin.woff2",
  weight: "400 500",
  display: "swap",
  preload: false,
  variable: "--font-geist-mono",
  fallback: ["ui-monospace", "Consolas", "monospace"],
  adjustFontFallback: false,
});

export const fontVariables = `${clash.variable} ${geist.variable} ${geistMono.variable}`;
