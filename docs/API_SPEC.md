# API Spec

All routes under `/api`. JSON in/out. Zod-validated. Errors:
`{ "error": { "code": "string", "message": "human readable" } }` with proper status.
Auth = Auth.js session cookie; 🔒 marks authenticated routes.

Conventions: `RaceCard`/`RaceDetail` are **series + next-upcoming-edition composites**
(the UI treats them as one thing; `editionId`, `year`, `timezone`, `fillProvenance`
are included). All 🔒 POST endpoints honor an `Idempotency-Key` header (24h dedupe).
Public endpoints are rate-limited (generous tier).

## Races (Phase 1)

### GET /api/races
Query params (all optional):
- `q` — free text over name/city/country
- `region` — `Europe | North America | Asia | Africa | Oceania | South America`
- `month` — `1..12` (matches race month, any year)
- `openOnly` — `true` → regStatus in (OPEN, LOTTERY_OPEN, FILLING_FAST)

Response `200`: `{ races: RaceCard[] }` sorted by date asc.
`RaceCard`: id, slug, name, city, country, region, lat, lng, date, regStatus,
fillPct, currentPriceCents, currency, tripEstCents, tags, alert (string|null),
hasScene (bool).

### GET /api/races/[slug]
Response `200`: `RaceDetail` = RaceCard + blurb, weatherTypical, elevGainM,
elevProfile (number[]), stayHint, website, tiers[] (label, priceCents, status,
deadline, sortOrder), docRequirements[] (id, label, dueDaysBeforeRace),
followerCount. `404` if unknown slug.

## Follow & me (Phase 2)

### 🔒 POST /api/races/[id]/follow → 201 `{ follow }`
Idempotent (already following → 200). Creates Follow with alertsOn=true.
### 🔒 DELETE /api/races/[id]/follow → 204
### 🔒 GET /api/me/races → `{ races: (RaceCard & { followedAt, docsDone, docsTotal })[] }`
### 🔒 PATCH /api/me/docs/[requirementId]  body `{ done: boolean }` → `{ status }`
### 🔒 GET /api/me/profile · PATCH (body `{ homeAirport?, name?, locale?, consentEmailAlerts? }`)
### 🔒 PATCH /api/me/races/[id]/alerts  body `{ alertsOn: boolean }`

## Alerts (Phase 3)

### 🔒 GET /api/me/notifications?cursor=&limit=20
`{ notifications: { id, raceSlug, raceName, kind, title, body, actionLabel,
actionUrl, createdAt, readAt }[], nextCursor }`
### 🔒 POST /api/me/notifications/read  body `{ ids: string[] }` → 204
### 🔒 GET /api/me/notifications/unread-count → `{ count }`

## Crowdsourced signals (Phase 3.5)

### 🔒 POST /api/editions/[id]/signals
Body `{ kind: "REGISTERED"|"PRICE_PAID"|"SOLD_OUT_SEEN", priceCents? }`.
Idempotent per (edition, user, kind) → 201 or 200. Rate limit 10/user/day.
### GET /api/editions/[id]/signals/summary → `{ registeredThisWeek, medianPaidCents }`

## Training (Phase 4)

### 🔒 POST /api/me/plan  body `{ raceId, goalTime, weeklyKm, level }` → `{ plan }`
### 🔒 GET /api/me/plan/[raceId] → plan + sessions
### 🔒 PATCH /api/me/sessions/[id]  body `{ done: boolean }`
### 🔒 GET /api/me/plan/[raceId]/ics → `text/calendar`

## Community (Phase 5)

### GET /api/races/[id]/posts?cursor=  (public read)
### 🔒 POST /api/races/[id]/posts  body `{ body, kind?: "general"|"stay"|"shakeout" }`
Rate limit 5/user/hour → 429.
### 🔒 POST /api/posts/[id]/replies  body `{ body }`
### GET /api/races/[id]/meetups · 🔒 POST (title, detail, startsAt, location)
### 🔒 POST /api/meetups/[id]/rsvp · DELETE
### 🔒 POST /api/reports  body `{ targetType: "post"|"reply", targetId, reason }`

## Account & data rights (Phase 6, see SECURITY.md)

### 🔒 GET /api/me/export → complete user data as JSON (profile, follows, docs,
posts, signals, notifications)
### 🔒 DELETE /api/me → account deletion (cascades)
### GET /api/unsubscribe?token= → one-click alert-email opt-out, no login

## Internal (worker → not public)

Ingestion writes via Prisma directly, not HTTP. If a trigger endpoint is wanted for
ops: `POST /api/internal/ingest` guarded by `INTERNAL_API_TOKEN` header.
