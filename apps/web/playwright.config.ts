import { defineConfig, devices } from "@playwright/test";

// E2E + a11y + visual regression for Phase 1 journeys. Mobile-first: 390px, the
// width the ux-tester walks. Reduced motion makes transitions deterministic for
// screenshots. Snapshots are OS-suffixed by Playwright, so CI (Linux) uses its
// own baselines — see the ci workflow.
const PORT = 3000;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.02 } },
  use: {
    baseURL: `http://localhost:${PORT}`,
    viewport: { width: 390, height: 844 },
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } } }],
  // Production build+start, not dev: dev's on-demand route compilation is slow
  // under parallel load and makes auth/navigation flaky. This also matches CI.
  webServer: {
    command: "pnpm build && pnpm start",
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
  },
});
