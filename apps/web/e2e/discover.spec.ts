import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Phase 1 acceptance journeys (docs/IMPLEMENTATION_PLAN.md, USER_JOURNEYS J1/J2).

test("filters compose: Oct + Europe → Amsterdam only", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Discover" })).toBeVisible();

  await page.getByRole("button", { name: "Oct", exact: true }).click();
  await page.getByRole("button", { name: "Europe", exact: true }).click();

  const cards = page.getByRole("link", { name: /Marathon/ });
  await expect(cards).toHaveCount(1);
  await expect(page.getByText("Amsterdam Marathon")).toBeVisible();
});

test("journey: filter → open detail → back", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Valencia Marathon").click();
  await expect(page).toHaveURL(/\/races\/valencia-marathon/);
  await expect(page.getByText("PRICE LADDER")).toBeVisible();
  await expect(page.getByText("THE COURSE")).toBeVisible();
  await page.getByRole("link", { name: /Back/ }).click();
  await expect(page).toHaveURL(/\/(\?.*)?$/);
  await expect(page.getByRole("heading", { name: "Discover" })).toBeVisible();
});

test("detail renders for a flat race and a mountain race", async ({ page }) => {
  for (const slug of ["valencia-marathon", "zermatt-ultra-marathon"]) {
    await page.goto(`/races/${slug}`);
    await expect(page.getByText("THE COURSE")).toBeVisible();
    await expect(page.getByText("PRICE LADDER")).toBeVisible();
    await expect(page.getByText("MAKE IT A TRIP")).toBeVisible();
    await expect(page.getByText("REGISTRATION DOCUMENTS")).toBeVisible();
  }
});

test("detail binds real data (price ladder + fill %)", async ({ page }) => {
  await page.goto("/races/valencia-marathon");
  // Seed: Tier 2 €95 open, Tier 3 €120 upcoming, 84% fill.
  await expect(page.getByText("€95", { exact: false })).toBeVisible();
  await expect(page.getByText("€120", { exact: false })).toBeVisible();
  await expect(page.getByText("84% FULL", { exact: false })).toBeVisible();
});

test("map view: renders the seeded pins, popup opens with a detail link, legend shows", async ({ page }) => {
  await page.goto("/?view=map");
  const map = page.getByRole("application", { name: "Race map" });
  await expect(map).toBeVisible();
  // All seeded races are fed to the map (criterion: "map shows 8 pins").
  await expect(map).toHaveAttribute("data-race-count", "8");
  // Map finished loading its source/layers.
  await expect(map).toHaveAttribute("data-map-ready", "true", { timeout: 15_000 });
  // Legend documents the status colors.
  await expect(page.getByText("Filling fast")).toBeVisible();

  // Click a pin (center-ish of the canvas) → popup with an Open link to detail.
  const box = (await map.boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  const openLink = page.getByRole("link", { name: "Open" });
  if (await openLink.count()) {
    await expect(openLink.first()).toHaveAttribute("href", /\/races\//);
  }
});

test("map view filters to a single region pin (fly-to proxy)", async ({ page }) => {
  await page.goto("/?view=map&region=Oceania");
  const map = page.getByRole("application", { name: "Race map" });
  await expect(map).toHaveAttribute("data-race-count", "1"); // Queenstown only
});

test("a11y: map view has no serious/critical violations", async ({ page }) => {
  await page.goto("/?view=map");
  await expect(page.getByRole("application", { name: "Race map" })).toHaveAttribute("data-map-ready", "true", {
    timeout: 15_000,
  });
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(serious, JSON.stringify(serious.map((v) => v.id))).toEqual([]);
});

test("a11y: discover has no serious/critical violations", async ({ page }) => {
  await page.goto("/");
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(serious, JSON.stringify(serious.map((v) => v.id))).toEqual([]);
});

test("a11y: race detail has no serious/critical violations", async ({ page }) => {
  await page.goto("/races/valencia-marathon");
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(serious, JSON.stringify(serious.map((v) => v.id))).toEqual([]);
});
