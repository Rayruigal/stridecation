# Design System — "Dream like a traveler, plan like an athlete"

The approved reference is `design/prototype-v2.jsx`. This doc extracts its rules.
Two registers coexist: a warm **travel register** (dreaming) and a utilitarian
**athlete register** (planning). The contrast between them is the brand.

## Tokens

Colors (Tailwind theme names in parentheses):

| Token      | Hex       | Role |
|------------|-----------|------|
| sand       | `#F3EFE7` | app background |
| paper      | `#FFFDF9` | cards, panels |
| asphalt    | `#1E2124` | primary text |
| ink2       | `#3C4043` | body text |
| muted      | `#5D6158` | secondary text (AA on sand/paper) |
| line       | `#E4DED0` | borders, dividers |
| pine       | `#1C5B48` | brand: CTAs, follow, active filters, links |
| pineSoft   | `#E3EDE7` | brand tint surfaces |
| signal     | `#E8430F` | **urgency only** |
| signalSoft | `#FCEAE2` | urgency tint |
| blue       | `#2547F4` | lottery status, informational |
| green      | `#1E9E63` | open/success |
| amber      | `#C07C04` | warning / opens-soon / 70–89% fill |

Hard rule: **signal orange never styles a normal CTA, brand mark, or decoration.**
It appears only for: alert strips, ≥90% fill, deadlines ≤ 3 days, destructive warnings.

## Typography

| Register | Face | Usage |
|----------|------|-------|
| Travel   | Fraunces (serif; 500/600, italic for blurbs) | destination names, screen H1s, one-line race pitches, celebration toast |
| Athlete  | Barlow Condensed 600–800, caps, tracked | prices, countdowns, panel titles, status chips, tab labels, race codes |
| Body     | system-ui stack | everything else |

Never set logistics data in Fraunces; never set a destination name in Barlow.
Load fonts via `next/font` (Google): Fraunces + Barlow Condensed.

## Signature elements (keep these — they are the identity)

1. **Destination scenes** — illustrated SVG skylines/landscapes per race
   (`components/scene.tsx`, `SCENES` map keyed by slug). Card height 118px,
   hero 190px. Bottom gradient scrim for legibility. Component accepts optional
   `imageUrl` (photography replaces SVG when available); SVG is the fallback,
   plus a neutral dusk gradient for races with neither.
2. **Registration fill track** — 6px track with 25/50/75 km-marker ticks and a
   runner dot at the fill position. Green < 70, amber 70–89, signal ≥ 90.
3. **Price ladder** — vertical tier list: sold tiers struck through, open tier
   green with deadline, upcoming amber.
4. **Elevation sparkline** — pine line + pineSoft fill, 12-point profile,
   non-scaling stroke.
5. **Follow toast** — slides up over the tab bar, destination scene as background:
   "You're going to {city}." Auto-dismiss 3s, respects reduced motion.

## Interaction rules

- **One follow model.** Follow = in My Races + alerts on. No bookmark/save/heart variants.
- **Alerts end in verbs.** Every notification renders an action button with
  specifics ("Lock in Tier 2 · €95"), plus a secondary "View race".
- **Community is entered through races.** The runners-going row on a race page is
  the primary door; the Community tab is secondary.
- Cards: 18px radius, paper on sand, 1px line border, pine border on hover.
- Chips: pill, 36px min height; active = pine bg, white text.
- Tap targets ≥ 44px (36px absolute floor for dense chips), focus-visible rings
  (pine, 2px), `prefers-reduced-motion` kills the toast animation and transitions.
- Empty states direct ("Follow a race in Discover and it lands here…"), never apologize.

## i18n & theming

No user-facing string is hardcoded in components — everything routes through the
next-intl `en` catalog from Phase 1 (Europe-first product; translation must be data,
not surgery). Number/date/currency formatting via `Intl` with the user's locale.
Dark mode: DEFERRED, deliberately — tokens are structured to allow it later, but no
agent improvises one. Fill/price figures always display provenance when estimated
("~91% · estimated" / "runner-sourced").

## Copy voice

Warm, specific, athlete-literate. "PB course", "shakeout run", "bib" are fine.
Numbers are always concrete: real dates ("Upload everything by 6 Nov"), real prices,
real counts. No exclamation marks in system copy; enthusiasm lives in user content
and the celebration toast only.
