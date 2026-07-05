// @stridecation/shared — domain types + zod schemas shared by web and ingestion.
// Phase 0 fleshes this out with zod schemas for every API payload (see docs/API_SPEC.md).

export type Region =
  | "Europe"
  | "North America"
  | "South America"
  | "Asia"
  | "Africa"
  | "Oceania";

export type RegStatus =
  | "OPEN"
  | "FILLING_FAST"
  | "LOTTERY_OPEN"
  | "LOTTERY_CLOSED"
  | "OPENS_SOON"
  | "SOLD_OUT"
  | "CANCELLED";

export type TierStatus = "UPCOMING" | "OPEN" | "SOLD" | "CLOSED";

export type FillProvenance = "REPORTED" | "ESTIMATED" | "INFERRED" | "CROWDSOURCED";

// RaceCard/RaceDetail are SERIES + NEXT-UPCOMING-EDITION composites — the UI
// treats them as one thing; editionId is what follow/signals/docs act on.
export interface RaceCard {
  id: string;        // series id
  editionId: string;
  year: number;
  timezone: string;  // IANA — all deadline math uses this
  slug: string;
  name: string;
  city: string;
  country: string;
  region: Region;
  lat: number;
  lng: number;
  date: string; // ISO
  regStatus: RegStatus;
  fillPct: number;
  fillProvenance: FillProvenance;
  currentPriceCents: number | null;
  currency: string;
  tripEstCents: number | null;
  tags: string[];
  alert: string | null;
  hasScene: boolean;
}

export interface PriceTierDTO {
  label: string;
  priceCents: number;
  status: TierStatus;
  deadline: string | null;
  sortOrder: number;
}

export interface RaceDetail extends RaceCard {
  blurb: string | null;
  weatherTypical: string | null;
  elevGainM: number | null;
  elevProfile: number[] | null;
  stayHint: string | null;
  website: string | null;
  tiers: PriceTierDTO[];
  docRequirements: { id: string; label: string; dueDaysBeforeRace: number }[];
  followerCount: number;
}

// ---- ingestion (see docs/ARCHITECTURE.md) ----

export interface RaceObservation {
  editionId: string;
  source: string; // "manual" | "html" | ...
  capturedAt: Date;
  regStatus?: RegStatus;
  fillPct?: number;
  fillProvenance?: FillProvenance;
  tiers?: { label: string; priceCents: number; status: TierStatus; deadline?: Date }[];
  raw: unknown;
}

export type ChangeKind = "PRICE" | "CAPACITY" | "STATUS" | "DEADLINE" | "LOTTERY";

export interface ChangeEventDraft {
  editionId: string;
  kind: ChangeKind;
  before: unknown;
  after: unknown;
  message: string; // human-readable seed for notification body
  dedupeKey: string; // e.g. "CAPACITY:90", "DEADLINE:tier2:7d"
  actionLabel?: string; // "Lock in Tier 2 · €95"
  actionUrl?: string;
}
