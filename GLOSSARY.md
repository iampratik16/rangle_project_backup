# Domain Glossary — Sales-Call UI

Shared language for the frontend. The data shape comes from the analyzer pipeline;
keys here must match the pipeline's output (see the analyzer's GLOSSARY).

## Data
- **Call** — one analyzed sales conversation, keyed by **call_id** (`AUD-20260530-WA0017`). Loaded from `src/data/calls.json` (build-time import).
- **Observatory data** — pipeline cost/telemetry rollup from `src/data/observatory.json` (`by_agent`, `by_call`, `recent_rows`).
- **Scorecard / dimension / evidence** — per-call rubric scores, axes, and the cited `{at_sec, quote, why}`. Same meaning as the pipeline.

## Pages
- **CallList** (`/`) — landing page: KPI band + **Performance leaderboard** table.
- **AtelierDetail** (`/call/:id`) — the redesigned call-detail page (serif "Atelier" styling). Self-contained (renders its own sidebar, not wrapped in `Shell`).
- **Observatory** (`/observatory`) — cost/usage dashboard.
- **Shell** — sidebar+frame wrapper used by CallList/Observatory (but NOT by AtelierDetail).

## AtelierDetail anatomy
- **Masthead** — the verdict headline, score ring, next action, strengths/improvements.
- **Tabs** — horizontal nav (Overview, Scorecard, Eval criteria, …). Component: `AtelierTabs`; active tab stored in the URL (`?tab=`) via `useActiveTab` (see ADR-0003).
- **Eval criteria** — rubric view: per-dimension description, good/bad bands, AI reasoning, quote.
- **Seek button** (`AtelierSeekButton`) — pill that plays the call audio from a timestamp, to verify feedback against the moment.
- **Player bar** (`AtelierPlayerBar`) — floating mini audio player (fixed bottom-right), mirrors the shared `PlayerContext`.
- **PlayerContext** — single audio element + play/seek state shared across the page.

## Cross-cutting
- **audioUrl(callId)** — builds the public GCS audio URL; picks `.m4a` vs `.aac` from a hardcoded id list (`src/lib/utils.ts`).
- **Atelier theme** — the cream/gold/serif visual language; currently expressed as inline hex styles (see ADR-0002).

## Architecture review terms (deepening method)
- **Module / interface / implementation** — unit + its small public surface + hidden internals.
- **Depth** — hidden complexity per unit of interface; deep modules are the goal.
- **Seam** — a substitution/testing boundary.
- **Adapter** — wrapper over an external dependency behind a local interface.
- **Locality** — related logic kept together so a change touches few files.
