import { test, expect } from "@playwright/test";

// API contract tests (docs/API_SPEC.md) — request-level, no browser.

test("GET /api/races returns the seeded catalogue", async ({ request }) => {
  const res = await request.get("/api/races");
  expect(res.status()).toBe(200);
  const body = await res.json();
  expect(body.races).toHaveLength(8);
  expect(body).toHaveProperty("nextCursor");
  // RaceCard shape (API_SPEC): editionId + composite fields.
  expect(body.races[0]).toMatchObject({
    editionId: expect.any(String),
    slug: expect.any(String),
    regStatus: expect.any(String),
    currency: expect.any(String),
  });
});

test("filters compose at the API: month=10 + region=Europe → Amsterdam only", async ({ request }) => {
  const res = await request.get("/api/races?month=10&region=Europe");
  const body = await res.json();
  expect(body.races).toHaveLength(1);
  expect(body.races[0].slug).toBe("amsterdam-marathon");
});

test("openOnly excludes lottery-closed / opens-soon / sold-out", async ({ request }) => {
  const res = await request.get("/api/races?openOnly=true");
  const body = await res.json();
  const statuses = new Set(body.races.map((r: { regStatus: string }) => r.regStatus));
  for (const bad of ["LOTTERY_CLOSED", "OPENS_SOON", "SOLD_OUT", "CANCELLED"]) {
    expect(statuses.has(bad)).toBe(false);
  }
});

test("cursor pagination: limit yields a page + nextCursor", async ({ request }) => {
  const first = await (await request.get("/api/races?limit=3")).json();
  expect(first.races).toHaveLength(3);
  expect(first.nextCursor).toBeTruthy();
  const second = await (await request.get(`/api/races?limit=3&cursor=${first.nextCursor}`)).json();
  expect(second.races.length).toBeGreaterThan(0);
  // No overlap between pages.
  const firstIds = new Set(first.races.map((r: { editionId: string }) => r.editionId));
  expect(second.races.some((r: { editionId: string }) => firstIds.has(r.editionId))).toBe(false);
});

test("invalid query → 400 with typed error envelope", async ({ request }) => {
  const res = await request.get("/api/races?month=99");
  expect(res.status()).toBe(400);
  const body = await res.json();
  expect(body.error).toMatchObject({ code: expect.any(String), message: expect.any(String) });
});

test("GET /api/races/[slug] returns detail with tiers; unknown → 404", async ({ request }) => {
  const ok = await request.get("/api/races/valencia-marathon");
  expect(ok.status()).toBe(200);
  const detail = await ok.json();
  expect(detail.slug).toBe("valencia-marathon");
  expect(Array.isArray(detail.tiers)).toBe(true);
  expect(detail.tiers.length).toBeGreaterThan(0);
  expect(detail).toHaveProperty("followerCount");

  const missing = await request.get("/api/races/does-not-exist");
  expect(missing.status()).toBe(404);
  expect((await missing.json()).error).toMatchObject({ code: "not_found" });
});

test("same-date races have a deterministic, stable order", async ({ request }) => {
  // Amsterdam and Cape Town are both 18 Oct — tiebreak by slug must be stable
  // across calls (guards the non-deterministic-ordering bug).
  const order = async () =>
    ((await (await request.get("/api/races")).json()).races as { slug: string }[]).map((r) => r.slug);
  const a = await order();
  const b = await order();
  expect(a).toEqual(b);
  expect(a.indexOf("amsterdam-marathon")).toBeLessThan(a.indexOf("cape-town-marathon"));
});

test("auth guards: mutating/me endpoints return 401 with a typed envelope when signed out", async ({ request }) => {
  const editionId = (await (await request.get("/api/races")).json()).races[0].editionId;
  const cases = [
    ["POST", `/api/editions/${editionId}/follow`],
    ["DELETE", `/api/editions/${editionId}/follow`],
    ["POST", `/api/editions/${editionId}/signals`],
    ["GET", "/api/me/profile"],
    ["GET", "/api/me/races"],
    ["PATCH", "/api/me/docs/whatever"],
  ] as const;
  for (const [method, url] of cases) {
    const res = await request.fetch(url, { method, data: method === "POST" || method === "PATCH" ? {} : undefined });
    expect(res.status(), `${method} ${url}`).toBe(401);
    expect((await res.json()).error).toMatchObject({ code: "unauthorized" });
  }
});
