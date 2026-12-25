import { defineConfig } from "@playwright/test";

import base from "./playwright.config";

/**
 * Compares every page with a reviewed picture. Fonts look different on each system, so the pictures
 * are made on GitHub's Linux machines: push a branch called `update-pictures`, look at the commit
 * that the workflow adds, and merge it.
 */
export default defineConfig({
  ...base,
  testDir: "tests/visual",
  projects: undefined,
  // Otherwise the content policy blocks pictures.css, silently.
  use: { ...base.use, bypassCSP: true },
  snapshotPathTemplate: "tests/visual/pictures/{arg}{ext}",
  expect: {
    toHaveScreenshot: {
      maxDiffPixelRatio: 0.001,
      animations: "disabled",
      stylePath: "tests/visual/pictures.css",
    },
  },
});
