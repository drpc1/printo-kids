<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Karta „Który nie pasuje” na ekranie (S-62)

- **Plan**: context/changes/odd-one-out-on-screen/plan.md
- **Scope**: Phase 2 of 3
- **Reviewed phases**: 2
- **Date**: 2026-12-04
- **Verdict**: APPROVED
- **Findings**: 0 critical 0 warnings 1 observation

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

Evidence: board, view, integration and e2e match the plan's contracts and mirror `MoneyPlay`/`MoneyPlayBoard`/`MoneyGenerator` (shell props, `closed` branch, key-driven restart, `playDisabled`). Rows stand without gaps; `WrongRowMark` reused unchanged; print and sudoku/money flows unaffected (19/19 regression e2e). Gates: e2e 8/8, `npm test` 2193, lint 0 errors, `astro check` and `depcruise` clean. Manual 2.3 confirmed by the user.

## Findings

### F1 — `data-card-key` added to the printed card's SVG

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Scope Discipline
- **Location**: src/components/OddOneOutGenerator.tsx (`OddOneOutSheet` svg)
- **Detail**: Not named in the plan; the e2e needs it to compare the page's card with the card in the view (the money spec reads the same attribute). It is an inert data attribute, absent from the print output's visual result.
- **Fix**: Keep; mention in the PR.
- **Decision**: ACCEPTED
