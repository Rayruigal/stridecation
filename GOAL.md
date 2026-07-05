# GOAL.md — Definition of Done

This file defines "done" for autonomous loop mode. It is deliberately checkable,
not aspirational. The vision lives in README.md; the loop runs on this file.

## The product is done when

Every phase in `docs/IMPLEMENTATION_PLAN.md` satisfies ALL of:
1. Every acceptance criterion checkbox for the phase is checked, with evidence
2. test-runner report: all suites green, zero BLOCKER coverage gaps
3. reviewer report: APPROVE
4. ux-tester report: all phase journeys (+ J0 + earlier journeys) pass, zero SEV-1
5. design-critic report (UI-heavy phases 1, 2, 5, 6 only): PASS, or REVISE
   resolved within its one re-check round
6. **Human sign-off recorded in PROGRESS.md** — the loop cannot grant this itself

## A phase iteration is done when

The single task it picked is implemented, `pnpm typecheck && pnpm lint && pnpm test`
pass, the work is committed (conventional commit referencing the phase), and
PROGRESS.md is updated.

## Invariants — the loop MUST NOT, under any circumstances

- Edit acceptance criteria, GOAL.md, BRAND.md, SECURITY.md, USER_JOURNEYS.md, or agent definitions to
  make failing work "pass". These files are human-owned; propose changes in
  PROGRESS.md § Blockers instead.
- Weaken, skip, or delete a failing test (test-runner rules apply to the
  implementer too).
- Check a checkbox without evidence (a command output, a passing test name, or
  a file:line reference recorded in PROGRESS.md).
- Start work on phase N+1 before phase N has human sign-off in PROGRESS.md.
- Build anything from the plan's "Out of scope for MVP" list.

## Stop conditions (loop must halt and set STATUS accordingly)

- `PHASE_GATE` — all criteria for the current phase are checked and the
  required agent reports are written (test-runner, reviewer, ux-tester; plus
  design-critic on phases 1, 2, 5, 6). Waits for human.
- `BLOCKED` — the same criterion has failed 3 consecutive iterations, or a
  decision is needed that CLAUDE.md's "When unsure" rule cannot resolve.
  Write the question in PROGRESS.md § Blockers.
- `DONE` — all phases signed off.

Non-goals for the loop: refactoring for its own sake, dependency upgrades not
required by a task, and any "while I'm here" work not tied to an unchecked criterion.
