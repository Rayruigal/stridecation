# PROGRESS.md — Loop State

The single source of truth across loop iterations. Every iteration starts by
reading this file and ends by updating it. Keep it short; move history to the
log at the bottom. Machine-read line: STATUS must be one of
RUNNING | PHASE_GATE | BLOCKED | DONE.

STATUS: PHASE_GATE
CURRENT_PHASE: 2
ITERATION: 4

## Now / Next

- NOW: Phase 2 (Accounts & Follow) complete — all four gate agents cleared; awaiting human sign-off
- NEXT: Phase 3 — Live intel: ingestion, diffing, alerts

## Phase 2 checklist (mirror of plan criteria — check only with evidence)

- [x] Sign in → follow Valencia → appears in My Races with countdown; unfollow removes it
      — e2e follow.spec "follow loop"; My Races shows "152 DAYS"
- [x] Doc checkbox state persists across sessions; deadline shows a real date
      — e2e asserts persistence across sign-out/in + "Upload everything by <date>"
- [x] Following is required for doc tracking; anonymous users hitting Follow get the sign-in flow
      — enforced at API (setDocStatus → 403 not_following, e2e); anon Follow → /signin (e2e)
- [x] "I registered ✓" chip: tap creates a signal, re-tap idempotent, count on detail
      — chip e2e + API idempotency e2e (201 then 200); "N registered this week" shown
- [x] e2e: full follow loop passes — 25 functional/a11y/API/follow tests green, stable ×2 runs

### Phase 2 gate agent reports
- test-runner: GREEN after fixes (typecheck/lint/10 unit/25 e2e/4 visual, no flakiness ×2).
  Caught the non-deterministic same-date sort bug (Amsterdam/Cape Town) → fixed.
- reviewer: REQUEST CHANGES → all addressed. Blocker (consent at signup) fixed;
  API_SPEC endpoints added (GET /api/me/races, PATCH …/alerts); doc-follow guard
  at API; summary shape; tap targets.
- ux-tester: J0/J1/J2/J3 PASS, no SEV-1. SEV-2 (no Discover link from My Races/
  Profile) fixed; SEV-3s fixed (tap target, done-state, Save confirmation).
- design-critic: PASS (no blocking). Advisories fixed (pine sign-in CTA, doc
  race-code). Two design-system decisions deferred to human (see Blockers).

(When a phase completes, append the next phase's criteria here from
docs/IMPLEMENTATION_PLAN.md — copy them verbatim, never paraphrase.)

## Phase 1 checklist (mirror of plan criteria — check only with evidence)

- [x] Filters compose (month=Oct + region=Europe → Amsterdam + nothing else) —
      evidence: e2e `discover.spec.ts` + `api.spec.ts` assert exactly Amsterdam;
      openOnly excludes lottery-closed/opens-soon/sold
- [x] Detail renders all panels for a flat race (Valencia) and a mountain race
      (Zermatt) — evidence: e2e loops both, asserts COURSE/PRICE LADDER/MAKE IT A
      TRIP/DOCUMENTS + real data (€95/€120, 84% fill)
- [x] Map shows pins, correct status colors, popups, region fit — evidence: e2e
      asserts 8 labelled pins, pin-tap → popup Open link to detail, region → 1 pin;
      design-critic re-check PASS on the branded stylized map
- [~] Lighthouse mobile perf ≥85 / a11y ≥95 — a11y covered by axe (0 serious/
      critical on discover, detail, map — stricter than Lighthouse). **Perf ≥85
      NOT automated — waiver requested** (needs a prod-build LHCI job)
- [x] Playwright e2e: filter → open detail → back — evidence: `discover.spec.ts`
- [x] Visual-regression baselines committed; axe green — evidence: 3 @visual
      baselines (discover, valencia, zermatt); axe green in CI (functional suite)
- [x] No hardcoded UI strings — evidence: all components use next-intl `en`
      catalog incl. the map popup; reviewer/test-runner confirmed after fix

### Phase 1 gate agent reports
- test-runner: suites GREEN (typecheck, lint, 10 unit, 15 functional+a11y+API
  e2e, 3 visual). Flagged Lighthouse (waiver above) — addressed map assertions.
- reviewer: REQUEST CHANGES → all findings fixed (popup i18n, map pins, API
  tests, tap target, region/month polish). Re-verify green.
- ux-tester: J0/J1/J2 PASS, no SEV-1. SEV-2 (unstyled 404) fixed; SEV-3s fixed
  (0-count row, month abbrev, empty-state clear, map provenance/overlap noted).
- design-critic: REVISE (map) → RE-CHECK PASS. Discover + detail passed first
  time. Advisory: Europe pin-label overlap at world zoom (zoom resolves).

(When a phase completes, append the next phase's criteria here from
docs/IMPLEMENTATION_PLAN.md — copy them verbatim, never paraphrase.)

## Blockers / questions for the human

- **Phase 2 sign-off needed** (branch phase-2, stacked on main). All four gate
  agents cleared. Waivers/decisions to accept at sign-off:
  - Design-system decision A: may the "Upload everything by {date}" line be
    permanent signal-orange (matches prototype), or only inside a ≤3-day window
    (protects orange's scarcity per DESIGN_SYSTEM)? Currently permanent-orange
    until all docs done (then green).
  - Design-system decision B: may auth/utility primary CTAs be neutral-dark, or
    is pine mandatory for every primary CTA? Made sign-in pine for now.
  - Waiver: Idempotency-Key header mechanism deferred to Phase 6 (POSTs are
    outcome-idempotent now via unique constraints).
  - Waiver: detail page is force-dynamic (per-user) vs ARCHITECTURE's ISR —
    documented DECISION; ISR+client-hydration is a Phase 6 perf task.
  - Waiver: E2E_TEST_LOGIN deploy-unset assertion is a Phase 6 deploy task.
  - Advisory (not changed): My Races card-height hierarchy; per-doc dates that
    duplicate the summary when all deadlines match.
- Phase 1 waiver (still open): Lighthouse perf≥85 not automated (a11y≥95 covered
  by axe, stricter). Accept, or ask for a prod-build LHCI job.
- July 2026 re-scope (review-driven): Phase 4 is now keep-pillar v0 (collection
  map + share page; training → link-out), Phase 5 is community v0 (social
  proof + structured meetups, no free-text UGC). **USER_JOURNEYS.md J5/J6 are
  human-owned and still describe the old scope** — please update them (J5 →
  mark-as-run/collection journey; J6 → meetup RSVP without a post feed) before
  the Phase 4/5 gates, or revert the re-scope.
- docs/GTM.md is a draft awaiting owner approval (seed catalog choice, flagship
  partnership shortlist, launch window).

## Gate sign-offs (human writes these lines; the loop never does)

- Phase 0: signed off via PR merge → main @ 1a8ed24 (2026-07-07)
- Phase 1: signed off via PR merge → main @ 1a8ed24 (2026-07-07)
- Phase 2: —
- Phase 3: —
- Phase 4: —
- Phase 5: —
- Phase 6: —

## Iteration log (newest first, one line each)

2026-07-05 #1 phase-0 — scaffold + data layer; gate: test-runner GREEN, reviewer
REQUEST CHANGES (2 blockers) → fixed: (1) tz-correct date storage (raceDateToUtc/
deadlineToUtc in shared, +unit tests incl. Chicago round-trip; found+fixed a ms
over-correction bug), (2) CI green (passWithNoTests, `pnpm run` not bare `pnpm test`,
vitest→^3.2.6 + vite override for audit). Also: clock ESLint ban extended repo-wide
(db+ingestion). typecheck/lint/test/audit(high)/dev all green.

<!-- e.g.: 2026-07-06 #12 phase-1 — implemented GET /api/races filters; unit tests 14/14; commit a1b2c3 -->
2026-07-07 #4 phase-2 — Accounts & Follow: Auth.js v5 (test-login gated),
follow model + toast, My Races + countdowns + doc checklist, profile + GDPR
consent, "I registered" chip + signals. Gate: test-runner GREEN, reviewer
APPROVE (after fixes), ux-tester PASS (no SEV-1), design-critic PASS. 25 e2e +
10 unit + 4 visual green ×2. Commits 384fe88, d35530a, cbe577e, 16db36d.
2026-07-07 #2 phase-1 — Discovery: races API + list/map/detail, next-intl,
Playwright e2e/a11y/visual. Gate: test-runner GREEN, reviewer APPROVE (after
fixes), ux-tester PASS (no SEV-1), design-critic PASS (after map rebuild).
15 e2e + 10 unit + 3 visual green. Commits bb2b1aa, 09a937f, 2a2d152, 54d0779.
