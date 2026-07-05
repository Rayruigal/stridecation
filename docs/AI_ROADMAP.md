# AI Roadmap — deferred, not forgotten

The MVP ships with **zero AI features** by design (templates, rules, word filters).
This doc ranks the post-MVP AI candidates, defines the discipline for shipping any
of them, and names the seams today's code must keep open. Nothing here may be
built during phases 0–6. Promotion into a "Phase 7+" requires human sign-off on a
written spec + eval plan.

## The rule: eval-first, always

No AI feature ships without, in this order:
1. **Golden dataset** — ≥50 hand-labeled examples of input → correct output,
   including adversarial/edge cases, checked into `evals/`
2. **Thresholds** — minimum accuracy/precision on the golden set, plus explicit
   cost-per-call and p95-latency budgets, written before implementation
3. **Fallback** — the non-AI path stays alive (templates, selectors, filters);
   AI degrades gracefully to it on low confidence, timeout, or budget breach
4. **Flag** — shipped behind a feature flag, rolled out on real traffic with
   the eval running continuously against sampled production outputs

test-runner inherits eval execution: a red eval blocks like a red unit test.
No new agent role is created for AI work — Claude Code implements, the existing
gate applies, and the design-critic reviews any AI-generated user-facing copy
for voice compliance.

## Candidates, ranked by leverage

### 1. LLM race-data extraction (highest leverage — replaces selector maintenance)
New `llm-extract` SourceAdapter: fetch page → model extracts a strict
`RaceObservation` JSON (zod-validated, temperature 0). Turns "add race #200's
source" from selector engineering into zero work, and survives site redesigns.
Guardrails: extraction confidence score required; low-confidence observations are
stored as snapshots but **never** auto-generate alerts (queue for human review
instead — a false "price increased" alert destroys the product's core trust).
Eval: golden set of saved HTML pages → expected observations, re-run on every
prompt/model change. The adapter interface (`packages/ingestion/src/adapters/types.ts`)
already fits this; keep it that way.

### 2. Sellout & price forecasting ("Hopper for race entries")
We accumulate `RaceSnapshot` time series from day one — that history is the moat.
A forecast ("likely sells out in ~3 weeks", "88% of past editions raised prices in
August") starts as simple regression over fill velocity, not an LLM. Marketing
weapon: a publishable annual "Race Sellout Report". Seam: never delete snapshots;
they are the training data.

### 3. Semantic discovery
"Scenic autumn race in Europe under €800 all-in" — embeddings over race attributes
+ blurbs + (later) community/review text, behind the existing search box (typed
query → hybrid keyword+vector). Seam: keep race attributes normalized and text
fields clean; add pgvector when this is promoted, not before.

### 4. Alert copy generation
Change events → notification copy in the product voice (warm, specific, verb-ended)
instead of string templates. Cheap, low-risk, high polish. Guardrail: numbers in
the copy must be interpolated from the event data, never generated — an LLM
hallucinating a price into an alert is a trust-killer. Eval: voice checklist +
factual-consistency check per DESIGN_SYSTEM copy rules.

### 5. Personalized training plans
Template → adaptive (fitness history, missed sessions, injury flags) only when
retention data proves training is a lever. Safety: conservative progression caps
(≤10%/week volume), injury-symptom language always routes to "see a professional",
and plans carry the standing not-medical-advice disclaimer.

### 6. Community moderation
Word filter → LLM classifier when post volume makes manual review unsustainable.
Human review queue for borderline; never silent deletion.

## Anti-goals

No chatbot interface for its own sake; no AI-generated destination imagery
replacing the scene/photography system without design-critic + human approval;
no feature whose failure mode is a factually wrong alert.
