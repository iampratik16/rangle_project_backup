# NOTES — client-facing build

## Hidden from clients (ADMIN-ONLY) — DO NOT DELETE
These are intentionally hidden from the client UI but kept in the codebase. We
(Radlabs) need them. They remain reachable by direct URL for admins.

| Feature | What we did | Admin access | Re-enable |
|---|---|---|---|
| **Observatory** (pipeline cost/telemetry dashboard) | Removed nav entry from `Shell.tsx` + the `AtelierDetail` sidebar. Route + page kept. | Direct URL: `…/#/observatory` | Uncomment the nav entry in `Shell.tsx` (and the sidebar item in `AtelierDetail.tsx`). |
| **Cost** (per-call cost tab + ₹ totals) | `cost` removed from the rendered tab bar via `HIDDEN_TAB_IDS` in `AtelierTabs.tsx`. `CostSection` + render kept. | Direct URL: `…/#/call/<id>?tab=cost` | Remove `'cost'` from `HIDDEN_TAB_IDS`. |

**Important:** this is *client-side concealment*, not authorization — anyone with the
URL can still reach these. Real role-based access (admin vs client) is a backend/auth
task on the roadmap.

## White-labeling
All user-facing mentions of the AI vendor/model are replaced with **"Powered by
Radlabs"**:
- `CallList.tsx` header, `Observatory.tsx` subheader → "Powered by Radlabs".
- "Gemini estimates" copy → "estimated (ASR alignment not yet run)".
- `data/observatory.json` contains raw `model: gemini-…` fields, but the Observatory
  page is **lazy-loaded** (`React.lazy` in `App.tsx`), so that data is code-split into
  a separate `Observatory-*.js` chunk and is **NOT in the client's main bundle** — it's
  only fetched if an admin navigates to `/observatory`. Verified: 0 `gemini` in the main chunk.

## Still in the client bundle (decide before a strict white-label)
- `data/calls.json` carries `cost_inr_total` per call (22 numbers). The cost **UI** is
  hidden, but the **value** still ships in the main bundle (findable in devtools). To
  remove it entirely, strip `cost_inr_total` from the client `calls.json`
  (in `generate_calls_json.py`); admins still get cost via the Observatory `by_call` rollup.
