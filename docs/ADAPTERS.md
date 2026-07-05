# ADAPTERS.md — Catalog & Observation Adapter Contracts

Companion to SOURCING.md (which sources) and ARCHITECTURE.md (the pipeline).
This defines the two adapter *roles* and the concrete `aims-ical` and `runsignup`
contracts, with field mappings to the Prisma schema. Contracts are Phase-3 work;
like the rest of `packages/ingestion`, they ship as typed stubs first.

## Two roles, not one

The existing `SourceAdapter.fetch(race)` is an **observation** interface: given a
race we already track, report its current state for the diff engine. AIMS and
RunSignup also do **catalog discovery** — they tell us which races exist so we can
create rows. These are separate interfaces; a source may implement one or both.

```
CatalogSource.list()  →  upsert RaceSeries + RaceEdition   (discovery / backfill)
SourceAdapter.fetch(race) → RaceObservation → diff → alerts (watch / live intel)
```

| Source        | CatalogSource | SourceAdapter | Notes |
|---------------|:---:|:---:|---|
| `aims-ical`   | ✓ | — | identity only: name/date/place/URL, no prices |
| `world-athletics` | ✓ (one-off import) | — | prestige tags; PDF/HTML, run manually not hourly |
| `runsignup`   | ✓ | ✓ | the only free source with live price/deadline data |
| `manual`      | ✓ (via overrides) | ✓ | ops curation; default demo path |
| `html`        | — | ✓ | polite per-organizer scrape, long tail |
| `crowd`       | — | ✓ | Phase 3.5, `fillProvenance: CROWDSOURCED` |

## New interface: CatalogSource

```ts
// packages/ingestion/src/catalog/types.ts
import type { Region, RegStatus, TierStatus } from "@stridecation/shared";

/** A race discovered from a catalog source, pre-DB. The importer resolves this
 *  to a RaceSeries (by natural key) + RaceEdition (by year), upserting both. */
export interface CatalogRecord {
  source: string;            // "aims-ical" | "runsignup" | ...
  sourceRef: string;         // stable id AT THE SOURCE (for idempotent re-import)
  // --- series identity (natural-keyed; see resolution rules below) ---
  name: string;
  city: string | null;
  country: string;           // resolved to ISO-3166-1 alpha-2 by the importer
  region: Region | null;     // derived from country if absent
  lat: number | null;
  lng: number | null;
  website: string | null;
  // --- edition ---
  year: number;
  date: Date;                // race day (UTC instant; interpret via timezone)
  timezone: string | null;   // IANA if known; importer falls back to country default
  distanceKm: number | null;
  registrationUrl: string | null;
  // --- optional intel (only RunSignup fills these today) ---
  regStatus?: RegStatus;
  tiers?: { label: string; priceCents: number; currency: string;
            status: TierStatus; deadline?: Date }[];
  raw: unknown;              // full source payload, stored for audit
}

export interface CatalogSource {
  name: string;
  /** Yield every current+future race this source knows. Paginated/streamed so a
   *  10k-race API doesn't buffer in memory. Throws on transport failure. */
  list(opts?: { since?: Date }): AsyncIterable<CatalogRecord>;
}
```

**Importer responsibilities (not the source's):**
- **Series resolution** — match `CatalogRecord` to an existing `RaceSeries` by a
  natural key (normalized name + country + rough geo), else create one. This is
  the hard, human-supervised part: `berlin-marathon` from AIMS and from RunSignup
  must resolve to the SAME series. New/ambiguous matches land in a review queue,
  never auto-merged. (Dedup is a known open problem — see SOURCING.md.)
- **Provenance & precedence** — never let a lower-authority source overwrite a
  higher one. Precedence: `manual` (human) > `runsignup` (API) > `aims-ical` /
  `world-athletics` (identity feeds) > `html`. Store `source` + `sourceRef` per
  edition so re-imports are idempotent and attributable.
- **Editorial fields stay editorial** — `blurb`, `elevProfile`, `tripEstCents`,
  `stayHint`, `hasScene`, `tags` are NEVER set by a catalog source; they're
  hand-authored. Import only fills factual identity/logistics fields.

## Adapter 1 — `aims-ical` (CatalogSource only)

- **Endpoint:** `GET https://aims-worldrunning.org/events.ics` (one iCal file,
  ~360 KB, ~400 VEVENTs, no key). Refetch daily; it's cheap and regenerated.
- **Parse:** iterate VEVENTs. `SUMMARY`→name, `DTSTART`→date, `LOCATION`→city/
  country, `URL`→website, `DESCRIPTION`→organizer contact. Distance is a coded
  category (M/H/R/U/C) → map to a coarse `distanceKm` (M≈42.195) or leave null.
- **Fills:** name, city, country, date, year, website, distanceKm(coarse).
- **Cannot fill:** regStatus, tiers, prices, deadlines → those stay null;
  registration intel for these races comes from `manual`/`crowd` later.
- **Failure mode:** the whole feed is one request — on non-200 or parse error,
  throw; the importer keeps the last good catalog (never wipes rows on a bad pull).

## Adapter 2 — `runsignup` (CatalogSource + SourceAdapter)

- **Endpoint:** `GET https://runsignup.com/API/races` — keyless, JSON, documented.
  Params: `country_code`, `start_date`/`end_date`, `distance`, `results_per_page`
  (max 1000), `page`, and `modified_since` for incremental sync. Honor their rate
  posture; page through, don't hammer.
- **As CatalogSource.list():** map each race → `CatalogRecord`, including
  `registration_periods` → `tiers`. **Fee normalization is mandatory:** RunSignup
  returns fees as formatted currency STRINGS (e.g. `"$45.00"`); parse to integer
  cents + ISO currency at this boundary (our schema is integer cents everywhere).
  Use `modified_since` to pull only what changed since the last sync.
- **As SourceAdapter.fetch(race):** for a race whose `sourceConfig.adapter ===
  "runsignup"` (store `race_id` in sourceConfig), fetch that one race and return a
  `RaceObservation` with `regStatus`, `tiers`, `fillProvenance: REPORTED` (it's the
  registrar's own data). This flows through the normal diff → alert path.
- **Coverage caveat:** inventory is overwhelmingly US. Its value is (a) a
  schema-complete reference implementation for price/deadline handling, and
  (b) real intel for any US races and the occasional international one. It is NOT
  the European backbone.

## Field-mapping summary (→ Prisma)

| CatalogRecord | → schema | Notes |
|---|---|---|
| name, city, country, lat, lng, website | `RaceSeries.*` | country → `countryCode` (alpha-2); region derived |
| year, date, timezone, distanceKm, registrationUrl | `RaceEdition.*` | timezone fallback = country default if source silent |
| regStatus, tiers[] | `RaceEdition.regStatus`, `PriceTier[]` | only from runsignup/manual; feeds diff engine |
| source, sourceRef, raw | `RaceSnapshot` (audit) + `RaceEdition.sourceConfig` | every import is an auditable snapshot |
| fillProvenance | `RaceEdition.fillProvenance` | `REPORTED` (runsignup) / `ESTIMATED` (default) |

## Sequencing

- **Phase 3 (with the pipeline):** implement `CatalogSource`, the importer with
  series-resolution review queue, and the `aims-ical` + `runsignup` sources
  behind it; `runsignup` also registers as a `SourceAdapter`. `manual` + `html`
  as already planned.
- **One-off before/around Phase 3:** a `world-athletics` import script to tag
  prestige races and seed the majors — run by hand, not hourly.
- **Post-MVP:** partnership adapters (Njuko / mika:timing / Eventrac) implement
  `CatalogSource` + `SourceAdapter` with real European intel — the payoff of the
  organizer-dashboard trade (plan Phase 9).
