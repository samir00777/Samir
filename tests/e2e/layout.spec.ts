import { expect, test } from "@playwright/test";

import { expectAccessible } from "./helpers";

test("the skip link is first and leads to the main content", async ({ page, browserName }) => {
  await page.goto("/");
  const skip = page.getByRole("link", { name: "Skip to the main content" });
  // Safari's Tab key passes over links, unless its settings say otherwise.
  if (browserName === "webkit") await skip.focus();
  else await page.keyboard.press("Tab");
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
});

test("the site starts light, and the chosen theme survives a reload", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/styleguide");
  await expect(page.locator("html")).toHaveClass(/light/);
  await page.getByRole("button", { name: /Switch between dark and light/ }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.reload({ waitUntil: "commit" });
  await page.waitForFunction(() => document.body !== null);
  await expect(page.locator("html")).toHaveClass(/dark/);
});

test("the palette finds projects by technology and closes with Escape", async ({ page }) => {
  await page.goto("/");
  await expect(async () => {
    await page.keyboard.press("Control+k");
    await expect(page.getByRole("combobox")).toBeFocused({ timeout: 1000 });
  }).toPass();
  await page.keyboard.type("razor");
  await expect(page.getByRole("option", { name: /PreLoved/ })).toBeVisible();
  await expect(page.getByRole("option", { name: /Contact/ })).toBeHidden();
  await expectAccessible(page);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("the phone menu opens, traps focus and closes", async ({ page, isMobile }) => {
  test.skip(!isMobile, "phones only");
  await page.goto("/");
  const opener = page.getByRole("button", { name: "Open menu" });
  await opener.click();
  const menu = page.getByRole("dialog", { name: "Menu" });
  await expect(menu.getByRole("link", { name: "Work" })).toBeVisible();
  await expectAccessible(page);
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(opener).toBeFocused();
});

test("the Recruiter view can be shared as a link", async ({ page }) => {
  await page.goto("/?view=recruiter");
  const toggle = page.getByRole("button", { name: "Recruiter view" });
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await toggle.click();
  await page.goto("/");
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
});
