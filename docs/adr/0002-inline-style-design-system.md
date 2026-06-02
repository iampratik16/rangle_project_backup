# ADR-0002 — Atelier styling via inline styles (current state / known debt)

- Status: Accepted (with known debt)
- Date: 2026-06-01

## Context
The redesigned call-detail experience ("Atelier") has a distinct cream/gold/serif look.
It was built quickly, iterating on visuals directly in the components. Tailwind is set up
and used by older pages, but the Atelier components largely use **inline `style={{}}`**.

## Decision
Atelier components express the theme as inline styles with **hardcoded hex values**
(`#FBF5EA`, `#E8DABD`, `#8F7354`, `#1A0F08`, `#E08A2A`, …) repeated across files.

## Consequences
- (+) Fast to iterate; each component is self-contained; no class-name indirection.
- (−) **No design-token seam** — the same colors are duplicated in many files; a theme
  change is a find-and-replace, and inconsistencies creep in.
- (−) Mixes layout, color, and typography at the call site → low locality for "change the look".
- Natural deepening target: extract a **tokens module** (or Tailwind theme extension) so
  components reference `colors.ivory`, `colors.border`, etc., behind a stable interface.
