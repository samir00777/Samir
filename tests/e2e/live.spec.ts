import { expect, type Page, test } from "@playwright/test";

import { allowClipboard, expectAccessible, expectNoSidewaysScroll } from "./helpers";

const profile = { name: "Samir Karavadara", open_to: ["Internships"], projects: 9 };

async function answerProfile(page: Page) {
  await page.route("**/api/profile", (route) => route.fulfill({ json: profile }));
}

test("the engineer journey: call the API, copy the command, find the docs and source", async ({
  page,
  isMobile,
}) => {
  await answerProfile(page);
  await page.goto("/#api");
  const section = page.getByRole("region", { name: "Even this portfolio runs on Python." });
  await section.getByRole("button", { name: "Run" }).click();
  await expect(section.getByText("Status 200", { exact: true })).toBeVisible();
  await expect(section.getByRole("region", { name: "Answer of GET /api/profile" })).toContainText(
    '"name": "Samir Karavadara"',
  );
  await expectNoSidewaysScroll(page);

  if (!isMobile) {
    const readable = await allowClipboard(page);
    await section.getByRole("button", { name: "Copy as curl" }).click();
    await expect(page.getByText("Command copied")).toBeVisible();
    if (readable) {
      const copied = await page.evaluate(() => navigator.clipboard.readText());
      expect(copied).toMatch(/^curl "https?:\/\/[^"]+\/api\/profile"$/);
    }
  }
  await expect(section.getByRole("link", { name: "Open the API docs" })).toHaveAttribute(
    "href",
    "/api/docs",
  );
  await expect(section.getByRole("link", { name: /View the source/ })).toHaveAttribute(
    "href",
    /github\.com\/samir00777\/Samir\/tree\/main\/api$/,
  );
});

test("an API that is down gets a calm sentence, not a broken box", async ({ page }) => {
  await page.route("**/api/health", (route) => route.abort());
  await page.goto("/#api");
  await page.getByRole("button", { name: "/api/health" }).click();
  await page.getByRole("button", { name: "Run" }).click();
  await expect(page.getByText("The API didn’t answer. Try again in a moment.")).toBeVisible();
});

test("the GitHub section always ends in something useful", async ({ page }) => {
  await page.goto("/#live");
  const section = page.getByRole("region", { name: "Live from my GitHub" });
  await expect(section.getByRole("link", { name: /See my GitHub/ })).toBeVisible({
    timeout: 15_000,
  });
});

test("the assistant stays hidden while it is switched off", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Ask my work a question" })).toHaveCount(0);
});

for (const colorScheme of ["dark", "light"] as const) {
  test(`an answer comes with sources and is accessible in ${colorScheme}`, async ({
    page,
    isMobile,
  }) => {
    const source = { id: "preloved", title: "PreLoved", url: "/work/preloved" };
    await page.route("**/api/ask", (route) =>
      route.fulfill({
        contentType: "text/event-stream",
        body:
          `event: token\ndata: {"text": "Every payment is checked [preloved]."}\n\n` +
          `event: sources\ndata: ${JSON.stringify({ sources: [source] })}\n\n`,
      }),
    );
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.goto("/styleguide#assistant");
    if (isMobile) await page.getByRole("button", { name: "Ask a question" }).click();
    const panel = isMobile ? page.getByRole("dialog") : page.locator("#assistant");
    await panel.getByRole("button", { name: "How did PreLoved handle payments?" }).click();
    await expect(panel.getByText("Every payment is checked.")).toBeVisible();
    await expect(panel.getByRole("link", { name: "PreLoved" })).toHaveAttribute(
      "href",
      "/work/preloved",
    );
    await expect(panel.getByText("AI answers can be wrong. Check the case study.")).toBeVisible();
    await expectAccessible(page);
  });
}
