import { test, expect, type Page } from "@playwright/test";

// Phase 2 follow loop. Uses the env-gated test-login (E2E_TEST_LOGIN=1).
// Per-user state (follows/signals/docs) PERSISTS in the DB across runs, so each
// test derives a UNIQUE email per run — otherwise a chip is "already registered"
// or a race "already followed" from a prior run and the test's action is a no-op.
const RUN = `${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
const email = (prefix: string) => `${prefix}-${RUN}@example.com`;

async function signIn(page: Page, addr: string) {
  await page.goto("/signin?callbackUrl=/my-races");
  await page.getByLabel("Test email").fill(addr);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  // Wait for the authenticated My Races page to actually render — NOT a URL
  // regex, which would also match the transient /signin?callbackUrl=/my-races
  // and let the test proceed before the session cookie is committed.
  await expect(page.getByRole("heading", { name: "My Races" })).toBeVisible();
}

test("follow loop: sign in → follow Valencia → My Races → unfollow", async ({ page }) => {
  await signIn(page, email("follow"));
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

test("doc checklist persists across sessions with real deadlines", async ({ page }) => {
  await signIn(page, email("docs"));
  await page.goto("/races/valencia-marathon");
  const post = page.waitForResponse((r) => r.url().includes("/follow") && r.request().method() === "POST");
  await page.getByRole("button", { name: /Follow this race/ }).click();
  await post;

  await page.goto("/my-races");
  // A real deadline date is shown before completion (not a relative string).
  await expect(page.getByText(/Upload everything by \d/)).toBeVisible();
  const doc = page.getByRole("button", { name: /Passport/ }).first();
  const patch = page.waitForResponse((r) => r.url().includes("/api/me/docs/") && r.request().method() === "PATCH");
  await doc.click();
  await patch;
  await expect(doc).toHaveAttribute("aria-pressed", "true");
  // Valencia has one doc → completing it resolves the urgency line to a done state.
  await expect(page.getByText(/All documents ready/)).toBeVisible();

  // Cross-session: sign out, sign back in (same user), the check persists (DB).
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/(\?.*)?$/);
  await signIn(page, email("docs"));
  await page.goto("/my-races");
  await expect(page.getByRole("button", { name: /Passport/ }).first()).toHaveAttribute("aria-pressed", "true");
});

test("'I registered' chip: tap records, idempotent, shows social proof", async ({ page }) => {
  await signIn(page, email("registered"));
  await page.goto("/races/amsterdam-marathon");
  const post = page.waitForResponse((r) => r.url().includes("/signals") && r.request().method() === "POST");
  await page.getByRole("button", { name: "I registered" }).click();
  await post;
  await expect(page.getByRole("button", { name: /Registered/ })).toBeDisabled();
  // Social proof reflects the signal after refresh.
  await page.reload();
  await expect(page.getByText(/registered this week/)).toBeVisible();
});

test("GDPR: alert-email consent defaults off, opt-in at signup persists", async ({ page }) => {
  // New user, consent unchecked → defaults false.
  await signIn(page, email("consent-off"));
  let res = await page.request.get("/api/me/profile");
  expect((await res.json()).profile.consentEmailAlerts).toBe(false);

  // New user, consent checked at signup → persists true.
  await page.getByRole("button", { name: "Sign out" }).click();
  // Wait for sign-out to fully land (else /signin sees the session and bounces).
  await expect(page.getByRole("heading", { name: "Discover" })).toBeVisible();
  await page.goto("/signin?callbackUrl=/my-races");
  await page.getByLabel("Test email").fill(email("consent-on"));
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("heading", { name: "My Races" })).toBeVisible();
  res = await page.request.get("/api/me/profile");
  expect((await res.json()).profile.consentEmailAlerts).toBe(true);
});

test("doc tracking requires following the race (API guard)", async ({ page }) => {
  await signIn(page, email("nofollow"));
  // Not following Valencia; find one of its requirement ids via detail API.
  const detail = await (await page.request.get("/api/races/valencia-marathon")).json();
  const reqId = detail.docRequirements[0].id;
  const res = await page.request.patch(`/api/me/docs/${reqId}`, { data: { done: true } });
  expect(res.status()).toBe(403);
  expect((await res.json()).error).toMatchObject({ code: "not_following" });
});

test("signals are idempotent at the API (re-POST creates no second row)", async ({ page }) => {
  await signIn(page, email("idem"));
  const detail = await (await page.request.get("/api/races/queenstown-marathon")).json();
  const ed = detail.editionId;
  const first = await page.request.post(`/api/editions/${ed}/signals`, { data: { kind: "REGISTERED" } });
  expect(first.status()).toBe(201);
  const second = await page.request.post(`/api/editions/${ed}/signals`, { data: { kind: "REGISTERED" } });
  expect(second.status()).toBe(200); // idempotent: existing row, not a new 201
  const summary = await (await page.request.get(`/api/editions/${ed}/signals/summary`)).json();
  expect(summary.registeredThisWeek).toBeGreaterThanOrEqual(1);
  expect(summary).toHaveProperty("medianPaidCents", null);
});

test("profile: save home airport + alert consent", async ({ page }) => {
  await signIn(page, email("profile"));
  await page.goto("/profile");
  await page.getByRole("textbox").first().fill("LHR");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page).toHaveURL(/\/profile\?saved=1/);
  await expect(page.getByText(/Saved/)).toBeVisible();
  // Consent + airport persisted via the API.
  const res = await page.request.get("/api/me/profile");
  const { profile } = await res.json();
  expect(profile.homeAirport).toBe("LHR");
  expect(profile.consentEmailAlerts).toBe(true);
});
