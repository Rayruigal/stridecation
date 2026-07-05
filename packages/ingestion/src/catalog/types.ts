// packages/ingestion/src/catalog/types.ts
// CatalogSource contract — see docs/ADAPTERS.md and docs/SOURCING.md.
// DISTINCT from SourceAdapter (adapters/types.ts): a CatalogSource DISCOVERS
// races (creates RaceSeries + RaceEdition rows); a SourceAdapter OBSERVES a race
// we already track (feeds the diff engine). runsignup implements both.
// Implemented in Phase 3.

import type { Region, RegStatus, TierStatus } from "@stridecation/shared";

/**
 * A race discovered from a catalog source, pre-DB. The importer resolves this to
 * a RaceSeries (by natural key: normalized name + country + geo) and a
 * RaceEdition (by year), upserting both. Ambiguous series matches go to a human
 * review queue — never auto-merge (see docs/ADAPTERS.md § importer responsibilities).
 */
export interface CatalogRecord {
  source: string; // "aims-ical" | "runsignup" | ...
  sourceRef: string; // stable id AT THE SOURCE — makes re-import idempotent

  // --- series identity ---
  name: string;
  city: string | null;
  country: string; // importer resolves to ISO-3166-1 alpha-2
  region: Region | null; // derived from country if absent
  lat: number | null;
  lng: number | null;
  website: string | null;

  // --- edition ---
  year: number;
  date: Date; // race day (UTC instant; interpret via timezone)
  timezone: string | null; // IANA if known; importer falls back to country default
  distanceKm: number | null;
  registrationUrl: string | null;

  // --- optional live intel (only runsignup/manual fill these) ---
  regStatus?: RegStatus;
  tiers?: {
    label: string;
    priceCents: number; // normalized to integer cents at the adapter boundary
    currency: string; // ISO 4217
    status: TierStatus;
    deadline?: Date;
  }[];

  raw: unknown; // full source payload, stored for audit
}

export interface CatalogSource {
  name: string;

  /**
   * Yield every current + future race this source knows about. Async-iterable so
   * a large paginated API (RunSignup, ≤1000/page) streams instead of buffering.
   * MUST: honest User-Agent, respect the source's rate posture, and throw (not
   * swallow) on transport failure so the importer keeps the last good catalog.
   * @param opts.since incremental sync — only records changed since this instant
   */
  list(opts?: { since?: Date }): AsyncIterable<CatalogRecord>;
}

// Catalog registry — the importer resolves a source name → instance.
// TODO(phase-3): implement AimsIcalSource (CatalogSource) and RunSignupSource
// (CatalogSource + SourceAdapter), then register them here.
// TODO(one-off): world-athletics import script (prestige tags) — run by hand.
export const catalogSources: Record<string, CatalogSource> = {};
