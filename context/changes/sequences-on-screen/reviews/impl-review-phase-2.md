<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Sekwencje na ekranie (S-64)

- **Plan**: context/changes/sequences-on-screen/plan.md
- **Scope**: Phase 2 of 3
- **Reviewed phases**: 2
- **Date**: 2026-12-04
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warning, 3 observations

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | WARNING |
| Success Criteria    | PASS    |

Plan drift: every planned change is a MATCH, and nothing is MISSING. The only EXTRA is the keyboard e2e test, which mirrors the money and sudoku specs. The printed sheet is unchanged after `SequenceShapeGlyph` was extracted, confirmed by comparing the code (fill, stroke, linejoin, center, size).

## Findings

### F1 — Strip number style duplicated as literals

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: src/components/SequencePlay.tsx (number strip `<text>`)
- **Detail**: The strip numbers repeated the font weight and the baseline shift (700, 0.35) as literals, while the board takes them from `SEQUENCE_SHEET.numberFontWeight` and `NUMBER_BASELINE_SHIFT`.
- **Fix**: Export `NUMBER_BASELINE_SHIFT` from the board and use it together with `SEQUENCE_SHEET.numberFontWeight` in the strip.
- **Decision**: FIXED. After the fix, eslint, `astro check` and the sequences-on-screen e2e (7) are green.

### F2 — Digit keys pick a strip number by its position, not by its value

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/lib/sequence/play.ts (`pressKey`)
- **Detail**: On a number field, digit N puts in the Nth number of the strip. Numbers are 1–20, so a digit key cannot type a two-digit value. The plan decided this on 2026-12-04 ("1–9 = N-ta liczba paska"), and the phase 1 unit tests cover it.
- **Fix**: None. This matches the plan decision.
- **Decision**: SKIPPED. Matches the plan.

### F3 — `data-symbol` means an index on the palette and a value on the strip

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: src/components/SequencePlay.tsx
- **Detail**: The e2e test looks up strip buttons only inside `[data-number-strip]`, so there is no collision. This is a readability point only.
- **Fix**: None needed.
- **Decision**: SKIPPED

### F4 — `data-answer` in the DOM; the print test only proves the sheet renders

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/components/SequencePlayBoard.tsx; tests/e2e/sequences-on-screen.spec.ts
- **Detail**: `data-answer` follows the same accepted pattern as the money and odd-one-out boards. The print e2e test does not compare shapes byte for byte; the code review above confirms they are unchanged.
- **Fix**: None needed.
- **Decision**: SKIPPED
