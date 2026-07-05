# Stridecation — Implementation Plan

Goal: a sport-vacation platform, starting with marathons. Users discover races by
destination/month/region, follow races to get live intel (price tiers, capacity,
lottery windows), manage registration documents, follow a training plan, and join
race-scoped communities.

The clickable design reference lives at `design/prototype-v2.jsx`. It defines the
visual language, screens, interaction model, and data shapes. Port it faithfully;
see `docs/DESIGN_SYSTEM.md` for tokens and rules.

Work proceeds in phases. **Complete a phase (including its acceptance criteria and
tests) before starting the next.** Each phase ends with the app in a deployable state.

---

## Phase 0 — Scaffolding & data layer

**Goal:** monorepo boots, database schema migrated, seed data loaded, empty web app runs.

Tasks:
1. Scaffold the web app: `pnpm create next-app@latest apps/web` — TypeScript, App Router,
   Tailwind, ESLint, `src/` dir, import alias `@/*`. No turbopack config changes needed.
2. Wire pnpm workspaces (root `package.json` + `pnpm-workspace.yaml` already exist).
   Add `@stridecation/db` and `@stridecation/shared` as dependencies of `apps/web`.
3. `packages/db`: Prisma schema is already written (`prisma/schema.prisma`). Run
   `prisma migrate dev --name init` against local Postgres (docker-compose file: create
   one at repo root with postgres:16 + redis:7).
4. Implement `packages/db/seed/seed.ts` to upsert everything in `seed/races.json`
   (races, tiers, document requirements). Idempotent — safe to re-run.
5. `packages/shared`: export the domain types (already stubbed in `src/types.ts`) and
   zod schemas for API payloads.
6. `packages/shared/src/clock.ts`: injectable time source (`clock.now()`) — the ONLY
   sanctioned way to read time in domain logic (deadline math, countdowns, diff
   engine). Add an ESLint rule banning raw `new Date()`/`Date.now()` outside the
   clock module, UI formatting, and tests. This product is drenched in time logic;
   untestable time = flaky suite by December.
7. Seed note: `races.json` entries each create one RaceSeries + its next RaceEdition
   (see schema). Editions carry `timezone` (IANA) — all deadline math uses it.

Acceptance criteria:
- [ ] `docker compose up -d && pnpm db:migrate && pnpm db:seed` succeeds from clean checkout
- [ ] `pnpm dev` serves the Next.js app on :3000
- [ ] `pnpm db:studio` shows 8 series, each with one edition (with timezone), tiers, and doc requirements
- [ ] `pnpm typecheck` passes across all workspaces

---

## Phase 1 — Discovery (public, no auth)

**Goal:** the Discover experience from the prototype — list + map + detail — backed by the DB.

Tasks:
1. API route handlers (see `docs/API_SPEC.md`):
   - `GET /api/races` with `q`, `region`, `month`, `openOnly` filters, sorted by date
   - `GET /api/races/[slug]` with tiers + doc requirements
2. Port the prototype UI into `apps/web` as a mobile-first responsive app:
   - `/(discover)/page.tsx`: search, month chips, region chips, open-reg toggle,
     List|Map segmented control, destination cards (scene, facts row, alert strip,
     fill track)
   - `/races/[slug]/page.tsx`: scene hero, blurb, runners-going row (static count for
     now), alert strip, THE COURSE panel (elevation sparkline from `elevProfile`),
     price ladder, MAKE IT A TRIP panel, documents panel, Follow CTA (routes to
     sign-in until Phase 2)
   - Destination scenes: port the SVG `SCENES` system from the prototype into a
     `<Scene raceId>` component; scenes keyed by race slug, with a neutral fallback
     gradient for races without one. (Swap for photography later — keep the component
     API image-ready: `<Scene>` accepts an optional `imageUrl` that replaces the SVG.)
   - Extract design tokens into Tailwind theme per `docs/DESIGN_SYSTEM.md`
3. Map view: use **MapLibre GL JS** with a free raster/vector style (MapTiler key in
   env, fall back to demotiles if absent). Pins colored by `regStatus` (same palette
   as prototype legend), popup mini-card → link to detail. Region chip selection
   flies the map to the region's bounding box. Cluster markers past 20 in viewport.
4. SSR/ISR: race list and detail are server components with 60s revalidation.
5. i18n scaffolding: next-intl with an `en` catalog only — no user-facing string is
   hardcoded in components. (Europe-first product; translation later is then data,
   not surgery.) Dark mode is explicitly DEFERRED — do not improvise one.
6. Visual regression: Playwright `toHaveScreenshot` baselines for the signature
   elements (destination card, fill track states at 47/84/91%, price ladder,
   elevation sparkline, detail hero) — CI catches accidental pixel drift so the
   design-critic can judge intent.
7. Accessibility in CI: axe-core assertions in the e2e suite for discover + detail
   (zero serious/critical violations).

Acceptance criteria:
- [ ] Filters compose (month=Oct + region=Europe → Amsterdam + nothing else from seed)
- [ ] Detail page renders all panels for both a flat race (Valencia) and a mountain race (Zermatt)
- [ ] Map shows 8 pins, correct status colors, clickable popups, region fly-to works
- [ ] Lighthouse mobile: performance ≥ 85, accessibility ≥ 95 on both pages
- [ ] Playwright e2e: filter → open detail → back, passes
- [ ] Visual-regression baselines committed; axe checks green in CI
- [ ] No hardcoded UI strings (spot-check: grep for literal English in components finds only the catalog)

---

## Phase 2 — Accounts & the Follow model

**Goal:** one "follow" action = saved to My Races + alerts on. This is the product's core loop.

Tasks:
1. Auth.js (NextAuth v5) with email magic-link (Resend) + Google OAuth. Prisma adapter
   (auth models already in schema).
2. `POST/DELETE /api/races/[id]/follow`; optimistic UI on the Follow button (card + detail).
3. Follow celebration toast (port from prototype: scene background, "You're going to {city}").
4. `/my-races`: followed races as scene cards with day countdowns; document checklist
   per race backed by `UserDocumentStatus` (`PATCH /api/me/docs/[requirementId]`);
   concrete upload deadline = race date − `dueDaysBeforeRace`.
5. Profile: home airport (IATA) — stored, displayed in trip-estimate footnote.
   (Live trip pricing is out of scope; `tripEstCents` stays editorial/seeded.)
6. Empty states per prototype copy.
7. GDPR consent: explicit alert-email opt-in checkbox at signup (`consentEmailAlerts`);
   transactional auth email is separate. See SECURITY.md.
8. Idempotency: honor an `Idempotency-Key` header on POST endpoints (follow, later
   posts/signals) — mobile double-taps must not duplicate.
9. STRETCH (human decides at gate, not the loop): follow-by-email for anonymous
   users — capture email + follow without an account, magic-link upgrade later.
   Big funnel win (journey J3 hits sign-in at peak intent); small scope.

Acceptance criteria:
- [ ] Sign in → follow Valencia → appears in My Races with countdown; unfollow removes it
- [ ] Doc checkbox state persists across sessions; deadline shows a real date
- [ ] Following is required for doc tracking; anonymous users hitting Follow get the sign-in flow
- [ ] e2e: full follow loop passes

---

## Phase 3 — Live intel: ingestion, diffing, alerts

**Goal:** the differentiator. Detect changes on race sources and notify followers with actionable alerts.

Architecture: see `docs/ARCHITECTURE.md`. Package: `packages/ingestion`.

Tasks:
1. Implement the `SourceAdapter` interface (stub in `src/adapters/types.ts`):
   `fetch(race) → RaceObservation` (price tiers, fillPct estimate, regStatus, raw payload).
   Ship two adapters:
   - `manual` — reads overrides from an `ops/overrides.yaml` file (lets you demo/curate
     without scraping)
   - `html` — config-driven scraper (CSS selectors per race stored in `Race.sourceConfig`
     JSON) using fetch + cheerio. **Respect robots.txt, 1 req/race/hour max, identify
     with a honest User-Agent, exponential backoff.** No headless browser in MVP.
2. Poller: BullMQ repeatable job (Redis) enqueues one job per active race per hour;
   worker runs adapter, writes `RaceSnapshot`.
3. Diff engine (`src/diff.ts`): compare latest snapshot to race state; on material change
   (tier price/status, fillPct threshold crossings at 70/90/100, regStatus change,
   deadline within 14/7/3/1 days) write `RaceChangeEvent` and update the `Race` row.
4. Alert fan-out via **outbox**: the diff transaction writes RaceChangeEvent rows,
   updates the edition, and inserts a `FanoutJob` — and nothing else (keep it tiny).
   A worker claims PENDING jobs and batch-creates `Notification` rows for followers
   with `alertsOn`, each with an **action** (`actionLabel` + `actionUrl`), e.g.
   "Lock in Tier 2 · €95" → race registration URL. Channels: in-app always; email via
   Resend (batched, max 1 digest/user/day unless deadline-critical), consented users
   only. All deadline windows computed in `edition.timezone` via the clock module.
5. `/alerts` page: in-app feed per prototype (icon by kind, action button, View race).
   Unread badge on the tab.
6. Ops: `pnpm ingest:once --race=valencia-marathon` CLI for manual runs; dead-letter
   queue + Sentry (or console in dev) for failed adapters.
7. Observability: structured logging (pino) with editionId/jobId correlation ids on
   every pipeline stage, and OpenTelemetry traces spanning poll → snapshot → diff →
   fanout → delivery. An alert pipeline you can't trace is one you can't trust.
8. STRETCH (human decides at gate): operator-fallback links on dead-end alerts —
   when an alert says "lottery closed" or "sold out," append "guaranteed-entry
   packages exist via tour operators →" (static links for now; affiliate deals are
   a human task). We deliver the bad news first; we should also deliver the rescue.
   See docs/MARKET.md monetization thesis.

Acceptance criteria:
- [ ] Editing `ops/overrides.yaml` (e.g. Valencia fill 84→91) and running `ingest:once`
      produces a RaceChangeEvent, updates the race card, and creates notifications for followers
- [ ] Deadline alerts fire from a seed race with a tier deadline 3 days out (fake clock in test)
- [ ] Duplicate suppression: re-running ingestion with no changes creates zero events
- [ ] Unit tests for diff engine cover: price change, threshold crossing, no-op, sellout,
      deadline windows in the edition's timezone (injected clock)
- [ ] Fan-out runs via FanoutJob worker; the diff transaction contains no Notification writes

---

## Phase 3.5 — Crowdsourced intel ("Waze for race entries")

**Goal:** users become sensors. One-tap signals solve fill/price data for races that
publish nothing, and create a moat no scraper can copy.

Tasks:
1. `POST /api/editions/[id]/signals` — kinds: REGISTERED, PRICE_PAID (with amount),
   SOLD_OUT_SEEN. Idempotent per (edition, user, kind). Rate-limited.
2. UI: on a followed race's detail + My Races card, a one-tap "I registered ✓" chip;
   after tapping, optional "what did you pay?" quick input. Frictionless, dismissible,
   never nags twice.
3. Blend: a `crowd` pseudo-adapter aggregates recent signals into observations
   (e.g., N REGISTERED signals/week → velocity input; median PRICE_PAID vs current
   tier → price confirmation; ≥3 SOLD_OUT_SEEN → urgent status check). Flows through
   the SAME snapshot→diff→alert pipeline with `fillProvenance: CROWDSOURCED`.
4. Display provenance everywhere fill shows: "~91% · runner-sourced".
5. Social proof loop: "12 runners reported registering this week" on the detail page.

Acceptance criteria:
- [ ] Signal tap → row created, idempotent on re-tap, appears in provenance display
- [ ] 3 seeded SOLD_OUT_SEEN signals produce a change event + follower alerts via the
      normal pipeline (no side channel)
- [ ] Signals appear in GDPR export and are removed on account deletion

---

## Phase 4 — Training

**Goal:** retention feature, deliberately thin. Do not over-build.

Tasks:
1. Plan generator: given race date, goal time, current weekly km → 12–22 week plan from
   3 templates (beginner/intermediate/advanced), stored as `TrainingPlan` + `TrainingSession`.
2. `/my-races` training panel: current week view per prototype (today highlighted,
   tap to mark done).
3. `GET /api/me/plan/[raceId]/ics` — calendar export of sessions.
4. Strava: **link-out only** in MVP (no OAuth sync yet); leave an adapter seam.
5. Health disclaimer (SECURITY.md wording) on every plan view and in the ICS
   description; injury-symptom language routes to "see a professional".

Acceptance criteria:
- [ ] Generating a plan for Valencia (Dec 6) from today yields a plan ending on race week
- [ ] Sessions toggle done/undone and persist; ICS imports cleanly into Google Calendar

---

## Phase 5 — Community

**Goal:** race-scoped groups reached primarily through race pages ("876 runners going" → group).

Tasks:
1. Models are in schema: Post, Reply, Meetup, MeetupRSVP.
2. Race group page `/races/[slug]/community`: stats row (going / meetups / stay shares),
   post feed, composer (auth required), meetup cards with RSVP.
3. Detail-page runners-going row: live count = follower count; taps into the group.
4. Global `/community` feed = recent posts across followed races, then all races.
5. Moderation MVP: report button → `Report` row + email to admin; rate limit posts
   (5/user/hour); profanity filter on the server.
6. "Share your upcoming race" composer: pick a followed race, post templates
   (stay share / shakeout / meetup / general).

Acceptance criteria:
- [ ] Post → appears in race group and global feed; reply works; RSVP toggles
- [ ] Unauthenticated users can read but composing prompts sign-in
- [ ] Rate limit returns 429 with a friendly message; report creates a Report row

---

## Phase 6 — Polish & launch readiness

Tasks:
1. PWA: manifest, icons, installability; web push for alerts (VAPID) with per-user opt-in.
2. Bottom tab bar on mobile widths (Discover / Alerts / My Races / Community) per prototype;
   sidebar nav ≥ 1024px.
3. SEO: race pages get OG images (scene SVG → `@vercel/og`), sitemap, structured data
   (`SportsEvent` JSON-LD).
4. Analytics (PostHog or Plausible), error tracking (Sentry), API rate limiting (Upstash).
5. Accessibility pass: focus states, reduced motion, contrast (muted text ≥ 4.5:1), 44px targets.
5b. GDPR: `GET /api/me/export` (full user data as JSON), account deletion UI,
    alert-email unsubscribe link (one click, no login). Per SECURITY.md.
6. Deploy: Vercel (web) + Neon/Supabase Postgres + Upstash Redis + a worker on Railway/Fly
   for ingestion. Document in README.

Acceptance criteria:
- [ ] Installable PWA receives a test push notification
- [ ] Race page OG image renders the destination scene
- [ ] Production deploy documented and reproducible from README

---

## Out of scope for MVP (do not build yet)

- Payments / paid registrations through the platform (link out to official registration)
- Live flight/hotel pricing (trip estimates stay editorial)
- Native mobile apps (PWA first)
- Strava/Garmin OAuth sync
- Multi-sport (schema is sport-agnostic via `Race.sport`, but UI ships marathon-only)
- Any AI/LLM feature — deferred candidates and the eval-first rules live in `docs/AI_ROADMAP.md`


## Post-MVP roadmap (validated by market research — see docs/MARKET.md)

Not part of the phase-gated MVP contract. Promotion of any item into a numbered
phase requires human sign-off on a written spec. Listed in priority order:

**Phase 7 — Trip Journal & Race Book.** The "document" pillar of the brand
(BRAND.md): a per-trip journal auto-assembled from what the app already knows
(race, route, dates, meetups attended) plus the user's photos and notes; race-day
data (splits, finish) via Strava/Garmin import or manual entry. Output: a
beautiful shareable trip page and a **physical Race Book** (print-on-demand —
Polarsteps' proven Travel Book model, race-specific). This is both the emotional
payoff of the product and monetization item #2. Schema seam to keep open now:
nothing blocks it — trips are (user, edition) pairs; journal entries will be a
new table.

**Phase 8 — Collection map ("places known by foot").** A personal world map that
fills in as you race: countries, continents, World Marathon Majors stars
(RaceRaves' 50-states map mechanic, globalized). Auto-derived from completed
editions in My Races. Retention gold, pure brand fit, small build.

**Phase 9 — Organizer dashboard.** Demand analytics for race organizers
(follower counts, geography, follow-velocity after announcements) in exchange
for official data feeds. Converts scraping liability into partnerships
(SECURITY.md posture) and is monetization item #4.

**Phase 10 — Annual Racecation Report.** Public data story from our snapshot
history (sellout speeds, price-rise patterns by month/region). Content
marketing per the SportCation Index playbook; requires ≥1 year of Phase 3 data.

**AI features** remain governed by docs/AI_ROADMAP.md (eval-first, human-promoted).

## Definition of done (every phase)

- Typecheck, lint, unit tests, and e2e (where specified) pass in CI
- No unhandled promise rejections in server logs during e2e
- Mobile-first: verified at 390px width
- Design tokens from DESIGN_SYSTEM.md — no ad-hoc colors; signal orange = urgency only
