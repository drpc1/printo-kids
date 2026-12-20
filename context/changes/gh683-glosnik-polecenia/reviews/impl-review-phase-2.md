<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Głośnik czyta polecenie karty na ekranie (GitHub 683)

- **Plan**: context/changes/gh683-glosnik-polecenia/plan.md
- **Scope**: Phase 2 of 3
- **Reviewed phases**: 2
- **Date**: 2026-12-20
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warning, 4 observations

## Verdicts

| Dimension           | Verdict                                                                                                                      |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Plan Adherence      | PASS                                                                                                                         |
| Scope Discipline    | WARNING (benign extras: `src/lib/sheet/card-instructions.ts` reads `instructionText`; `TOOL_SELECTOR`, `expectSpeakerClear`) |
| Safety & Quality    | WARNING                                                                                                                      |
| Architecture        | PASS                                                                                                                         |
| Pattern Consistency | PASS                                                                                                                         |
| Success Criteria    | PASS (automated green; manual 2.6–2.9 pending, to be done on staging)                                                        |

Plan items 1–5 all MATCH (commit 92a99b12); F6 from the phase 1 review is done. The keys passed to `speech` are the ones each view compares to spot a new card, and the paper text is byte-identical. Re-run on review: `npm test` 2658 pass, `npm run lint` 0 errors, `npm run depcruise` clean, `npx astro check` 0 errors, build + e2e (speaker, every on-screen layout and flow spec) 343 passed, `character-speaks.spec.ts` 120 passed.

## Findings

### F1 — The sentence test compares five cards' fields with themselves

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/lib/play/screen-instructions.test.ts:35, :54-61, :106, :115-117
- **Detail**: For Sudoku, Sekwencje, Cienie, Zegar Połącz and Krzyżówka the rows set `speaker` and `paper` to the same expression, so `assert.equal(line.speaker, line.paper)` cannot fail, and lines 115-117 restate the definition `instructionText = INSTRUCTION_LINES.join(" ")`. The plan's fixed sentences for these five cards are pinned only by `play-speaker.spec.ts` (Chromium e2e). Kodowanie Zapisz is a real check.
- **Fix**: Give every row the sentence from the plan's table and assert `speaker` (and, for the paper-sentence cards, `paper`) equals it; drop the tautological lines 115-117.
- **Decision**: FIXED — every row carries the plan sentence written out (`expected`); the speaker and, for the paper-sentence cards, the paper field must equal it; the tautological join test removed. Break-check: a changed Sudoku paper sentence turns the test red.

### F2 — Thumbnails still join the instruction themselves

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: scripts/build-thumbnails.mjs:530, :612
- **Detail**: `MONEY.instructionLines.join(" ")` and `ODD.instructionLines.join(" ")` remain a third copy of the join the phase moved into `sheet.ts`. The output is identical today.
- **Fix**: Read `MONEY.instructionText` and `ODD.instructionText`.
- **Decision**: FIXED — the script reads `MONEY.instructionText` and `ODD.instructionText` (equal to the old join). Not regenerated: `npm run thumbnails` already crashes at HEAD in the Sudoku thumbnail (`sudokuShapePath`, build-thumbnails.mjs:1083), unrelated to this change.

### F3 — Two layout specs do not count the rows they check the speaker against

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: tests/e2e/odd-one-out-on-screen-layout.spec.ts:68, tests/e2e/size-order-on-screen-layout.spec.ts:73
- **Detail**: The board is only reached through `[data-row]` selectors with no count, so if the markup changed and nothing matched, the speaker-vs-board check (and the existing ✓-vs-row check) would pass silently. Money, Clock, Shadows and NumberMaze assert their counts.
- **Fix**: Assert the number of rows found (at least one, or the level's count).
- **Decision**: FIXED — both specs assert the rows of the level (`ROWS`, from `rowCount`): Który nie pasuje 5/5/6, Od najmniejszego 4/4/5; 30 passed on every project.

### F4 — The 9-card loop does not play while the speaker reads

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: tests/e2e/play-speaker.spec.ts:186-205
- **Detail**: Only Kodowanie checks that playing does not stop the reading. Today's keys are pure functions of the card, so nothing is wrong, but a future key built from play state would stop the reading on every move unnoticed.
- **Fix**: Optional: one move after the tap in the loop, then `aria-pressed="true"`.
- **Decision**: SKIPPED — keys are pure functions of the card today; Kodowanie checks that playing keeps the reading.

### F5 — Kodowanie's layout spec keeps its own copy of the tool selector

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: tests/e2e/coding-on-screen-layout.spec.ts:151
- **Detail**: Phase 2 added the shared `TOOL_SELECTOR` in `speech-mock.ts`; the phase 1 spec still writes the same selector inline.
- **Fix**: Import `TOOL_SELECTOR`.
- **Decision**: FIXED — the spec imports `TOOL_SELECTOR`; 40 passed on every project.
