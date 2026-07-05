// packages/ingestion/src/adapters/types.ts
// SourceAdapter contract — see docs/ARCHITECTURE.md § Ingestion.
// OBSERVES a race we already track (→ RaceObservation → diff engine). For
// DISCOVERY of new races (creating series/edition rows), see the separate
// CatalogSource in ../catalog/types.ts and docs/ADAPTERS.md.
// Implemented in Phase 3. Two observation adapters ship in MVP: "manual" and "html".

import type { RaceObservation } from "@stridecation/shared";

export interface RaceForIngestion {
  editionId: string;
  seriesSlug: string;
  timezone: string;
  registrationUrl: string | null;
  website: string | null;
  sourceConfig: unknown; // adapter-specific config from Race.sourceConfig
}

export interface SourceAdapter {
  name: string;

  /**
   * Fetch the current observable state of a race from this source.
   * MUST: respect robots.txt, identify with an honest User-Agent,
   * never bypass auth/CAPTCHA, and throw (not swallow) on failure so
   * the worker's retry/backoff and dead-letter handling apply.
   */
  fetch(race: RaceForIngestion): Promise<RaceObservation>;
}

// Adapter registry — poller resolves race.sourceConfig.adapter → instance.
// TODO(phase-3): implement ManualAdapter (reads ops/overrides.yaml) and
// HtmlAdapter (cheerio + selector config), then register them here.
// TODO(phase-3.5): CrowdAdapter — aggregates RegistrationSignals into observations
// (fillProvenance: CROWDSOURCED) through this same interface; no side channels.
export const adapters: Record<string, SourceAdapter> = {};
