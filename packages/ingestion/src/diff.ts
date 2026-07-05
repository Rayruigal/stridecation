// packages/ingestion/src/diff.ts
// Pure diff engine: (current race state, new observation) → material change events.
// Implemented + unit-tested in Phase 3. Purity is the point: no I/O in this module.
//
// Rules (see docs/ARCHITECTURE.md):
// 1. PRICE     — a tier's priceCents changed, or currentPrice (lowest OPEN tier) changed.
//                dedupeKey: `PRICE:${tierLabel}:${newPriceCents}`
// 2. STATUS    — tier status transition (UPCOMING→OPEN, OPEN→SOLD) or race regStatus
//                transition. dedupeKey: `STATUS:${scope}:${to}`
// 3. CAPACITY  — fillPct crossed a threshold (70 / 90 / 100) upward. NOT every ±1%.
//                dedupeKey: `CAPACITY:${threshold}` (unique per race ⇒ fires once ever
//                per threshold. dedupeKey is unique per EDITION, so each year's
//                edition resets thresholds naturally — no namespace tricks needed.
// 4. DEADLINE  — a tier/lottery deadline entered a window (14 / 7 / 3 / 1 days),
//                evaluated against `now` (injected clock) IN THE EDITION'S TIMEZONE
//                — "closes Jul 16" means end of Jul 16 in edition.timezone.
//                dedupeKey: `DEADLINE:${tierLabel}:${window}d`
// 5. LOTTERY   — regStatus transitions involving lottery states get kind LOTTERY
//                instead of STATUS, because their notification copy differs.
//
// Every ChangeEventDraft must include a human `message` and, where a user action
// exists, actionLabel + actionUrl (registration page). Alerts end in verbs.

import type { RaceObservation, ChangeEventDraft } from "@stridecation/shared";

export interface CurrentRaceState {
  editionId: string;
  timezone: string; // IANA — deadline windows are computed in THIS timezone
  regStatus: string;
  fillPct: number;
  registrationUrl: string | null;
  tiers: { label: string; priceCents: number; status: string; deadline: Date | null }[];
}

export function diff(
  current: CurrentRaceState,
  observation: RaceObservation,
  now: Date
): ChangeEventDraft[] {
  // TODO(phase-3): implement per the rules above.
  // Required unit tests (vitest):
  //   - price change on open tier → one PRICE event with action
  //   - fill 84 → 91 → one CAPACITY:90 event; 91 → 92 → none
  //   - identical observation → []
  //   - fill → 100 → CAPACITY:100 + STATUS event to SOLD_OUT
  //   - deadline 8d → 6d out (with fake `now`) → DEADLINE:…:7d event
  void current; void observation; void now;
  throw new Error("diff engine not implemented — Phase 3");
}
