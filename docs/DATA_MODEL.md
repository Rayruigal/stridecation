# Data Model Guide

Schema: `packages/db/prisma/schema.prisma`. Notes on the non-obvious parts:

**RaceSeries → RaceEdition** is the core split. A *series* is the recurring
identity — "Valencia Marathon": slug, city, course character (elevation profile),
blurb, scene, and the community, which persists across years. An *edition* is one
year's event: date, **timezone**, tiers, registration state, snapshots, follows,
documents, meetups. `@@unique([seriesId, year])`. This is why Valencia 2027 can
open for registration while 2026 followers and history remain intact. UI slugs
address the series; "the race" a user follows is an edition. When only one
upcoming edition exists (the normal case), the UI can treat series+edition as one
thing — the split is for the data, not the user.

**Timezone** lives on the edition (IANA string). Every deadline computation —
"closes in 11 days", the 14/7/3/1-day alert windows, document due dates — must be
evaluated in the edition's timezone, never server or user time. The shared
`clock` module (Phase 0) is the only sanctioned time source in domain logic.

**fillPct + FillProvenance** — fill is usually an estimate, and the schema is
honest about it: REPORTED (organizer says so), ESTIMATED (tier sellouts),
INFERRED (velocity model), CROWDSOURCED (blended from RegistrationSignals). UI
displays provenance ("~91% · estimated"). Snapshots carry provenance too.

**RegistrationSignal** — crowdsourced intel: one-tap "I registered" /
"I paid €120" / "showed sold-out for me". `@@unique([editionId, userId, kind])`
makes signals idempotent per user. Signals feed fill/price estimates (Phase 3.5)
and are personal data (included in GDPR export/deletion).

**RaceSnapshot** — immutable observation log; never updated, never rendered from.
Kept indefinitely: it is the training data for sellout forecasting (AI_ROADMAP #2).

**RaceChangeEvent + FanoutJob (outbox)** — the diff engine writes the change
event, updates the edition, and inserts a FanoutJob **in one small transaction**.
A worker claims PENDING jobs and batch-creates Notifications outside the hot
path — fan-out to 100k followers must never hold the ingestion transaction open.
`dedupeKey` is unique per edition, so threshold alerts fire once per edition and
reset naturally each year.

**Follow** — the single user↔edition relationship; following is saving. No
bookmark model exists. `alertsOn` is a per-follow mute, default on.

**User** — adds `locale` (i18n-ready) and `consentEmailAlerts` (explicit GDPR
opt-in, set at signup, separate from transactional email).

**Documents, Training, Notifications** — as before, re-pointed at editions.
Notification carries its own actionLabel/actionUrl (alerts end in verbs);
`emailedAt` drives the digest job; `readAt` powers the unread badge.

**Community** — Posts hang off the *series* (community continuity across years)
with an optional edition tag; Meetups hang off an *edition* (a shakeout happens
before a specific race day). Report is the moderation inbox.

**Auth models** — standard Auth.js v5 adapter shapes; don't rename fields.

Conventions: cuid ids; integer cents + ISO currency; UTC storage with
edition-timezone interpretation; cascading deletes flow from RaceSeries and User
so GDPR deletion is one row.
