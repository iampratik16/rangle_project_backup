# ADR-0003 — Active tab lives in the URL

- Status: Accepted
- Date: 2026-06-01

## Context
The call-detail page has many tabs (Overview, Scorecard, Eval criteria, …). Tab state
could be local component state, but the page has a Share button and users want to link to
a specific tab.

## Decision
The active tab is stored in the URL query (`?tab=`) and read/written through a
`useActiveTab()` hook (in `AtelierTabs`) backed by React Router's `useSearchParams`. The
tab bar and the page content both read this single source of truth — no prop drilling.

## Consequences
- (+) Tabs are shareable/bookmarkable; the Share button becomes meaningful.
- (+) `AtelierTabs` is self-contained; the page just reads `useActiveTab()`.
- (−) Tab identity is now coupled to router state — the page must live under a Router.
- Pattern worth reusing for other view state (filters, sort) via the same seam.
