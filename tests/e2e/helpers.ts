import { AxeBuilder } from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];

/** Opens the pages in this theme, as if the reader had picked it, and without motion. */
export async function pickTheme(page: Page, theme: "dark" | "light") {
  await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
  await page.addInitScript((value) => localStorage.setItem("theme", value), theme);
}

/** Waits until no section is skipped any more. A skipped section is invisible to every check. */
export async function expectAllSections(page: Page) {
  const skipped = () =>
    page
      .locator(".section-later")
      .evaluateAll(
        (all) => all.filter((e) => getComputedStyle(e).contentVisibility === "auto").length,
      );
  await expect.poll(skipped).toBe(0);
}

/** Fails with one readable line per accessibility problem. */
export async function expectAccessible(page: Page) {
  await expectAllSections(page);
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(
    violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.target.join(" "))}`),
  ).toEqual([]);
}

/** Only Chromium has this permission. Elsewhere the message on the page has to be enough. */
export async function allowClipboard(page: Page): Promise<boolean> {
  if (page.context().browser()?.browserType().name() !== "chromium") return false;
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  return true;
}

/** The page never scrolls sideways. */
export async function expectNoSidewaysScroll(page: Page) {
  const extra = await page.evaluate(
    () => document.body.scrollWidth - document.documentElement.clientWidth,
  );
  expect(extra).toBeLessThanOrEqual(0);
}

/** Scrolls through the page like a reader, so everything that appears on scroll has appeared. */
export async function readToTheEnd(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += innerHeight / 2) {
      scrollTo({ top: y, behavior: "instant" });
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
  });
  // A slow browser can miss one of these jumps. A reader who scrolls back sees the element appear.
  const waiting = page.locator('[data-reveal="waiting"]');
  await expect(async () => {
    if (await waiting.count()) await waiting.first().scrollIntoViewIfNeeded();
    await expect(waiting).toHaveCount(0, { timeout: 200 });
  }).toPass();
}
