# PROGRESS.md — Loop State

The single source of truth across loop iterations. Every iteration starts by
reading this file and ends by updating it. Keep it short; move history to the
log at the bottom. Machine-read line: STATUS must be one of
RUNNING | PHASE_GATE | BLOCKED | DONE.

STATUS: RUNNING
CURRENT_PHASE: 0
ITERATION: 0

## Now / Next

- NOW: (task the current iteration is executing — one task only)
- NEXT: (best guess, may be revised)

## Phase 0 checklist (mirror of plan criteria — check only with evidence)

- [ ] docker compose + migrate + seed succeed from clean checkout — evidence:
- [ ] pnpm dev serves on :3000 — evidence:
- [ ] db:studio shows 8 races with tiers and doc requirements — evidence:
- [ ] pnpm typecheck passes across workspaces — evidence:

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

<!-- e.g.: 2026-07-06 #12 phase-1 — implemented GET /api/races filters; unit tests 14/14; commit a1b2c3 -->
