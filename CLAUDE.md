# CLAUDE.md — Stridecation

## What this is

A sport-vacation platform starting with marathons: destination-first race discovery,
live registration intel (price tiers / capacity / lottery windows), document tracking,
training plans, and race-scoped community. Read `docs/IMPLEMENTATION_PLAN.md` first —
it is the source of truth for what to build and in what order.

## Where things are

- `docs/IMPLEMENTATION_PLAN.md` — phased plan with acceptance criteria. Work phase by phase.
- `docs/ARCHITECTURE.md` — system design, ingestion pipeline, alert engine.
- `docs/API_SPEC.md` — REST contract. Don't invent endpoints; extend this file first.
- `docs/DATA_MODEL.md` — entity guide for the Prisma schema.
- `docs/DESIGN_SYSTEM.md` — tokens, typography registers, component rules. Binding.
- `BRAND.md` — what the product means (vision, naming status: working brand is
  Milemoir; archive in docs/NAMING.md). Human-owned; informs
  copy and prioritization judgment. DESIGN_SYSTEM.md governs execution.
- `docs/MARKET.md` — competitive landscape and positioning; consult before scope debates.
- `SECURITY.md` — security, privacy (GDPR), and legal rules. Binding.
- `docs/AI_ROADMAP.md` — deferred AI work; nothing in it may be built in phases 0–6.
- `design/prototype-v2.jsx` — the approved clickable prototype. When porting UI,
  match it: layout, copy, interaction. It is a single-file React mock; decompose it
  into proper components, but keep the visual result identical.
- `apps/web` — Next.js app (create in Phase 0 with create-next-app; it is empty on purpose).
- `packages/db` — Prisma schema + seed.
- `packages/ingestion` — poller/diff/alert worker (Phase 3).
- `packages/shared` — domain types + zod schemas shared by web and ingestion.

## Commands (root)

```
docker compose up -d      # postgres:16 on 5432, redis:7 on 6379
pnpm install
pnpm db:migrate           # prisma migrate dev (packages/db)
pnpm db:seed              # loads packages/db/seed/races.json
pnpm db:studio
pnpm dev                  # next dev (apps/web)
pnpm ingest:once          # one ingestion pass (Phase 3+)
pnpm typecheck && pnpm lint && pnpm test && pnpm e2e
```

If a script is missing, add it to the root package.json rather than documenting a
workspace-local invocation.

## Conventions

- TypeScript strict everywhere. No `any` without a `// why:` comment.
- Next.js App Router. Server components by default; client components only for
  interactivity (filters, map, follow button, composer).
- Validate every API input with zod schemas from `@stridecation/shared`. Return
  typed JSON errors: `{ error: { code, message } }`.
- Money is integer cents + currency code. Dates are UTC in the DB, interpreted in
  `edition.timezone` for all deadline math; format at the edge.
- Time comes ONLY from `@stridecation/shared` `clock` in domain logic — raw
  `new Date()`/`Date.now()` are lint-banned outside the clock module, UI formatting,
  and tests. Deadline windows are computed in the edition's IANA timezone.
- No hardcoded user-facing strings — next-intl catalog from Phase 1.
- SECURITY.md is binding: consent for alert emails, idempotency keys on POSTs,
  disclaimers on training content, provenance on estimated figures.
- Prisma is only imported in server code and `packages/ingestion` — never in client components.
- Tests: vitest for units (diff engine has mandatory coverage), Playwright for the
  e2e flows named in the plan's acceptance criteria.
- Commits: conventional commits, one logical change each. Reference the phase, e.g.
  `feat(phase-1): race detail price ladder`.

## Design rules (binding — see DESIGN_SYSTEM.md)

- Two typographic registers: Fraunces (serif) for destination/emotive text,
  Barlow Condensed caps for data/logistics. Never mix roles.
- Pine `#1C5B48` = brand/CTA. Signal orange `#E8430F` = urgency ONLY (alerts,
  ≥90% fill, imminent deadlines). Never use orange for a normal CTA.
- Every alert ends in an action button (verb + specifics), never bare information.
- One follow model: Follow = saved to My Races + alerts on. There is no separate
  "save" or "bookmark" concept anywhere.
- Tap targets ≥ 44px on mobile; respect `prefers-reduced-motion`.

## Guardrails

- Ingestion (Phase 3): obey robots.txt, ≤ 1 request/race/hour, honest User-Agent
  (`StridecationBot/0.1 (+contact url)`), exponential backoff, and never bypass
  auth walls, CAPTCHAs, or paywalls. The `manual` adapter (ops/overrides.yaml) is
  the default demo path.
- Never commit secrets. `.env.example` lists every variable; keep it current.
- Race data in seed files is illustrative. Do not present scraped prices as official
  in UI copy — always link to the official race website as the source of truth.
- Do not add scope from "Out of scope for MVP" in the plan without being asked.

## Agents & the phase gate

Three subagents are defined in `.claude/agents/` — use them, don't inline their jobs:

- **test-runner** — run PROACTIVELY after any meaningful implementation work.
  Executes typecheck/lint/unit/e2e and reports gaps. It never edits source and
  never weakens tests; if it reports a failure, fix the code, not the test.
- **reviewer** — run before declaring a phase (or large feature) done. Reviews the
  diff against the plan's acceptance criteria, API_SPEC, and DESIGN_SYSTEM.
  A REQUEST CHANGES verdict must be addressed or explicitly escalated to the human.
- **ux-tester** — run at every phase gate, after test-runner is green. Walks
  `docs/USER_JOURNEYS.md` for the phase (plus J0 and all earlier journeys) against
  the running app at 390px. Open SEV-1 = gate closed.
- **design-critic** — run at gates for UI-heavy phases (1, 2, 5, 6), after
  ux-tester passes. Judges rendered screens (screenshots) against the prototype,
  DESIGN_SYSTEM.md, and craft heuristics. Blocking = system violations, degraded
  signature elements, or a core screen failing the "could this be any generic
  template?" squint test. Advisory notes go to the human. Max one revision round
  per phase — do not loop on taste.

**Phase gate protocol** (in order — do not reorder or skip):
1. Implementer: all acceptance criteria self-checked
2. test-runner: all suites green, no BLOCKER coverage gaps
3. reviewer: APPROVE
4. ux-tester: journeys pass, SEV-2s listed
5. design-critic (phases 1, 2, 5, 6 only): PASS, or REVISE → fix blocking items →
   one re-check
6. Human product owner: reviews all reports + waivers, and signs off.
   Only then start the next phase.

Implementer, reviewer, and ux-tester findings can conflict; when they do, present
the disagreement to the human rather than negotiating it away between agents.

## Loop mode (optional)

The repo supports an autonomous inner loop (`scripts/loop.sh`): fresh-context
iterations that read state from PROGRESS.md, do ONE task, verify, commit, and
update state. GOAL.md is the machine-checkable definition of done and lists
invariants the loop must never violate (no editing criteria/tests/agent files,
no unchecked-box claims without evidence, no crossing a phase gate without human
sign-off). The loop halts at PHASE_GATE for the human, at BLOCKED after 3 failed
attempts on one criterion, or when the iteration budget runs out. If you are
running as a loop iteration, scripts/ITERATION_PROMPT.md is your contract.

Loop git discipline is PR-based: all loop work happens on a `phase-<N>` branch
(never main — loop.sh refuses to run on main). At PHASE_GATE the loop pushes the
branch and prepares a PR (gh pr create when available) with the agent reports from
reports/phase-<N>/ attached; the human's sign-off IS the merge to main. Review
independence: reviewer, ux-tester, and design-critic are invoked with the diff/app
and the docs only — never with the implementer's session notes or rationale.
Each iteration appends its approximate cost/turn count to the PROGRESS.md log line.

## When unsure

Prefer the prototype's behavior for UI questions, the plan for scope questions, and
the API spec for contract questions. If all three are silent, choose the simplest
thing that keeps a phase's acceptance criteria green, and leave a `// DECISION:`
comment explaining the choice.
