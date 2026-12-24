import { expect, test } from "@playwright/test";

import { expectAccessible, expectNoSidewaysScroll, readToTheEnd } from "./helpers";

const FULL = [
  "gainzfit",
  "preloved",
  "balmoral-running",
  "blood-bank",
  "passdrive",
  "secure-complaint",
];
const SHORT = ["cinebook-ai", "setu", "java-ecommerce"];

test("filters live in the address and survive back and forward", async ({ page }) => {
  await page.goto("/work");
  const status = page.locator("main").getByRole("status");
  await expect(status).toHaveText("9 projects");

  await page.getByRole("link", { name: /^Payments/ }).click();
  await expect(page).toHaveURL("/work?tag=payments");
  await expect(status).toHaveText("2 projects");
  await expect(page.locator("main h2")).toHaveText(["GainzFit", "PreLoved"]);
  await expect(page.getByRole("link", { name: /^Payments/ })).toHaveAttribute(
    "aria-current",
    "true",
  );

  await page.getByRole("link", { name: "Recently updated" }).click();
  await expect(page).toHaveURL("/work?tag=payments&sort=recent");
  await page.goBack();
  await page.goBack();
  await expect(page).toHaveURL("/work");
  await expect(status).toHaveText("9 projects");
});

test("a filter without projects offers a way back", async ({ page }) => {
  await page.goto("/work?tag=fastapi");
  await expect(page.locator("main").getByRole("status")).toHaveText(
    "No project with this tag yet.",
  );
  await page.getByRole("link", { name: "Show all" }).click();
  await expect(page).toHaveURL("/work");
});

test("an odd number of cards still fills the grid", async ({ page }) => {
  await page.goto("/work?tag=testing");
  await readToTheEnd(page);
  await expectNoSidewaysScroll(page);
  await expectAccessible(page);
});

for (const colorScheme of ["dark", "light"] as const) {
  test(`the list and a full case study are accessible in ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    for (const path of ["/work", "/work/gainzfit"]) {
      await page.goto(path);
      await readToTheEnd(page);
      await expectNoSidewaysScroll(page);
      await expectAccessible(page);
    }
  });
}

test("every full case study has its sections, and its contents lead to them", async ({ page }) => {
  for (const slug of FULL) {
    await page.goto(`/work/${slug}`);
    const targets = await page
      .getByRole("navigation", { name: "On this page", includeHidden: true })
      .locator("a")
      .evaluateAll((links) => links.map((link) => link.getAttribute("href") ?? ""));
    expect(targets.slice(0, 5)).toEqual([
      "#at-a-glance",
      "#the-problem",
      "#what-i-built",
      "#architecture",
      "#the-hard-part",
    ]);
    for (const target of targets) await expect(page.locator(target)).toHaveCount(1);
    await expect(page.locator("figure[aria-label^='Architecture of']")).toHaveCount(1);
    await expectNoSidewaysScroll(page);
  }
});

test("short projects show three facts", async ({ page }) => {
  for (const slug of SHORT) {
    await page.goto(`/work/${slug}`);
    await expect(page.locator("section[aria-labelledby='key-facts'] li")).toHaveCount(3);
    await expectNoSidewaysScroll(page);
  }
});

test("the client project shows no code link, no picture and no logo", async ({ page }) => {
  await page.goto("/work/balmoral-running");
  const main = page.locator("main");
  await expect(main.getByRole("link", { name: "Walkthrough on request" })).toBeVisible();
  await expect(main.getByText("Simplified illustration, not the client’s code")).toBeVisible();
  await expect(main.locator("img")).toHaveCount(0);
  await expect(main.locator("a[href*='github.com']")).toHaveCount(0);
});

test("projects that are held back cannot be opened", async ({ request }) => {
  for (const slug of ["skystay", "task-api", "nothing"]) {
    expect((await request.get(`/work/${slug}`)).status()).toBe(404);
  }
});
