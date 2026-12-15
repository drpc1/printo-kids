<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: „Labirynt liczbowy” na ekranie (S-69)

- **Plan**: context/changes/number-maze-on-screen/plan.md
- **Scope**: Phase 3 of 3
- **Reviewed phases**: 3
- **Date**: 2026-12-15
- **Verdict**: APPROVED
- **Findings**: 0 critical, 0 warnings, 3 observations

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

### Plan adherence

Every item of Phase 3 is MATCH.

- **Layout spec.** `tests/e2e/number-maze-on-screen-layout.spec.ts` checks Poziomy 1–6 on the four CI projects, plus phone-360 turned sideways at 780×360. It requires no scroll, every cell, ✓ and the arrow inside the window, ✓ and the arrow off the cells, and a cell of at least 32 px. The cell counts are cols×rows from `levels.ts`.
- **Cleanup.**
  - `public/mockup-number-maze.html` is removed, and nothing outside the change folder refers to it.
  - The glossary needed no change: every code name in it exists in `src/`.
  - S-69 is `done` in „At a glance”, in the slice block and in Backlog Handoff. Prettier re-aligned the table, but with spaces collapsed only those three cells differ.
- **Extra.** A note in `mockup-decisions.md` that the mockup has been removed (history in the change folder).

### Success criteria

- Layout e2e on all CI projects with `E2E_PORT=4391`: 30 passed, 18 skipped (sideways runs only on phone-360).
- Break check: with `LABEL_BAND = 40` the Poziom 4 sideways test on phone-360 fails (cell 20 px < 31.5). The file was restored.
- `npm run lint`: 0 errors.

The failure in `test-results/` that the reviewer pointed out is from that deliberate break check. The layout spec runs again on a fresh build after main with phase 2 is merged in (before the PR).

## Findings

### F1 — `openGame` does not wait for the level name on the bar

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: tests/e2e/number-maze-on-screen-layout.spec.ts:50-58
- **Detail**: `choose()` in `number-maze.spec.ts` waits for "Poziom: N". The layout spec relies on the cell count instead, which is the same for Poziom 3 and Poziom 5. The exact regex for the option makes a wrong level practically impossible; the shadows spec does the same.
- **Fix**: none needed.
- **Decision**: DISMISSED — the same as the shadows spec, which is green in CI.

### F2 — `mockup.mts` would recreate the file in `public/`

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Scope Discipline
- **Location**: context/changes/number-maze-on-screen/mockup.mts:12
- **Detail**: The script is history and goes to the archive with the change.
- **Fix**: none needed.
- **Decision**: DISMISSED

### F3 — `public/mockup-sudoku.html` is still on prod

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Scope Discipline
- **Location**: public/mockup-sudoku.html
- **Detail**: This is the mockup from S-56/S-57, outside this change. It contradicts "nothing temporary on prod".
- **Fix**: a separate cleanup outside S-69.
- **Decision**: SKIPPED — outside this change; reported as a follow-up.
