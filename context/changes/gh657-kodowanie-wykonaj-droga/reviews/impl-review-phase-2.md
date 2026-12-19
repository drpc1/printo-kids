<!-- IMPL-REVIEW-REPORT -->
# Implementation Review: Kodowanie na ekranie, Wykonaj: dziecko prowadzi drogę po planszy

- **Plan**: context/changes/gh657-kodowanie-wykonaj-droga/plan.md
- **Scope**: Phase 2 of 4
- **Reviewed phases**: 2
- **Date**: 2026-12-19
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warning, 1 observation

## Verdicts

| Dimension | Verdict |
|-----------|---------|
| Plan Adherence | PASS |
| Scope Discipline | WARNING |
| Safety & Quality | PASS |
| Architecture | PASS |
| Pattern Consistency | PASS |
| Success Criteria | PASS |

Evidence: `npm test` 2600 pass, 0 fail; `npm run lint` 0 errors; `depcruise` and `astro check` clean; `npm run build` ok; e2e kodowanie, kodowanie układ, labirynt liczbowy i jego układ, papierowe kodowanie on chromium, phone-360, pixel-7, tablet-768: 119 passed; break-check (`data-done` removed) turned 3 Wykonaj tests red; Wykonaj tests repeated 4 times, no flakiness; manual 2.7–2.11 confirmed by the user. Plan Contract met: shared hook `useGridPathPointer` used by both boards, board attributes `data-route`, `data-cell`, `data-done`, `data-wrong-from`, `data-walker`; `useWalkReplay` and the replay props removed (review fix F2 of phase 1); Zapisz floors unchanged (`SIZES.zapisz` = 56/44/24/34).

## Findings

### F1 — Literal `\x27` in a JSDoc comment

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Scope Discipline
- **Location**: src/components/CodingPlayBoard.tsx:39
- **Detail**: The comment reads "the mockup\x27s sizes" (an escape written into the text instead of an apostrophe), which shows up as garbage when the comment is read.
- **Fix**: Replace `mockup\x27s` with `mockup's`.
- **Decision**: FIXED via Fix: apostrophe restored

### F2 — Extra dot on the end of the route without a character

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Scope Discipline
- **Location**: src/components/CodingPlayBoard.tsx (`data-route-end`)
- **Detail**: With "Brak" a small dot marks where the route ends. It is not in the plan. It helps the child see where the line ends and is covered by the e2e, so it is benign, but it is a visual decision nobody made.
- **Fix**: Keep it and add one sentence to the PRD in phase 3, or remove the circle and its `data-route-end`.
- **Decision**: ACCEPTED: keep the dot, document it in PRD and glossary in phase 3
