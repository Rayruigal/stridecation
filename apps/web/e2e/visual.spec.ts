import { test, expect } from "@playwright/test";

// Reduced motion → globals.css kills transitions/animations, so screenshots are
// deterministic (the fill-track width transition in particular).
test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});

// Visual-regression baselines for signature elements (DESIGN_SYSTEM.md).
// Tagged @visual and run on a single reference platform (the committed baselines
// are darwin): cross-OS font rendering makes pixel diffs noisy, so CI runs the
// functional + a11y suite (`--grep-invert @visual`) as the blocking gate and
// these catch local drift. Regenerate with `pnpm --filter web e2e:update`.
// The map canvas is intentionally excluded (non-deterministic tiles).

test("discover list — full", { tag: "@visual" }, async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Discover" })).toBeVisible();
  await page.waitForLoadState("networkidle");
  await expect(page).toHaveScreenshot("discover-list.png", { fullPage: true });
});

test("race detail — flat (Valencia)", { tag: "@visual" }, async ({ page }) => {
  await page.goto("/races/valencia-marathon");
  await expect(page.getByText("PRICE LADDER")).toBeVisible();
  await page.waitForLoadState("networkidle");
  await expect(page).toHaveScreenshot("detail-valencia.png", { fullPage: true });
});

test("race detail — mountain (Zermatt)", { tag: "@visual" }, async ({ page }) => {
  await page.goto("/races/zermatt-ultra-marathon");
  await expect(page.getByText("THE COURSE")).toBeVisible();
  await page.waitForLoadState("networkidle");
  await expect(page).toHaveScreenshot("detail-zermatt.png", { fullPage: true });
});

test("sign-in page", { tag: "@visual" }, async ({ page }) => {
  await page.goto("/signin");
  await expect(page.getByRole("heading", { name: /Sign in/ })).toBeVisible();
  await page.waitForLoadState("networkidle");
  await expect(page).toHaveScreenshot("signin.png", { fullPage: true });
});
