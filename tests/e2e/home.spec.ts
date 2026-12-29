import { expect, test } from "@playwright/test";

import {
  expectAllSections,
  expectAccessible,
  expectNoSidewaysScroll,
  readToTheEnd,
  pickTheme,
} from "./helpers";

test("a recruiter sees role, availability, résumé and email at once", async ({
  page,
  isMobile,
}) => {
  if (!isMobile) await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/");
  const screens = isMobile ? 2 : 1;
  const height = page.viewportSize()?.height ?? 0;
  const hero = page.getByRole("region", { name: /I build Python backends/ });
  for (const target of [
    hero.getByText("Python backend developer · Ahmedabad, India"),
    hero.getByText("Open to Python backend internships · Remote or Ahmedabad"),
    hero.getByRole("link", { name: "Download résumé" }),
    hero.getByRole("button", { name: /copy email address/ }),
  ]) {
    const box = await target.boundingBox();
    expect(box).not.toBeNull();
    expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(height * screens);
  }
});

for (const colorScheme of ["dark", "light"] as const) {
  test(`the whole home page is accessible in ${colorScheme}`, async ({ page }) => {
    await pickTheme(page, colorScheme);
    await page.goto("/");
    await readToTheEnd(page);
    await expectNoSidewaysScroll(page);
    await expectAccessible(page);
  });
}

test("the opening motion plays once per session and ends quickly", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-intro", "");
  const longest = await page.evaluate(() =>
    Math.max(
      ...document
        .getAnimations()
        .filter(({ effect }) => {
          const target = effect instanceof KeyframeEffect ? effect.target : null;
          return target?.matches('[class*="intro-"], .highlighter');
        })
        .map((animation) => animation.effect?.getComputedTiming())
        .filter((timing) => timing && Number.isFinite(Number(timing.endTime)))
        .map((timing) => Number(timing?.endTime)),
    ),
  );
  expect(longest).toBeLessThanOrEqual(1200);
  await page.reload();
  await expect(page.locator("html")).not.toHaveAttribute("data-intro");
});

test("nothing moves the page while it loads", async ({ page }) => {
  await page.goto("/");
  await page.waitForTimeout(8500);
  const shift = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        new PerformanceObserver((list) => {
          resolve(
            list
              .getEntries()
              .reduce((sum, entry) => sum + (entry as unknown as { value: number }).value, 0),
          );
        }).observe({ type: "layout-shift", buffered: true });
        setTimeout(() => resolve(0), 500);
      }),
  );
  expect(shift).toBeLessThanOrEqual(0.02);
});

test("a skill shows where it was used", async ({ page }) => {
  await page.goto("/");
  const chip = page.getByRole("button", { name: "Razorpay payments" });
  await chip.click();
  const panel = page.getByRole("group", { name: "Where I used Razorpay payments" });
  await expect(panel.getByRole("link", { name: "PreLoved" })).toBeVisible();
  await expectNoSidewaysScroll(page);
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(chip).toBeFocused();
});

test("every section is laid out soon after the page opens, without scrolling", async ({ page }) => {
  await page.goto("/");
  await expectAllSections(page);
  const heights = await page
    .locator(".section-later")
    .evaluateAll((all) => all.map((section) => section.getBoundingClientRect().height));
  expect(heights.length).toBeGreaterThanOrEqual(7);
  expect(Math.min(...heights)).toBeGreaterThan(200);
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test("the React components work", async ({ page }) => {
  await page.goto("/");
  const section = page.getByRole("region", { name: "I build the React side too" });
  await section.getByRole("button", { name: "SW1A 1AA" }).click();
  await expect(section.getByText("SW1A is covered: Central & West London")).toBeVisible();

  await section.getByRole("tab", { name: "Cookie settings" }).click();
  await section.getByRole("button", { name: "Reject" }).click();
  await expect(section.getByText("Saved: necessary on, analytics off.")).toBeVisible();

  await section.getByRole("tab", { name: "Booking form" }).click();
  await section.getByRole("button", { name: "Check the booking" }).click();
  await expect(section.getByText("Enter a UK mobile number like 07700 900123.")).toBeVisible();
  await expect(section.getByLabel("Name")).toBeFocused();
  await expectNoSidewaysScroll(page);
});

test("every React component is accessible with its messages", async ({ page }) => {
  await page.goto("/");
  const section = page.getByRole("region", { name: "I build the React side too" });
  await section.getByRole("tab", { name: "Cookie settings" }).click();
  await section.getByRole("button", { name: "Settings" }).click();
  await expectAccessible(page);
  await section.getByRole("tab", { name: "Booking form" }).click();
  await section.getByRole("button", { name: "Check the booking" }).click();
  await expect(section.getByText("Choose at least one time.")).toBeVisible();
  await expectAccessible(page);
});
