import { test, expect, type Page } from "@playwright/test";

// Phase 2 follow loop. Uses the env-gated test-login (E2E_TEST_LOGIN=1).
async function signIn(page: Page) {
  await page.goto("/signin?callbackUrl=/my-races");
  await page.getByLabel("Test email").fill("runner@example.com");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/my-races/);
}

test("follow loop: sign in → follow Valencia → My Races → unfollow", async ({ page }) => {
  await signIn(page);
  await expect(page.getByText(/No races yet/)).toBeVisible();

  await page.goto("/races/valencia-marathon");
  const post = page.waitForResponse((r) => r.url().includes("/follow") && r.request().method() === "POST");
  await page.getByRole("button", { name: /Follow this race/ }).click();
  await post;
  await expect(page.getByText("You're going to Valencia.")).toBeVisible();

  await page.goto("/my-races");
  await expect(page.getByText("Valencia Marathon")).toBeVisible();
  await expect(page.getByText(/days/)).toBeVisible();

  // unfollow — wait for the DELETE to commit before navigating
  await page.goto("/races/valencia-marathon");
  const del = page.waitForResponse((r) => r.url().includes("/follow") && r.request().method() === "DELETE");
  await page.getByRole("button", { name: /Following/ }).click();
  await del;
  await page.goto("/my-races");
  await expect(page.getByText(/No races yet/)).toBeVisible();
});

test("anonymous Follow routes to sign-in", async ({ page }) => {
  await page.goto("/races/berlin-marathon");
  await page.getByRole("button", { name: /Follow this race/ }).click();
  await expect(page).toHaveURL(/\/signin/);
});
