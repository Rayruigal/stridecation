# Stridecation

**Race the world.** A sport-vacation platform, starting with marathons: destination-first
discovery, live registration intel (price tiers, capacity, lottery windows), document
tracking, training plans, and race-scoped runner communities.

> Design principle: *dream like a traveler, plan like an athlete.*

## Status

Planning-complete scaffold. The approved clickable prototype is at
`design/prototype-v2.jsx`; implementation proceeds per `docs/IMPLEMENTATION_PLAN.md`
(6 phases, each independently shippable). If you are Claude Code: start with
`CLAUDE.md`, then Phase 0.

## Repo layout

```
CLAUDE.md                     ← agent instructions (read first)
.claude/agents/               ← reviewer, test-runner, ux-tester, design-critic subagents
docs/
  IMPLEMENTATION_PLAN.md      ← phased plan + acceptance criteria (source of truth)
  ARCHITECTURE.md             ← system design, ingestion/alert pipeline
  API_SPEC.md                 ← REST contract
  USER_JOURNEYS.md            ← personas + journeys the ux-tester walks at gates
  AI_ROADMAP.md               ← deferred AI candidates + eval-first discipline
  MARKET.md                   ← competitive landscape, positioning, monetization thesis
  NAMING.md                   ← complete naming record (chosen: Milemoir; founder picks highlighted)
  DATA_MODEL.md               ← schema guide
  DESIGN_SYSTEM.md            ← tokens, typography, binding UI rules
design/prototype-v2.jsx       ← approved clickable prototype (visual reference)
apps/web/                     ← Next.js app (created in Phase 0)
packages/
  db/                         ← Prisma schema + seed (8 races)
  ingestion/                  ← poller / diff engine / alert fan-out (Phase 3)
  shared/                     ← domain types + zod schemas
ops/overrides.yaml            ← manual-adapter demo data for live intel
BRAND.md                      ← vision (know a place through your own footsteps), naming status
SECURITY.md                   ← security, privacy (GDPR), legal rules — binding
GOAL.md / PROGRESS.md         ← loop mode: definition of done + persistent state
scripts/loop.sh               ← autonomous inner-loop driver (halts at phase gates)
```

## Stack

Next.js (App Router, TS) · Tailwind · Prisma + Postgres · Redis + BullMQ ·
Auth.js v5 (magic link + Google) · MapLibre GL · Resend · vitest + Playwright ·
pnpm workspaces. Deploy: Vercel + Neon + Upstash + Railway/Fly worker.

## Quickstart (after Phase 0)

```bash
docker compose up -d        # postgres + redis
pnpm install
cp .env.example .env        # fill in
pnpm db:migrate && pnpm db:seed
pnpm dev                    # http://localhost:3000
```

## Product pillars

1. **Discovery** — search + month/region/status filters, destination cards, map view
2. **Live intel** — the differentiator: tier price changes, sellout projections,
   lottery windows, every alert ending in an action
3. **Registration concierge** — per-race document checklists with real deadlines
4. **Training** — thin by design; plan generator + calendar export
5. **Community** — race-scoped groups entered through race pages ("876 runners going")

Out of MVP scope: payments, live flight pricing, native apps, wearable sync
(see plan § Out of scope).
