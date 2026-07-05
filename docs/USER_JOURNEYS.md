# User Journeys

The ux-tester agent walks these journeys at every phase gate, in persona, on a
390px mobile viewport, against the running app. Each journey lists the phase it
becomes testable, the steps, what success feels like, and known failure smells.

## Personas

- **Dana, the destination racer (36, Zürich¹)** — runs 2 marathons/year, picks races
  8 months out, combines them with holidays. Plans by *month first* ("I have
  December free"), budget-aware, hates missing early-bird pricing.
  ¹ seed persona city; any home city works — journeys must not depend on it.
- **Leo, the deadline-driven follower (29)** — already knows which races he wants
  (majors), lives in fear of lotteries and sellouts. Checks his phone reactively;
  alerts are his primary interface.
- **Mara, the social runner (42)** — mid-pack, races for the trip and the people.
  Won't book alone; needs to see who else is going, shared stays, shakeouts.

---

## J1 — Find a race by time window (Dana) · Phase 1

1. Open the app cold → Discover
2. Tap month "Dec" → expects the list to shrink to December races
3. Add region "Europe"
4. Open Valencia → skim: date, entry price, trip estimate, how full it is
5. Back → results and filters still intact

**Success feels like:** three taps from cold start to a shortlist; the card already
answers "when, how much (whole trip), can I still get in".
**Failure smells:** filters that don't compose; back losing filter state; entry
price shown with no trip context; a wall of text instead of scene cards.

## J2 — Evaluate a race as a *trip* (Dana) · Phase 1

1. On Valencia detail: read the one-line pitch
2. Check THE COURSE — is it flat? what's the weather that day, typically?
3. Check MAKE IT A TRIP — total estimate, where runners stay
4. Compare: open Zermatt, expect the elevation profile to look obviously different
5. Check the map view: where *is* this, actually?

**Success feels like:** in under a minute Dana can say "flat PB course, mild December,
~€640 all-in, stay in Ruzafa — I'm interested."
**Failure smells:** identical-looking flat/mountain profiles; placeholder copy;
map pins wrong or unlabeled; needing to leave the app to answer basic trip questions.

## J3 — Commit: follow a race (Dana) · Phase 2

1. From Valencia detail, tap **Follow** (signed out) → expects a sign-in ask, not an error
2. Sign in via magic link → returned to where she was
3. Follow → celebration toast "You're going to Valencia."
4. Go to My Races → Valencia there with a day countdown
5. Tick "Passport / ID" on the checklist → sign out, sign back in → still ticked
6. The deadline reads as a real date ("by 6 Nov"), not "30 days before"

**Success feels like:** one concept — following — visibly did three things
(saved, alerts on, docs unlocked), exactly as the button's caption promised.
**Failure smells:** follow silently failing when signed out; losing her place after
auth; any second "save"/"bookmark" concept; checkbox state not persisting.

## J4 — React to intel (Leo) · Phase 3

1. Leo follows Amsterdam (91% full) and Chicago (lottery open)
2. Operator bumps `ops/overrides.yaml` (Amsterdam 91 → 96) + runs ingestion
3. Alerts tab shows a badge; the alert says what changed, in plain words, with
   a projection if available
4. The alert has a primary action ("Register now · €100") linking out, plus View race
5. The Amsterdam card/detail now shows 96% — consistent everywhere
6. Re-run ingestion with no change → no duplicate alert

**Success feels like:** the app watched the race so Leo didn't have to, and told
him *what to do*, not just what happened.
**Failure smells:** alert without an action; stale fill % on cards after an alert;
duplicate notifications; jargon ("regStatus transitioned") instead of human copy.

## J5 — Train toward it (Dana) · Phase 4

1. From My Races → Valencia → set up plan: goal 3:45, intermediate, current ~35 km/wk
2. Plan appears; current week shows today highlighted
3. Mark Tuesday's session done → survives reload
4. Export ICS → opens in a calendar with sessions on the right dates, ending race week

**Success feels like:** thirty seconds to a credible plan that lives where Dana
already looks (My Races + her calendar).
**Failure smells:** plan not ending on race week; sessions on wrong dates;
over-built UI (this feature is deliberately thin — flag scope creep the other way too).

## J6 — Find your people (Mara) · Phase 5

1. On Valencia detail, tap "876 runners going"
2. Race group: going count, meetups, stay shares; posts are recent and race-specific
3. RSVP to the Saturday shakeout → count increments; un-RSVP works
4. Post a stay-share via the composer template (signed in)
5. As a signed-out user: can read everything, composing prompts sign-in
6. Community tab (global) shows her followed races' activity first

**Success feels like:** the group is entered *through the race* and immediately
answers "will I be alone there?" with a no.
**Failure smells:** community as an empty global feed; runners-going count not
tappable; posting possible while signed out; no way back from group to race.

## J7 — Contribute intel (Leo) · Phase 3.5

1. Leo registered for Amsterdam this morning on the official site
2. Opens Stridecation → My Races → Amsterdam shows a one-tap "I registered ✓" chip
3. Taps it → subtle thanks, optional "what did you pay?" — he enters €100, done in 5s
4. Detail page now shows "~92% · runner-sourced" and "12 runners reported registering this week"
5. Re-tapping does nothing bad (idempotent); the prompt never nags again

**Success feels like:** contributing took less effort than dismissing a cookie banner,
and Leo immediately sees his data point make the product smarter.
**Failure smells:** a form where a tap should be; nagging; signals not reflected in
provenance display; being asked while not following the race.

## J0 — First contact, empty everything (all personas) · every phase

A brand-new user with zero follows visits every tab. Each empty state must say
what the tab *will* do and point to the action that fills it. No dead ends,
no apologies, no blank screens.

---

## Gate rule

A phase passes UX when: all journeys tagged for it (plus J0 and all *earlier*
journeys — regression) complete with no SEV-1, and any SEV-2s are explicitly
listed and accepted by the human product owner in the gate decision.
