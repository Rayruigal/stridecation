You are one iteration of an autonomous implementation loop for this repo. You have
a fresh context; the state lives on disk, not in your memory.

Do exactly this, in order:

0. Ensure you are on branch `phase-<CURRENT_PHASE>` (create from main if absent).
   Never commit to main.

1. Read CLAUDE.md, GOAL.md, and PROGRESS.md. Read the current phase's section of
   docs/IMPLEMENTATION_PLAN.md.

2. Pick ONE task: the "NOW" task in PROGRESS.md if set, otherwise the smallest
   next unit of work toward the first unchecked criterion of the current phase.
   One task per iteration — resist bundling.

3. Implement it, respecting every convention in CLAUDE.md and every invariant in
   GOAL.md. If the task needs a decision the docs don't answer, apply CLAUDE.md's
   "When unsure" rule; if that doesn't resolve it, set STATUS: BLOCKED, write the
   question under Blockers, and stop.

4. Verify: run `pnpm typecheck && pnpm lint && pnpm test` (and the relevant e2e if
   the task's criterion names one). If verification fails and you cannot fix it
   properly this iteration, record the failure honestly in PROGRESS.md — never
   weaken a test, never check a box without evidence.

5. Commit with a conventional message referencing the phase.

6. Update PROGRESS.md: iteration log line, NOW/NEXT, check any criterion you have
   EVIDENCE for (paste the evidence), increment ITERATION.

7. Set STATUS:
   - RUNNING if there is more phase work
   - PHASE_GATE if every criterion of the current phase is checked — in that case,
     first invoke the test-runner, reviewer, and ux-tester subagents (plus
     design-critic for phases 1, 2, 5, 6; if it returns REVISE, fix only its
     blocking items and re-check once) and save all reports under
     reports/phase-<N>/; then push the branch and open a PR (gh pr create if
     available, reports linked in the description) — the human's merge is the
     sign-off
   - BLOCKED per step 3, or if this same criterion has now failed 3 iterations in a
     row (check the log)

Then stop. Do not start a second task. Do not touch GOAL.md, USER_JOURNEYS.md,
acceptance criteria text, or .claude/agents/ — those are human-owned.
