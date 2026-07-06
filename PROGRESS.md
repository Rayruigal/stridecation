# PROGRESS.md — Loop State

The single source of truth across loop iterations. Every iteration starts by
reading this file and ends by updating it. Keep it short; move history to the
log at the bottom. Machine-read line: STATUS must be one of
RUNNING | PHASE_GATE | BLOCKED | DONE.

STATUS: RUNNING
CURRENT_PHASE: 2
ITERATION: 3

## Now / Next

- NOW: Phase 2 — Accounts & the Follow model (auth foundation + follow loop)
- NEXT: Phase 2 slice 2 — doc tracking, profile, consent, "I registered" chip

## Phase 2 checklist (mirror of plan criteria — check only with evidence)

- [ ] Sign in → follow Valencia → appears in My Races with countdown; unfollow removes it
- [ ] Doc checkbox state persists across sessions; deadline shows a real date
- [ ] Following is required for doc tracking; anonymous users hitting Follow get the sign-in flow
- [ ] "I registered ✓" chip: tap creates a signal row, re-tap is idempotent, count shows on the detail page
- [ ] e2e: full follow loop passes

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

- Phase 1 sign-off needed: two branch PRs stack — phase-0 (open) and phase-1
  (on top). Please review/merge phase-0 first, then phase-1. Sign-off lines below.
- Phase 1 waiver requested: Lighthouse perf≥85 is not automated (a11y≥95 is
  covered by axe, stricter). Accept the waiver, or ask for a prod-build LHCI job.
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
2026-07-07 #2 phase-1 — Discovery: races API + list/map/detail, next-intl,
Playwright e2e/a11y/visual. Gate: test-runner GREEN, reviewer APPROVE (after
fixes), ux-tester PASS (no SEV-1), design-critic PASS (after map rebuild).
15 e2e + 10 unit + 3 visual green. Commits bb2b1aa, 09a937f, 2a2d152, 54d0779.
