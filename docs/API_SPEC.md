# API Spec

All routes under `/api`. JSON in/out. Zod-validated. Errors:
`{ "error": { "code": "string", "message": "human readable" } }` with proper status.
Auth = Auth.js session cookie; 🔒 marks authenticated routes.

Conventions: `RaceCard`/`RaceDetail` are **series + next-upcoming-edition composites**
(the UI treats them as one thing; `editionId`, `year`, `timezone`, `fillProvenance`
are included). All 🔒 POST endpoints honor an `Idempotency-Key` header (24h dedupe).
Public endpoints are rate-limited (generous tier).

**ID convention (binding).** `RaceCard.id` is the *series* id; `RaceCard.editionId`
is the *edition* id. Route segments are named for what they take and never mix:
- `[editionId]` — everything time/registration-bound: follow, alert prefs, docs,
  plans, signals, meetups. Two editions of one series may coexist; user state
  always attaches to exactly one edition (see DATA_MODEL.md).
- `[seriesId]` — community posts only (series-scoped for continuity across years).
- `[slug]` — public race pages (resolves to series + next upcoming edition).

## Races (Phase 1)

### GET /api/races
Query params (all optional):
- `q` — free text over name/city/country
- `region` — `Europe | North America | Asia | Africa | Oceania | South America`
- `month` — `1..12` (matches race month, any year)
- `openOnly` — `true` → regStatus in (OPEN, LOTTERY_OPEN, FILLING_FAST)
- `cursor` — opaque cursor from a previous response
- `limit` — default 50, max 100

Response `200`: `{ races: RaceCard[], nextCursor: string|null }` sorted by date asc.
`RaceCard`: id, editionId, slug, name, city, country, region, lat, lng, date,
year, timezone, regStatus, fillPct, fillProvenance, currentPriceCents, currency,
tripEstCents, tags, alert (string|null), hasScene (bool).

`alert` derivation: the `message` of the edition's most recent `RaceChangeEvent`
detected within the last 14 days, else `null`. Computed in the query (join on
latest change event), never stored on the edition.

### GET /api/races/[slug]
Response `200`: `RaceDetail` = RaceCard + blurb, weatherTypical, elevGainM,
elevProfile (number[]), stayHint, website, tiers[] (label, priceCents, status,
deadline, sortOrder), docRequirements[] (id, label, dueDaysBeforeRace),
followerCount. `404` if unknown slug.

## Follow & me (Phase 2)

### 🔒 POST /api/editions/[editionId]/follow → 201 `{ follow }`
Idempotent (already following → 200). Creates Follow with alertsOn=true.
### 🔒 DELETE /api/editions/[editionId]/follow → 204
### 🔒 GET /api/me/races → `{ races: (RaceCard & { followedAt, docsDone, docsTotal })[] }`
### 🔒 PATCH /api/me/docs/[requirementId]  body `{ done: boolean }` → `{ status }`
### 🔒 GET /api/me/profile · PATCH (body `{ homeAirport?, name?, locale?, consentEmailAlerts? }`)
### 🔒 PATCH /api/me/editions/[editionId]/alerts  body `{ alertsOn: boolean }`

## Alerts (Phase 3)

### 🔒 GET /api/me/notifications?cursor=&limit=20
`{ notifications: { id, raceSlug, raceName, kind, title, body, actionLabel,
actionUrl, createdAt, readAt }[], nextCursor }`
### 🔒 POST /api/me/notifications/read  body `{ ids: string[] }` → 204
### 🔒 GET /api/me/notifications/unread-count → `{ count }`

## Crowdsourced signals (Phase 3.5)

### 🔒 POST /api/editions/[editionId]/signals
Body `{ kind: "REGISTERED"|"PRICE_PAID"|"SOLD_OUT_SEEN", priceCents? }`.
Idempotent per (edition, user, kind) → 201 or 200. Rate limit 10/user/day.
### GET /api/editions/[editionId]/signals/summary → `{ registeredThisWeek, medianPaidCents }`

## Keep pillar v0 (Phase 4 — July 2026 re-scope)

### 🔒 GET /api/me/collection → `{ countries: string[], majorsStars: string[],
editions: { editionId, slug, name, city, country, date, ranAt }[] }`
Derived from followed editions marked run.
### 🔒 POST /api/me/editions/[editionId]/ran  body `{ timeSeconds? }` → 201; DELETE → 204
Only past-dated editions; idempotent.
### 🔒 POST /api/me/editions/[editionId]/share → `{ shareId }` (opt-in); DELETE revokes
### GET /api/trips/[shareId] → public trip-page data; `404` if unknown or revoked

## Community v0 (Phase 5 — July 2026 re-scope: no free-text posts in MVP)

### GET /api/races/[slug]/community → `{ followingCount, registeredThisWeek, meetups[] }`
### GET /api/editions/[editionId]/meetups · 🔒 POST (title, startsAt, location — structured fields only)
### 🔒 POST /api/meetups/[id]/rsvp · DELETE
### 🔒 POST /api/reports  body `{ targetType: "meetup", targetId, reason }`

*Deferred post-MVP (plan Phase 8): series posts + replies endpoints, training
plan endpoints (`/api/me/plan/...`). Do not implement in phases 0–6.*

## Account & data rights (Phase 6, see SECURITY.md)

### 🔒 GET /api/me/export → complete user data as JSON (profile, follows, docs,
posts, signals, notifications)
### 🔒 DELETE /api/me → account deletion (cascades)
### POST /api/unsubscribe  body `{ token }` → 204, alert-email opt-out, no login
Email footer links go to the `/unsubscribe` page, which submits the token via
POST; emails also carry `List-Unsubscribe` + `List-Unsubscribe-Post` (RFC 8058)
pointing at this endpoint. The token never appears in a GET URL — query strings
land in access logs, and SECURITY.md forbids logging tokens. Tokens are
per-user, signed, and revoked on use or consent change.

## Internal (worker → not public)

Ingestion writes via Prisma directly, not HTTP. If a trigger endpoint is wanted for
ops: `POST /api/internal/ingest` guarded by `INTERNAL_API_TOKEN` header.
