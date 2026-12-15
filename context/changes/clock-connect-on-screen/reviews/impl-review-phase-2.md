<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Zegar na ekranie (tryb Połącz)

- **Plan**: context/changes/clock-connect-on-screen/plan.md
- **Scope**: Phase 2 of 2
- **Reviewed phases**: 2
- **Date**: 2026-12-14
- **Verdict**: APPROVED
- **Findings**: 0 critical 1 warnings 1 observations

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | WARNING |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

Checked by the implementer in the main context. `npm test` 2398 pass, `npm run lint` (one old warning), `astro check`, `depcruise` green. Playwright on chromium, phone-360, tablet-768 and pixel-7: all new specs (rules and layout: 5 levels × with/without 24 h, 56 px tap fields, no scroll, phone sideways) pass; `shadows-on-screen`, `catalog`, `how-it-works`, `clock` pass. Manual items 2.4 and 2.5 were exercised by e2e and one 360 px screenshot, not confirmed by the user.

## Findings

### F1 — Unplanned extraction of the dial face and move of line-hit

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Scope Discipline
- **Location**: src/components/ClockDialFace.tsx, src/lib/connect-play/line-hit.ts
- **Detail**: The plan did not list moving `line-hit.ts` to `connect-play/` (names `fromX`/`toX`) or lifting the dial face out of `ClockSheet.tsx`. Both avoid copying code and keep the printed card's markup unchanged (clock e2e and the sheet tests pass); the plan said to share the line logic, and `line-hit` was the only way to do it without a cross-card import.
- **Fix**: none needed; recorded here as drift from the plan.
- **Decision**: ACCEPTED

### F2 — Shadows eraser e2e failed once in the first run

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: tests/e2e/shadows-on-screen.spec.ts:166
- **Detail**: One failure on chromium in the first run, then 8 passes across 4 projects with `--repeat-each=2`. The refactor of the geometry is a pure rename; the test taps the middle of a line whose position depends on a random card. Treated as flaky, not investigated further.
- **Fix**: none.
- **Decision**: SKIPPED
