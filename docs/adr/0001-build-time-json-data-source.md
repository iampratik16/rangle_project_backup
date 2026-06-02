# ADR-0001 — Data comes from build-time JSON imports

- Status: Accepted
- Date: 2026-06-01

## Context
The UI needs per-call analysis + cost telemetry. The analyzer produces static files
(see analyzer ADR-0001). The dataset is small and changes only when the pipeline runs.

## Decision
Pages `import callsRaw from '../data/calls.json'` and `observatory.json` directly. No
runtime fetch, no API client, no loading/error states. The JSON is bundled at build time.

## Consequences
- (+) Zero data-fetching code; instant render; trivial static deploy.
- (−) New analysis requires a **rebuild + redeploy**; nothing is live.
- (−) The bundle can drift from the cloud copy (analyzer ADR-0004 owns the publish side).
- (−) No per-user/auth/live data. The audio, by contrast, *is* fetched at runtime from
  public GCS via `audioUrl()` — so data and audio have different freshness models.
- Revisit if the UI needs live/queryable/auth'd data → introduce a data-access **seam**
  (a `callsRepository` interface) so import-vs-fetch is swappable without touching pages.
