// Prints the résumé page to public/. Start the site first, then run: pnpm resume:pdf
// Another address: RESUME_URL=https://example.com/resume pnpm resume:pdf
import { readFile, stat } from "node:fs/promises";
import path from "node:path";

import { chromium } from "@playwright/test";

const root = path.join(import.meta.dirname, "..");
const url = process.env.RESUME_URL ?? "http://localhost:3000/resume";
const profile = JSON.parse(await readFile(path.join(root, "content/profile.json"), "utf8"));
const file = path.join(root, "public", profile.resume_pdf);

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto(url, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.getByRole("button", { name: "Show phone" }).click();
  await page.evaluate(() => {
    document.title = "Samir Karavadara, Python Backend Developer";
  });
  await page.pdf({ path: file, preferCSSPageSize: true, tagged: true });
} finally {
  await browser.close();
}
console.log(`Wrote ${path.relative(root, file)}, ${Math.round((await stat(file)).size / 1024)} KB`);
