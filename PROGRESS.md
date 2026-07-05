# PROGRESS.md — Loop State

The single source of truth across loop iterations. Every iteration starts by
reading this file and ends by updating it. Keep it short; move history to the
log at the bottom. Machine-read line: STATUS must be one of
RUNNING | PHASE_GATE | BLOCKED | DONE.

STATUS: PHASE_GATE
CURRENT_PHASE: 0
ITERATION: 1

## Now / Next

- NOW: Phase 0 complete — awaiting gate (test-runner/reviewer/ux-tester + human sign-off)
- NEXT: Phase 1 — Discovery (races API + list/map/detail UI)

## Phase 0 checklist (mirror of plan criteria — check only with evidence)

- [x] docker compose + migrate + seed succeed from clean checkout — evidence:
      `docker compose up -d` (postgres+redis Up); `prisma migrate dev --name init`
      applied migration 20260705161826_init; `pnpm db:seed` → "8 series, 8 editions,
      14 tiers, 16 doc requirements"; re-run identical (idempotent)
- [x] pnpm dev serves on :3000 — evidence: curl → HTTP 200, "✓ Ready in 359ms",
      "GET / 200"
- [x] db:studio shows 8 races with tiers and doc requirements — evidence: direct
      Prisma query listed all 8 series, each ed=1 with tiers 1–3 and docs 1–3,
      all 8 editions carry an IANA timezone (studio is the GUI over the same data)
- [x] pnpm typecheck passes across workspaces — evidence: `pnpm -r typecheck` →
      shared/db/ingestion/web all "Done"

(When a phase completes, append the next phase's criteria here from
docs/IMPLEMENTATION_PLAN.md — copy them verbatim, never paraphrase.)

## Blockers / questions for the human

- July 2026 re-scope (review-driven): Phase 4 is now keep-pillar v0 (collection
  map + share page; training → link-out), Phase 5 is community v0 (social
  proof + structured meetups, no free-text UGC). **USER_JOURNEYS.md J5/J6 are
  human-owned and still describe the old scope** — please update them (J5 →
  mark-as-run/collection journey; J6 → meetup RSVP without a post feed) before
  the Phase 4/5 gates, or revert the re-scope.
- docs/GTM.md is a draft awaiting owner approval (seed catalog choice, flagship
  partnership shortlist, launch window).

## Gate sign-offs (human writes these lines; the loop never does)

- Phase 0: —
- Phase 1: —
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
