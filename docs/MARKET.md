# MARKET.md — Landscape, Positioning, Strategy

Compiled July 2026 from primary research. This document informs scope and
sequencing decisions; product truth stays in IMPLEMENTATION_PLAN.md.

## The landscape (who owns which slice of the journey)

| Slice of the journey | Incumbent | What they are | Gap they leave |
|---|---|---|---|
| Find a race | **Ahotu / World's Marathons** (ahotu.com) — world's largest endurance calendar, 35k+ bookable events, 27+ sports, ~1M athletes/month, RaceOffice organizer tool, Strava course-map partnership | The Kayak of races: a powerful directory | Utilitarian UX; no live intel; no trip framing; no journey companion. Founder story (2006) was literally "mix holidays with running new races" — insight identified, never productized |
| Watch a race (price/capacity/lottery) | **Let's Race** (US, iOS) — early-bird alerts, price-increase notifications, price trackers | Calendar + alerts | US-only; running/tri calendar tool, no travel layer, no community, no journal. Validates our core differentiator |
| Book without entry anxiety | **Marathon Tours & Travel** (est. 1979, official WMM travel partner), **Sports Tours International** (50+ yrs, "Europe's No.1"), Travelling Fit, RunFun, FIT | Human travel agencies selling guaranteed-entry + hotel packages | High-touch, expensive, majors-focused. They monetize entry scarcity with commercial bib allocations — partners, not competitors (see Strategy) |
| Train | Runna, Garmin Coach, TrainingPeaks | Commoditized plan generators | Nothing — which is why our training pillar is deliberately thin |
| Race day | RaceJoy, RunGo | Live tracking, cheers, navigation | Different slice; integration targets later |
| Review afterward | **RaceRaves** — ~500k monthly pageviews, reviews for 4,000+ events, "Staging Area" race log, auto-coloring 50-States map | US-centric review community, dated UX | Collection mechanics are brilliant; Europe underserved; no planning/intel side |
| Remember the trip | **Polarsteps** — 20M+ travelers, automatic route tracking (offline-capable), photos/notes per stop, share links, physical **Travel Book** keepsake | The model for effortless documentation + beautiful artifact | Sport-agnostic: no races, no training arc, no finish-line moment |
| Racecation events themselves | Vacation Races (US national parks), Race2Adventure | Event operators who own the "racecation" experience | Content/partnership targets, not platform rivals |
| Sports-travel discovery (adjacent) | SportCation (spectator sports weekends, annual data "Index") | Name-twin in a different vertical | Their annual Index = content-marketing playbook to copy |
| Everything social-athletic | Strava | The activity graph | They partner with race platforms (see Ahotu deal) rather than build discovery — integrate, don't compete |

## The gap, stated precisely

Every pillar of this product exists somewhere; **no one owns the journey**.
A runner planning Valencia today stitches together six products and a
spreadsheet: Ahotu to find, race-site refreshing to watch, a tour operator or
luck to enter, Runna to train, Facebook groups to find people, Polarsteps or
Instagram to remember. The seam between them — one companion across
dream → intel → commit → train → travel → experience → document → share →
dream again — is unoccupied. So is the emotional framing: everyone frames
either the race (logistics) or the trip (generic travel); nobody frames the
**connection between a person and a place, made on foot**.

## Positioning

For runners who travel to race, [product] is the companion for the whole
journey — it watches registrations so you don't miss your race, frames every
race as a trip worth taking, connects you with the runners going where you're
going, and turns each finish into a keepsake — unlike directories (Ahotu),
alert calendars (Let's Race), or generic travel journals (Polarsteps), which
each cover one slice. Europe-first, where live intel has no incumbent.

## Honest risk register

1. **Data bootstrap** — Ahotu has a 16-year head start and organizer feeds.
   Mitigations already in plan: manual curation of a focused Europe catalog
   (depth over breadth), crowdsourced signals (Phase 3.5), organizer dashboard
   as data strategy (post-MVP), LLM extraction (AI_ROADMAP #1).
2. **Breadth vs. depth** — five jobs, each with a one-job incumbent. Mitigation:
   the phase gates. Do not ship a shallow version of everything at once.
3. **Platform risk** — Ahotu could add alerts; Strava could add race travel.
   Defense: the two things hard to bolt on — a compounding snapshot/intel
   pipeline (history is the moat) and the emotional layer (journal, collection,
   brand). Speed on both.
4. **Monetization headwinds** — registration commissions are owned by existing
   checkout rails; travel-affiliate margins are thin.

## Monetization thesis (in priority order)

1. **Premium intel** — free discovery; paid alerts/watchlists/forecasts
   ("Hopper for race entries", powered by our snapshot history).
2. **Race Book** — physical auto-assembled keepsake of the race-trip
   (Polarsteps' proven Travel Book model, race-specific: route, splits, photos,
   the finisher moment). Giftable. High margin. Completes document-and-share.
3. **Operator affiliate on bad news** — when we alert "Berlin lottery closed,"
   the next line is "guaranteed-entry packages via Marathon Tours →". We
   uniquely deliver the bad news first; monetize the rescue. Also the on-ramp
   to official partnerships.
4. **B2B organizer dashboard** — demand analytics (followers, geography,
   price-elasticity signals) in exchange for official data feeds; converts the
   scraping liability into partnerships (see SECURITY.md posture).
5. **Annual "Racecation Report"** — content marketing from our own data
   (sellout speeds, price-rise patterns), per the SportCation Index playbook.
   PR + SEO + authority; not direct revenue.

## What we deliberately do not fight

Strava for the activity graph (integrate), Runna for training depth (thin by
design), RaceJoy for race day (integrate later), tour operators for high-touch
service (partner), Ahotu for catalog breadth (curate depth in Europe first).
