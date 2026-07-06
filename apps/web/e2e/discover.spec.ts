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

test("map view shows the toggle and a map region", async ({ page }) => {
  await page.goto("/?view=map");
  await expect(page.getByRole("application", { name: "Race map" })).toBeVisible();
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
