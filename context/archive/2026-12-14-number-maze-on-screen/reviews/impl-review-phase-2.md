<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: „Labirynt liczbowy” na ekranie (S-69)

- **Plan**: context/changes/number-maze-on-screen/plan.md
- **Scope**: Phase 2 of 3
- **Reviewed phases**: 2
- **Date**: 2026-12-15
- **Verdict**: APPROVED
- **Findings**: 0 critical, 2 warnings, 4 observations

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | WARNING |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

Plan adherence: every item of Phase 2 is MATCH. These extras are harmless:

- keyframes `play-pulse` in `global.css`, with `motion-reduce`;
- the dot at the end of the path turns burgundy next to the bad tail;
- `data-path-end`, `data-wrong-tail`, `data-label` and `data-endpoint`;
- a print test in the e2e spec.

Nine cards on screen instead of seven is a known change: main got Zegar and Krzyżówka.

Success criteria, all run on the staged tree:

- `npm test`: 2492 pass, 0 fail.
- `npm run lint`: 0 errors and 1 warning that was already there before this phase.
- `npx astro check`: 0 errors.
- `npm run depcruise`: no violations.
- `npm run build`: passes.
- e2e (`number-maze-on-screen`, `catalog`, `how-it-works`, `number-maze`) on chromium with `E2E_PORT=4391`: 48 passed, 2 skipped (both skips were there before).
- Break-check: without `onScreen` in `cards.ts`, `cards.test.ts` goes red.
- 2.6: screenshots `nm-wrong.png` and `nm-praise.png` at 390×780 (Playwright).

## Findings

### F1 — Lost pointer capture locks the board

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/components/NumberMazePlayBoard.tsx:197, 252-255
- **Detail**: `leadRef` is cleared only in `pointerup` and `pointercancel`. Capture can be lost with neither event firing, for example when the window loses focus during a drag. After that, the guard `leadRef.current !== null` in `handleDown` blocks every later tap, and with a mouse the board stays dead until the view is closed.
- **Fix**: add `onLostPointerCapture={handleUp}` to the SVG (`handleUp` already checks `pointerId`).
- **Decision**: FIXED — `onLostPointerCapture={handleUp}`; `handleUp` also clears the last finger point.

### F2 — The end-of-path check in `handleMove` reads stale state

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/components/NumberMazePlayBoard.tsx:227-230
- **Detail**: `end` comes from the last render. The finger moves onto N (added, not yet rendered) and then back onto E. `cell === end` (the stale E), so the cut is skipped and the finger and path drift apart. The check is redundant anyway, because `tapCell` on the end of the path returns the state unchanged.
- **Fix**: remove the `cell !== end` condition and call `onCell(cell)` for every cell on the board; update the comment.
- **Decision**: FIXED — the end-of-path condition is gone; with F4 the move taps every crossed cell, and `tapCell` on the end changes nothing.

### F3 — No e2e for leading that starts with an extension

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: tests/e2e/number-maze-on-screen.spec.ts:166-201
- **Detail**: Every leading test starts on a cell of the path. The branch where the press lands on a free cell next to the end and the finger then leads on (`NumberMazePlayBoard.tsx:205`) has no test.
- **Fix**: one case: press on cell 1 with the path `[0]`, move to cell 2, expect `[0,1,2]`.
- **Decision**: FIXED — the mouse-leading e2e presses on a free cell next to the end and leads on.

### F4 — A fast swipe or a diagonal corner cut loses cells

- **Severity**: 💡 OBSERVATION
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Safety & Quality
- **Location**: src/components/NumberMazePlayBoard.tsx:213-231
- **Detail**: `handleMove` taps only the cell under the current sample. If the finger cuts the corner diagonally, or two samples skip a cell, the next cell is not next to the end. `tapCell` ignores it, and the path stops while the finger keeps going. The glossary says „dokłada kolejne sąsiednie kratki”.
- **Fix A ⭐ Recommended**: leave it as it is and check on staging in 3.4 (phone, Poziomy 4 and 6).
  - Strength: no new logic; the user checks how it feels on a real phone in step 3.4 anyway.
  - Tradeoff: if it turns out to be a nuisance, a fix comes in a separate PR.
  - Confidence: MED — samples of `pointermove` on a phone are much denser than a 40 px cell, so skips are rare.
  - Blind spot: not measured on a phone; the corner cut does not depend on sample density.
- **Fix B**: between the previous and current sample, walk the cells along the 4-neighbour line and tap them in order.
  - Strength: the path follows the finger even on a corner cut.
  - Tradeoff: new geometry in the view (or in `play.ts` with tests); the walk has to choose which way to turn at the corner.
  - Confidence: MED — a standard 4-connected line algorithm.
  - Blind spot: a corner cut can lead into a trap the child did not mean to enter.
- **Decision**: FIXED via Fix B (the user saw the path stop with a fast finger) — `cellsAlong` in `play.ts` (5 unit tests) gives the cells the line between two finger samples crosses, sharing a side, with the column first at a corner; the board taps each in `pointermove`. An e2e jump over a cell in one move takes the cell between. The glossary row „Prowadzenie palcem” is updated.

### F5 — Cell names repeat

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: src/components/NumberMazePlayBoard.tsx:305-320
- **Detail**: A cell's `aria-label` is only its number, and traps have numbers close to the path's, so names repeat. Sibling boards give the position in the name (`Obrazek 1.2`, `Cień 3`).
- **Fix**: add the position to the name (for example `7, rząd 2, kolumna 3`) and update the e2e that compares names with the numbers on the card.
- **Decision**: FIXED — `aria-label` = `<liczba>, rząd R, kolumna K`; the e2e compares the number part and checks cell 0 in full.

### F6 — The wrong-path e2e relies on level data

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: tests/e2e/number-maze-on-screen.spec.ts:213-215
- **Detail**: The shortcut along the top row and the right column is wrong only because every level's path is longer than `cols + rows − 1`. A level change would silently turn the test into a check of the right path.
- **Fix**: first assert `answer.length > cols + rows - 1`, with a comment about the level rule.
- **Decision**: FIXED — the e2e first asserts `answer.length > cols + rows - 1`, with a comment.
