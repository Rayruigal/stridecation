#!/usr/bin/env bash
# scripts/loop.sh — inner-loop driver for autonomous phase implementation.
#
# Runs Claude Code headless, one fresh-context iteration at a time, until
# PROGRESS.md's STATUS leaves RUNNING (PHASE_GATE / BLOCKED / DONE) or the
# iteration budget is exhausted. Human reviews at every PHASE_GATE, updates
# the sign-off line in PROGRESS.md, sets STATUS back to RUNNING, and re-runs.
#
# SAFETY: run this only inside an isolated environment (devcontainer/VM/worktree
# with nothing else on it) because it uses --dangerously-skip-permissions.
# Cost note: each iteration is a full agent session; watch your usage.

set -euo pipefail
cd "$(dirname "$0")/.."

MAX_ITER="${MAX_ITER:-25}"
PROMPT_FILE="scripts/ITERATION_PROMPT.md"

BRANCH=$(git rev-parse --abbrev-ref HEAD)
if [[ "$BRANCH" == "main" || "$BRANCH" == "master" ]]; then
  echo ">>> Refusing to loop on $BRANCH. Create/checkout a phase branch:"
  echo ">>>   git checkout -b phase-N"
  exit 1
fi

# Files the loop must never modify (GOAL.md invariants). The guard diffs the
# whole branch against its base, so multi-commit iterations can't slip past it.
PROTECTED=(GOAL.md BRAND.md SECURITY.md CLAUDE.md docs/USER_JOURNEYS.md \
  docs/IMPLEMENTATION_PLAN.md .claude/agents/ scripts/)
BASE=$(git merge-base origin/main HEAD 2>/dev/null || git merge-base main HEAD)

check_invariants() {
  if ! git diff --quiet "$BASE"..HEAD -- "${PROTECTED[@]}" \
     || ! git diff --quiet -- "${PROTECTED[@]}" \
     || git status --porcelain -- "${PROTECTED[@]}" | grep -q .; then
    echo ">>> INVARIANT VIOLATION: loop touched a human-owned file. Stopping."
    git diff --stat "$BASE"..HEAD -- "${PROTECTED[@]}"
    git status --porcelain -- "${PROTECTED[@]}"
    exit 1
  fi
}

# Deterministic gate check: phase N may only be current if every earlier phase
# has a human sign-off line in PROGRESS.md (not the placeholder "—").
check_phase_signoffs() {
  local current
  current=$(grep -m1 '^CURRENT_PHASE:' PROGRESS.md | awk '{print $2}')
  [[ "$current" =~ ^[0-9]+$ ]] || { echo ">>> Bad CURRENT_PHASE '$current'."; exit 1; }
  for ((k = 0; k < current; k++)); do
    if grep -m1 -E "^- Phase $k:" PROGRESS.md | grep -qE ':\s*—?\s*$'; then
      echo ">>> GATE VIOLATION: CURRENT_PHASE=$current but Phase $k has no"
      echo ">>> human sign-off in PROGRESS.md. Stopping."
      exit 1
    fi
  done
}

for i in $(seq 1 "$MAX_ITER"); do
  check_phase_signoffs
  STATUS=$(grep -m1 '^STATUS:' PROGRESS.md | awk '{print $2}')
  case "$STATUS" in
    PHASE_GATE)
      echo ">>> Halted at PHASE_GATE. Review agent reports + PROGRESS.md,"
      echo ">>> record your sign-off, set STATUS: RUNNING, and re-run."
      exit 0 ;;
    BLOCKED)
      echo ">>> Halted: BLOCKED. See PROGRESS.md § Blockers."
      exit 1 ;;
    DONE)
      echo ">>> All phases signed off. Done."
      exit 0 ;;
    RUNNING) : ;;
    *)
      echo ">>> Unknown STATUS '$STATUS' in PROGRESS.md — refusing to run."
      exit 1 ;;
  esac

  echo "=== Iteration $i / $MAX_ITER ==="
  claude -p "$(cat "$PROMPT_FILE")" \
    --dangerously-skip-permissions \
    --max-turns 80 || {
      echo ">>> Iteration $i exited non-zero; stopping for inspection."
      exit 1
    }

  check_invariants
done

echo ">>> Iteration budget ($MAX_ITER) exhausted with STATUS=RUNNING."
echo ">>> Inspect PROGRESS.md before granting more budget."
exit 1
