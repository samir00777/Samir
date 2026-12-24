import { AxeBuilder } from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];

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
  await expect(page.locator('[data-reveal="waiting"]')).toHaveCount(0);
}
