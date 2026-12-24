import { defineConfig, devices } from "@playwright/test";

const port = 3100;
const external = process.env.BASE_URL;

/** `pnpm build && pnpm test:e2e`, or set BASE_URL to test a running site. */
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 4,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "line",
  use: {
    baseURL: external ?? `http://localhost:${port}`,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
    { name: "phone", use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } } },
  ],
  webServer: external
    ? undefined
    : { command: `pnpm start --port ${port}`, port, reuseExistingServer: !process.env.CI },
});
