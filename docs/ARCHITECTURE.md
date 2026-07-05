# Architecture

## System overview

```
                       ┌──────────────────────────────┐
                       │        apps/web (Next.js)    │
                       │  RSC pages + API route       │
   Browser / PWA ◄────►│  handlers (REST, zod)        │
   (mobile-first)      └──────┬───────────────────────┘
                              │ Prisma
                              ▼
                       ┌──────────────┐      ┌───────────┐
                       │ Postgres     │      │ Redis     │
                       │ (races,users,│      │ (BullMQ,  │
                       │  snapshots,  │      │  rate     │
                       │  events,     │      │  limits)  │
                       │  community)  │      └─────▲─────┘
                       └──────▲───────┘            │
                              │ Prisma             │ jobs
                       ┌──────┴────────────────────┴─────┐
                       │   packages/ingestion (worker)   │
                       │   poller → adapters → diff →    │
                       │   change events → alert fan-out │
                       └──────────────┬──────────────────┘
                                      │
                          Resend (email) · Web Push (VAPID)
```

Deploy targets: web on Vercel, Postgres on Neon/Supabase, Redis on Upstash,
ingestion worker on Railway/Fly (long-running Node process).

## Ingestion & live-intel pipeline (Phase 3)

The differentiator. Design principles: **observations are immutable, state is derived,
alerts are actions.**

1. **Poll** — a BullMQ repeatable job enqueues one fetch job per active edition per hour.
   Active = edition date in the future and `sourceConfig` present (or manual override exists).

2. **Adapters** — `SourceAdapter.fetch(edition) → RaceObservation`:
   ```ts
   interface RaceObservation {
     editionId: string;
     source: string;          // adapter id: "manual" | "html" | "crowd" | future ids
     capturedAt: Date;
     regStatus?: RegStatus;
     fillPct?: number;
     tiers?: { label: string; priceCents: number; status: TierStatus; deadline?: Date }[];
     raw: unknown;            // full payload for audit/debug
   }
   ```
   - `manual`: reads `ops/overrides.yaml`. Zero network. Default demo/curation path.
   - `html`: config-driven cheerio scraper. Selector config lives in
     `RaceEdition.sourceConfig` so adding a race source is data, not code.
     Politeness rules in CLAUDE.md apply. Fetched content is untrusted data —
     parsed for the configured selectors only, never interpreted as instructions
     (see SECURITY.md).
   - Future: `runsignup` (public API), `ahotu`, partner feeds — same interface.

3. **Snapshot** — every observation is stored as a `RaceSnapshot` row (immutable log).

4. **Diff engine** (`src/diff.ts`) — pure function:
   `diff(currentRaceState, observation) → ChangeEvent[]`. Material changes only:
   - tier price change or tier status change (open→sold, upcoming→open)
   - fillPct crossing 70 / 90 / 100 (threshold events, not every ±1%)
   - regStatus transitions (incl. lottery open/close)
   - a tier or lottery deadline entering the 14 / 7 / 3 / 1-day windows
   Pure + deterministic ⇒ trivially unit-testable and idempotent (re-observing the
   same state yields `[]`).

5. **Apply + outbox** — inside ONE SMALL transaction: write `RaceChangeEvent` rows,
   update the edition to the new state, insert a `FanoutJob`. Nothing else — fan-out
   to large follower counts must never hold this transaction open.

5b. **Fan-out worker** — claims PENDING FanoutJobs and batch-creates `Notification`
   rows for followers with `alertsOn = true`. Each notification carries
   `actionLabel`/`actionUrl` ("Lock in Tier 2 · €95" → official registration page).
   Retries with backoff; a job is DONE only when all notifications are written.

6. **Deliver** — in-app always (Alerts tab, unread badge). Email via Resend:
   deadline-critical (≤3 days) sends immediately; everything else batches into one
   daily digest per user. Web push (Phase 6) mirrors the immediate tier.

Failure handling: per-adapter try/catch → dead-letter queue after 3 backoff retries;
an adapter failure never blocks other races. Snapshots make every alert auditable
("why did we say 91%? → snapshot #1234, source html, captured 14:02").

Time: all deadline windows are computed in `edition.timezone` (IANA) via the shared
`clock` module — never server-local time. Observability: pino structured logs with
correlation ids + OpenTelemetry traces across poll → snapshot → diff → fanout →
delivery.

Sources hierarchy (also a legal posture, see SECURITY.md): partner/official feeds >
public APIs > crowdsourced signals (Phase 3.5 `crowd` pseudo-adapter, same pipeline)
> html scraping (bridge, not strategy).

## Alert accuracy SLOs (binding for Phase 3+)

Trust is the product; one false "price increased" or "sold out" alert costs more
than a hundred missed ones. These targets gate the alert engine, not aspire to it:

- **Zero tolerance for false state-change alerts.** A PRICE/STATUS/LOTTERY alert
  may only fire from a diff between two *confirmed* observations of the same
  source. A parse anomaly (missing selector, implausible delta such as a price
  halving, fillPct decreasing) quarantines the observation into a human review
  queue instead of the diff engine. Quarantine → review → release or discard.
- **Projections are labeled, alerts are not projections.** Sellout *projections*
  ("likely sells out in ~3 weeks") never fire alerts on their own, always show
  their basis ("based on the last 3 weeks' registration pace"), and always carry
  ESTIMATED/INFERRED provenance in the UI. Only observed threshold crossings
  (70/90/100) alert.
- **Staleness budget: 48h.** If an edition's newest snapshot is older than 48h,
  its fillPct/price render with a "last checked <date>" caption and threshold
  alerts pause until a fresh observation confirms.
- **Correction protocol.** If a wrong alert ships, a correction notification goes
  to the same recipients within 24h, and the postmortem note lands in the
  snapshot audit trail. Silent deletion is forbidden.
- Measured monthly once real users exist: false-alert count (target 0),
  median observation→delivery latency (target < 2h for immediate tier).

## Web app structure (Phase 1–2)

```
apps/web/src/
  app/
    (discover)/page.tsx          # list + map + filters (client filter bar, RSC data)
    races/[slug]/page.tsx        # detail (RSC) + client Follow button
    races/[slug]/community/…     # Phase 5
    alerts/page.tsx              # Phase 3
    my-races/page.tsx            # Phase 2
    api/…                        # route handlers per docs/API_SPEC.md
  components/
    scene.tsx                    # SVG destination scenes (ported), imageUrl-ready
    fill-track.tsx  status-chip.tsx  elev-profile.tsx  race-card.tsx
    map-view.tsx                 # MapLibre GL ('use client')
    follow-button.tsx  toast.tsx
  lib/ (prisma client, auth, queries)
```

Rendering: race list/detail are server components with 60s ISR; personalization
(follow state, doc checkboxes) hydrates client-side so public pages stay cacheable.

## Key decisions & rationale

- **PWA over native for MVP** — one codebase, instant iteration, push works on modern
  iOS/Android; revisit native when retention data justifies it.
- **Snapshots + pure diff over in-place mutation** — auditability, idempotence, easy tests.
- **Config-driven scraping over per-race code** — adding race #200 must not require a deploy.
- **Editorial trip estimates over live pricing** — flight APIs are cost/complexity out of
  proportion to MVP value; the number's job is orientation, not booking.
- **Community scoped to races, entered via race pages** — mitigates cold start: a group
  is "alive" at 30 members in a way a global feed is not at 300.
