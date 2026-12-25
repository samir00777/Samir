import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { expect, test } from "@playwright/test";

import { expectAllSections } from "../e2e/helpers";

const projects = path.join(import.meta.dirname, "../../content/projects");
const caseStudies = readdirSync(projects)
  .filter((file) => file.endsWith(".json"))
  .map((file) => JSON.parse(readFileSync(path.join(projects, file), "utf8")) as Project)
  .filter(({ published }) => published)
  .map(({ slug }) => `/work/${slug}`);

interface Project {
  slug: string;
  published: boolean;
}

const pages = ["/", "/?view=recruiter", "/work", "/about", "/resume", "/contact", "/now", "/uses"];

for (const address of [...pages, ...caseStudies, "/missing-page"]) {
  for (const width of [390, 1440]) {
    for (const colorScheme of ["dark", "light"] as const) {
      const name = address.replace(/\W+/g, "-").replace(/^-|-$/g, "") || "home";
      test(`${name} at ${width} in ${colorScheme}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
        await page.goto(address);
        await expectAllSections(page);
        await page.evaluate(() => document.fonts.ready.then(() => undefined));
        await expect(page).toHaveScreenshot(`${name}-${width}-${colorScheme}.png`, {
          fullPage: true,
          // The clock and the live GitHub data differ every time.
          mask: [page.locator("footer time"), page.locator("#live")],
        });
      });
    }
  }
}
