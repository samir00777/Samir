import { expect, test } from "@playwright/test";

import { expectAccessible, expectNoSidewaysScroll, readToTheEnd } from "./helpers";

const PAGES = ["/about", "/resume", "/now", "/uses", "/contact", "/missing-page"];

for (const colorScheme of ["dark", "light"] as const) {
  for (const path of PAGES) {
    test(`${path} is accessible in ${colorScheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      await page.goto(path);
      await readToTheEnd(page);
      await expect(page.locator("h1")).toHaveCount(1);
      await expectNoSidewaysScroll(page);
      await expectAccessible(page);
    });
  }
}

test("an unknown address answers 404 and leads back", async ({ page }) => {
  const response = await page.goto("/missing-page");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("This page raised Http404.");
  await expect(async () => {
    await page.getByRole("button", { name: "Search (Ctrl K)" }).click({ timeout: 1000 });
    await expect(page.getByRole("dialog")).toBeVisible({ timeout: 1000 });
  }).toPass();
  await page.keyboard.press("Escape");
  await page.locator("main").getByRole("link", { name: "All work" }).click();
  await expect(page).toHaveURL("/work");
});

test("notes stay hidden while they are drafts", async ({ page, request }) => {
  expect((await request.get("/notes")).status()).toBe(404);
  expect((await request.get("/notes/what-75-tests-taught-me")).status()).toBe(404);
  await page.goto("/");
  await expect(page.locator("a[href^='/notes']")).toHaveCount(0);
});

test("the phone number is not in the page until someone asks", async ({ page, request }) => {
  expect(await (await request.get("/contact")).text()).not.toMatch(/87996\s?73722/);
  await page.goto("/contact");
  await page.getByRole("button", { name: "Show phone" }).click();
  const link = page.getByRole("link", { name: "+91 87996 73722" });
  await expect(link).toHaveAttribute("href", "tel:+918799673722");
  await expect(link).toBeFocused();
});

test.describe("contact form", () => {
  test("explains mistakes and moves to the first one", async ({ page }) => {
    await page.goto("/contact");
    await page.getByLabel("Email", { exact: true }).fill("asha@");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByLabel("Name")).toBeFocused();
    await expect(page.getByText("Enter your name.")).toBeVisible();
    await expect(page.getByText("Enter an email address like name@example.com.")).toBeVisible();
    await expect(page.getByText("Write at least 20 characters.")).toBeVisible();
    await expectAccessible(page);
  });

  const fill = async (page: import("@playwright/test").Page) => {
    await page.goto("/contact");
    await page.getByLabel("Name").fill("Asha");
    await page.getByLabel("Email", { exact: true }).fill("asha@example.com");
    await page.getByLabel("Reason").selectOption("Full-time role");
    await page.getByLabel("Message").fill("We have a Django role open in Ahmedabad.");
  };

  test("keeps the button width while sending, then says thanks", async ({ page }) => {
    let body: Record<string, unknown> = {};
    await page.route("**/api/contact", async (route) => {
      body = route.request().postDataJSON() as Record<string, unknown>;
      await new Promise((resolve) => setTimeout(resolve, 2000));
      await route.fulfill({ status: 201, json: { status: "sent" } });
    });
    await fill(page);
    const button = page.getByRole("button", { name: "Send message" });
    const before = await button.boundingBox();
    await button.click();
    await expect(button).toHaveAttribute("aria-busy", "true");
    expect((await button.boundingBox())?.width).toBeCloseTo(before?.width ?? 0, 0);
    await expect(page.getByText("Thanks, Asha. Your message is in my inbox.")).toBeVisible();
    expect(body).toMatchObject({ name: "Asha", reason: "full_time", website: "" });
    expect(body.elapsed_ms).toBeGreaterThan(0);
  });

  test("offers a way out when sending fails or a limit is reached", async ({ page }) => {
    await page.route("**/api/contact", (route) => route.fulfill({ status: 500, json: {} }));
    await fill(page);
    await page.getByRole("button", { name: "Send message" }).click();
    const alert = page.locator("form").getByRole("alert");
    await expect(alert).toContainText("That didn’t go through.");
    await expect(alert.getByRole("link", { name: "email me directly" })).toHaveAttribute(
      "href",
      "mailto:karavadarasamir92@gmail.com",
    );
    const message = "Too many messages. Try again in 12 minutes.";
    await page.route("**/api/contact", (route) =>
      route.fulfill({ status: 429, json: { error: { code: "rate_limited", message } } }),
    );
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(alert).toHaveText(message);
  });
});

test("the résumé downloads, and paper shows only the résumé", async ({ page, request }) => {
  await page.goto("/resume");
  const link = page.locator("main").getByRole("link", { name: "Download PDF" });
  const file = await request.get((await link.getAttribute("href")) ?? "");
  expect(file.status()).toBe(200);
  expect(file.headers()["content-type"]).toContain("application/pdf");

  await page.emulateMedia({ media: "print" });
  await expect(async () => {
    await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
    const phone = page.getByRole("link", { name: "+91 87996 73722" });
    await expect(phone).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(page.getByRole("navigation", { includeHidden: true }).first()).toBeHidden();
  await expect(link).toBeHidden();
});
