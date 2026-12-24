import { readFileSync } from "node:fs";

import { expect, test } from "@playwright/test";

import { expectAccessible, expectNoSidewaysScroll } from "./helpers";

const headline = /I build Python backends/;

test("the recruiter journey: switch the view, copy the email, take the résumé", async ({
  page,
  context,
  isMobile,
}) => {
  if (!isMobile) await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: headline })).toBeVisible();
  await page.getByRole("button", { name: "Recruiter view" }).click();

  const name = page.getByRole("heading", { level: 1, name: "Samir Karavadara" });
  await expect(name).toBeVisible();
  await expect(name).toBeFocused();
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByRole("status").filter({ hasText: "Recruiter view on" })).toBeAttached();

  const brief = page.locator("[data-brief]");
  if (!isMobile) {
    await brief.getByRole("button", { name: /copy email address/ }).click();
    await expect(page.getByText("Email copied")).toBeVisible();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toMatch(/^[^@\s]+@[^@\s]+$/);
  }

  const downloading = page.waitForEvent("download");
  await brief.getByRole("link", { name: "Download résumé" }).click();
  const file = await (await downloading).path();
  expect(readFileSync(file).subarray(0, 5).toString()).toBe("%PDF-");

  await brief.getByRole("button", { name: "See the full site" }).click();
  await expect(page.getByRole("heading", { level: 1, name: headline })).toBeFocused();
  await expect(page.getByRole("status").filter({ hasText: "Recruiter view off" })).toBeAttached();
});

test("the brief fits one screen, or two on a phone", async ({ page, isMobile }) => {
  if (!isMobile) await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/?view=recruiter");
  await expect(page.getByRole("heading", { level: 1, name: "Samir Karavadara" })).toBeVisible();
  const { content, screen } = await page.evaluate(() => ({
    content: document.documentElement.scrollHeight,
    screen: window.innerHeight,
  }));
  expect(content).toBeLessThanOrEqual(screen * (isMobile ? 2 : 1));
});

for (const colorScheme of ["dark", "light"] as const) {
  test(`the brief is accessible in ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.goto("/?view=recruiter");
    await expectNoSidewaysScroll(page);
    await expectAccessible(page);
  });
}

test("the choice stays, and other pages keep their footer", async ({ page }) => {
  await page.goto("/?view=recruiter");
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Samir Karavadara" })).toBeVisible();
  await expect(page.getByRole("contentinfo")).toBeHidden();
  await page.locator("[data-brief]").getByRole("link", { name: "GainzFit" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "GainzFit" })).toBeVisible();
  await expect(page.getByRole("contentinfo")).toBeVisible();
});

test("the R key works from another page, but not while typing", async ({ page, isMobile }) => {
  test.skip(isMobile, "Phones have no keyboard shortcuts.");
  await page.goto("/contact");
  await page.getByLabel("Name").pressSequentially("Rita");
  await expect(page).toHaveURL(/contact/);
  await page.getByRole("heading", { level: 1 }).click();
  await page.keyboard.press("r");
  await expect(page.getByRole("heading", { level: 1, name: "Samir Karavadara" })).toBeFocused();
});
