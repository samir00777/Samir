import { expect, type Page, test } from "@playwright/test";

/** Every page a search engine may show, read from the sitemap itself. */
async function sitemapPaths(page: Page): Promise<string[]> {
  const xml = await (await page.request.get("/sitemap.xml")).text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url ?? "").pathname);
}

test.beforeEach(({ isMobile }) => {
  test.skip(isMobile, "Nothing here depends on the size of the screen.");
});

test("every page has its own title, description, canonical address and preview", async ({
  page,
}) => {
  const paths = await sitemapPaths(page);
  expect(paths.length).toBeGreaterThanOrEqual(16);
  const seen = { titles: new Set<string>(), descriptions: new Set<string>() };
  const previews = new Set<string>();
  for (const path of paths) {
    const html = await (await page.request.get(path)).text();
    const meta = (name: string) =>
      new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`).exec(html)?.[1] ?? "";
    const title = /<title>([^<]*)<\/title>/.exec(html)?.[1] ?? "";
    expect(title, path).toContain("Samir Karavadara");
    expect(meta("description").length, path).toBeGreaterThan(50);
    expect(meta("description").replace(/&\w+;|&#x?\w+;/g, "x").length, path).toBeLessThanOrEqual(
      155,
    );
    const canonical = /<link rel="canonical" href="([^"]*)"/.exec(html)?.[1] ?? "";
    expect(new URL(canonical).pathname, path).toBe(path);
    expect(meta("twitter:card"), path).toBe("summary_large_image");
    expect(html, path).not.toContain('name="robots" content="noindex');
    seen.titles.add(title);
    seen.descriptions.add(meta("description"));
    previews.add(new URL(meta("og:image")).pathname);
  }
  expect(seen.titles.size).toBe(paths.length);
  expect(seen.descriptions.size).toBe(paths.length);
  expect(previews.size).toBe(paths.length);
  for (const preview of previews) {
    const response = await page.request.get(preview);
    expect(response.headers()["content-type"], preview).toBe("image/png");
  }
});

test("search engines get facts they can read", async ({ page }) => {
  const read = async (path: string) => {
    await page.goto(path);
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    return blocks.map((text) => JSON.parse(text) as Record<string, unknown>);
  };
  expect((await read("/"))[0]).toMatchObject({
    "@type": "Person",
    name: "Samir Karavadara",
    jobTitle: "Python Backend Developer",
  });
  expect((await read("/about"))[0]).toMatchObject({ "@type": "ProfilePage" });
  const [code, crumbs] = await read("/work/preloved");
  expect(code).toMatchObject({
    "@type": "SoftwareSourceCode",
    programmingLanguage: ["Python"],
    codeRepository: "https://github.com/samir00777/Pre-Loved",
  });
  expect(crumbs).toMatchObject({ "@type": "BreadcrumbList" });
  expect((await read("/work/balmoral-running"))[0]).not.toHaveProperty("codeRepository");
});

test("the style guide and unknown pages stay out of search results", async ({ page }) => {
  for (const path of ["/styleguide", "/missing-page"]) {
    const html = await (await page.request.get(path)).text();
    expect(html, path).toMatch(/name="robots" content="noindex/);
  }
  expect(await sitemapPaths(page)).not.toContain("/styleguide");
});

test("every answer carries the security headers, and every page a fresh nonce", async ({
  page,
}) => {
  const nonces = new Set<string>();
  for (const path of ["/", "/about", "/missing-page"]) {
    const headers = (await page.request.get(path)).headers();
    expect(headers["strict-transport-security"]).toContain("max-age=63072000");
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["permissions-policy"]).toContain("camera=()");
    const policy = headers["content-security-policy"] ?? "";
    expect(policy).toContain("frame-ancestors 'none'");
    expect(policy).not.toMatch(/script-src[^;]*unsafe/);
    nonces.add(/'nonce-([^']+)'/.exec(policy)?.[1] ?? "");
  }
  expect(nonces.size).toBe(3);
});

test("the content policy blocks nothing the site needs", async ({ page }) => {
  const blocked: string[] = [];
  page.on("console", (message) => {
    if (/Content Security Policy|Hydration|did not match/i.test(message.text())) {
      blocked.push(message.text());
    }
  });
  page.on("pageerror", (error) => blocked.push(error.message));
  await page.route("**/api/health", (route) => route.fulfill({ json: { status: "ok" } }));

  await page.goto("/");
  await page.getByRole("button", { name: "Switch between dark and light theme" }).click();
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "/api/health" }).click();
  await page.getByRole("button", { name: "Run" }).click();
  await expect(page.getByText("Status 200", { exact: true })).toBeVisible();
  for (const path of ["/work", "/work/gainzfit", "/contact", "/resume", "/missing-page"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  }
  expect(blocked).toEqual([]);
});

test("an injected script does not run", async ({ page }) => {
  await page.goto("/about");
  const ran = await page.evaluate(() => {
    const script = '<img src="x" onerror="window.__injected = true">';
    document.querySelector("main")?.insertAdjacentHTML("beforeend", script);
    return new Promise((resolve) => setTimeout(() => resolve("__injected" in window), 500));
  });
  expect(ran).toBe(false);
});

test("every link and jump inside the site leads somewhere, and no page is unfinished", async ({
  page,
}) => {
  const waiting = await sitemapPaths(page);
  const ids = new Map<string, Set<string>>();
  const jumps: { from: string; path: string; id: string }[] = [];
  const broken: string[] = [];
  const seen = new Set(waiting);
  for (let path = waiting.shift(); path !== undefined; path = waiting.shift()) {
    const response = await page.request.get(path);
    if (!response.ok()) broken.push(`${path} answers ${response.status()}`);
    if (!response.headers()["content-type"]?.includes("text/html")) continue;
    const html = (await response.text()).replace(/<script[\s\S]*?<\/script>/g, "");
    ids.set(path, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id ?? "")));

    const words = html.replace(/<pre[\s\S]*?<\/pre>/g, "").replace(/<[^>]+>/g, " ");
    const unfinished = /\bTODO\b|lorem|\bundefined\b|\bNaN\b|\{\{|\[object/i.exec(words);
    if (unfinished) broken.push(`${path} contains "${unfinished[0]}"`);

    for (const [, href = ""] of html.matchAll(/<a\s[^>]*?href="([/#][^"]*)"/g)) {
      const url = new URL(href.replaceAll("&amp;", "&"), `http://site${path}`);
      // The API is a separate service with its own tests.
      if (url.pathname.startsWith("/api")) continue;
      const target = url.pathname + url.search;
      if (url.hash) jumps.push({ from: path, path: target, id: url.hash.slice(1) });
      if (seen.has(target)) continue;
      seen.add(target);
      waiting.push(target);
    }
  }
  for (const { from, path, id } of jumps) {
    if (!ids.get(path)?.has(decodeURIComponent(id))) broken.push(`${from} jumps to ${path}#${id}`);
  }
  expect(broken).toEqual([]);
  expect(seen.size).toBeGreaterThan(16);
});
