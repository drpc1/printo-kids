<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Karta „Który nie pasuje” na ekranie (S-62)

- **Plan**: context/changes/odd-one-out-on-screen/plan.md
- **Scope**: Phase 1 of 3
- **Reviewed phases**: 1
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

Evidence: `play.ts` has every function named in the plan contract (`startPlay`, `tapPicture`, `canCheck`, `checkPlay`, `playInProgress`, `pressKey`) and mirrors `src/lib/money/play.ts` (immutable state, `dirty`, `wrong` cleared per row). Glossary entries added as planned. `npm test` 2193 pass, lint 0 errors on the changed files, `astro check` and `depcruise` clean. Manual item 1.2 confirmed by the user.

## Findings

### F1 — `tapPicture` does not bound the picture index

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/lib/odd-one-out/play.ts (`tapPicture`)
- **Detail**: Only the row and a negative column are checked; the state does not know the row length, so a column past the last picture would be stored as a pick. The view (phase 2) passes only columns it draws, and `pressKey` bounds digits by `rowLength`, so nothing reaches it today.
- **Fix**: Leave; the board only renders valid fields.
- **Decision**: SKIPPED
