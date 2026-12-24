import { expect, test } from "@playwright/test";

import { expectAccessible, expectNoSidewaysScroll, readToTheEnd } from "./helpers";

for (const colorScheme of ["dark", "light"] as const) {
  test(`every component is accessible in ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.goto("/styleguide");
    await expect(page.locator("html")).toHaveClass(new RegExp(colorScheme));
    await readToTheEnd(page);
    await expectNoSidewaysScroll(page);
    await expectAccessible(page);
  });
}

test("the dialog keeps focus inside and gives it back", async ({ page }) => {
  await page.goto("/styleguide");
  const opener = page.getByRole("button", { name: "Open dialog" });
  await opener.click();
  const dialog = page.getByRole("dialog", { name: "Example dialog" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Close dialog" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test("search engines are told to skip the style guide", async ({ page }) => {
  await page.goto("/styleguide");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});
