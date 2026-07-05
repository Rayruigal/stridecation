# SOURCING.md — Catalog Data Strategy

Based on verified deep research (July 2026; claims adversarially checked against
primary sources, including live probes of the AIMS feed and RunSignup API).
Governs how the catalog grows beyond the 8-race demo seed. SECURITY.md's
scraping posture and ARCHITECTURE.md's alert SLOs bind everything here.

## Tier 1 — build now (free, structured, legal)

| Source | What it gives | Coverage | Access |
|---|---|---|---|
| **AIMS iCal feed** (`webcal://aims-worldrunning.org/events.ics`) | Name, dates, country, organizer contact, race URL for every AIMS-certified member race | ~400–470 races, 120+ countries, rolling ~16-month horizon | Free, machine-readable, refreshed; parse VEVENTs. Distance is coded (M/H/R/U/C). **No registration status, prices, or deadlines.** |
| **World Athletics Label calendar** | The prestige tier: ~300–400 label road races/year with dates, venues, countries | Global top tier | Public HTML page (needs parsing, no API) + downloadable "certified road races" PDF (larger list) |
| **RunSignup public API** (`GET /races`, keyless) | Full registration intel: `is_registration_open`, registration periods with fees + close dates, city/country/date/distance filters, `modified_since` incremental sync, 1,000 results/page. Affiliate program explicitly permits listing | Deep but overwhelmingly US inventory | Free, open, partner-oriented. Fees arrive as formatted currency strings — normalize to integer cents at the adapter boundary |

Combined Tier 1 yield: **~500–800 unique races with identity data** (who/when/
where) and a US-heavy subset with real price/deadline data. This replaces the
hand-typed seed as the catalog backbone and is enough for launch discovery.
Registration intel for European races still comes from ops curation + crowd
signals until Tier 2/3 mature.

## Tier 2 — partnership required (the European intel unlock)

- **Registration platforms — Njuko, mika:timing, Eventrac** (all European):
  these are the systems that *hold* European registration state. They already
  sync outbound to Ahotu via bespoke integrations, so the technical pattern
  exists. Highest-leverage BD conversations we can have; aligns with the
  organizer-dashboard trade (plan Phase 9).
- **Ahotu / World's Marathons**: no public API (verified). Access = bespoke
  partnership. Its model (mirrored registration atop organisers' platforms)
  makes it a channel/partner, not a feed. Do not scrape (see legal).
- **National federations (EA, DLV, RFEA, FFA) race calendars**: plausible but
  UNVERIFIED in this research round — treat as open homework before relying on
  them.

## Tier 3 — careful direct sourcing (the long tail)

- **Polite scraping of individual race-organizer sites** — per existing
  guardrails (robots.txt, ≤1 req/race/hour, honest UA, no auth/CAPTCHA bypass),
  always linking the official site as source of truth. This is the lower-risk
  scraping path (see legal) and feeds the existing `html` adapter.
- **LLM-assisted extraction** (AI_ROADMAP #1) as a *curation accelerator*, not
  an autonomous pipeline. Verified state of the art: with pre-structured input,
  token-level F1 ≈ 0.96 and precision ≈ 0.99 — but only ~half of documents come
  out fully correct, and wrong-value extraction (not malformed output) is the
  dominant failure mode. Binding design consequences:
  1. pre-structure page input (DOM→flat field mapping) before the model sees it;
  2. semantically validate output against the source (dates parse, prices
     plausible vs. history);
  3. human review for every registration-intel field before it can alert
     (consistent with ARCHITECTURE.md quarantine SLO).

## What to AVOID

- **Bulk scraping ToS-protected aggregators** (Ahotu, findarace, etc.).
  Verified legal basis: *Ryanair v PR Aviation* (CJEU C-30/14, 2015) — EU site
  operators can contractually prohibit scraping via T&Cs **even when the
  database itself is unprotected** by copyright or sui generis database right.
  Aggregator scraping = contract-law exposure in our home market. Individual
  organizer sites (whose data we present with attribution and official links)
  are the defensible path.
- Presenting any scraped/extracted price as official (existing rule; bears
  repeating here).

## Search stack decision

**Phase 1: Postgres full-text search + `pg_trgm`, no new infrastructure.**
Verified: the widely cited pg_trgm scaling complaints come from corpora 2–3
orders of magnitude larger (~9.7M documents / ~88 GB text) than any race
catalog (1k–50k rows of short strings). Implementation: a generated `tsvector`
column over name/city/country + GIN trigram index for typo-tolerant `ILIKE`/
similarity matching, combined with the existing structured filters (region,
month, status). This serves the `q` param in `GET /api/races` with zero ops.

**Upgrade trigger, not upgrade plan:** if search UX later demands faceting +
typo tolerance beyond what FTS gives (catalog >> 10k events, search-heavy
usage), adopt **Typesense** (fixed cluster pricing, predictable cost) over
Algolia (per-record/per-search pricing punishes growing catalogs). Claims
comparing Meilisearch unfavorably were refuted in verification — re-evaluate it
honestly at that point.

## Sequencing (maps to plan phases)

1. **Phase 1** (with search): Postgres FTS + pg_trgm behind the existing `q` param.
2. **Phase 3**: `aims-ical` adapter (catalog identity sync) and `runsignup`
   adapter (schema-complete intel reference + US races) join `manual` and
   `html` behind the same `SourceAdapter` interface. World Athletics label list
   as a one-off curated import marking `prestige` tags.
3. **Post-MVP**: Njuko/mika:timing/Eventrac partnership outreach (with the
   Phase 9 organizer-dashboard trade); LLM extraction per AI_ROADMAP
   eval-first rules.
