<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Sekwencje na ekranie (S-64)

- **Plan**: context/changes/sequences-on-screen/plan.md
- **Scope**: Phase 3 of 3
- **Reviewed phases**: 3
- **Date**: 2026-12-04
- **Verdict**: APPROVED
- **Findings**: 0 critical, 0 warnings, 2 observations

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

Planned changes:

- `tests/e2e/sequences-on-screen-layout.spec.ts`: MATCH. It follows `money-on-screen-layout.spec.ts` and runs on Poziom 4 with the number strip shown. It checks no scroll, the parts inside the window and apart, the palette, strip and ✓ at 56 px or more, and an empty field's tap area at least the size of a field. It runs on all Chromium projects, plus phone-360 turned sideways.
- `src/lib/cards.ts`: MATCH. One sentence about the screen in the `sekwencje` description, worded like the money and odd-one-out cards. The "Karty na ekranie" row stays with S-66.
- Roadmap: no change. S-64 stays `in-progress`, and `/10x-archive` sets `done`.

Gates: layout e2e 75 of 75 (15 repeats on 4 projects), Chromium e2e 1105 passed, `npm test` 2235 pass, lint 0 errors (1 earlier warning), depcruise clean, `astro check` 0 errors, build complete.

## Findings

### F1 — ✓ moves into the number strip on a wide screen

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/components/SequencePlay.tsx (`checkButton`, number strip)
- **Detail**: On phone-360 turned sideways, a card with 6–7 shapes needs three palette rows, two strip rows and ✓, which is 382 px in a 360 px window. About 1 in 4 random cards failed. Shrinking ✓ to 56 px still left 370 px. The fix: on cards with numbers, on a wide screen (`play-wide`), ✓ takes the free sixth place in the strip's second row, and the ✓ under the controls is hidden there. The strip buttons sit in a `display: contents` wrapper that keeps `data-number-strip`, `aria-hidden` and `invisible`. Portrait and cards without numbers are unchanged. `PlayShell` is unchanged. The plan expected this risk ("Układ w poziomie na `phone-360` może wymagać mniejszych przycisków w granicy 56 px").
- **Fix**: None. Adaptation recorded here.
- **Decision**: ACCEPTED

### F2 — Manual check 3.3 is pending

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: N/A
- **Detail**: "No scrolling on a real phone in portrait and landscape (Safari and Chrome iOS), and the sentence in „Jak to działa”" needs the user. Manual check 2.4 from phase 2 is pending too.
- **Fix**: Check by hand on staging after merge.
- **Decision**: PENDING (user)
