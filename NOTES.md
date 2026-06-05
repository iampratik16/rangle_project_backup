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
- Note: `data/observatory.json` still contains raw `model: gemini-…` fields — that's
  internal telemetry behind the hidden Observatory page, not shown to clients.
