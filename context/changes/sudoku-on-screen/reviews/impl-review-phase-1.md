<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Sudoku na ekranie (S-56)

- **Plan**: context/changes/sudoku-on-screen/plan.md
- **Scope**: Phase 1 of 3
- **Reviewed phases**: 1
- **Date**: 2026-11-30
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warning, 4 observations

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | WARNING |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

Success criteria: `npm test` (2135 pass, 1 pre-existing skip), `npm run lint` (0 errors; 1 pre-existing warning in `context/archive/2026-11-29-gh498-odd-one-out-shadows/verify.mjs`), `npm run depcruise` (no violations), `npx astro check` (0 errors). Manual 1.5 pending (user).

Plan adherence notes: `tapTool` takes `card` (needed to protect given cells) — harmless signature drift; `PlayTool` type exported (harmless extra). Glossary names `WrongCellMark` and `PlayExitButton` come from the plan's Phase 2.

## Findings

### F1 — Klawiatura i stempel mogą być aktywne naraz

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/lib/sudoku/play.ts:85-89, :112-114
- **Detail**: Strzałki ustawiają `selected` przy aktywnym stemplu, więc `tool` i `selected` są ustawione jednocześnie. Stuknięcie w paletę czyści wtedy kursor (następna strzałka skacze do pola 0), a stempel na innym polu zostawia podświetlenie kursora na starym polu.
- **Fix**: Strzałka przy aktywnym stemplu wyłącza stempel (klawiatura przejmuje), więc `tool` i `selected` nigdy nie są ustawione naraz; test na ten przypadek.
- **Decision**: FIXED

### F2 — Stuknięcie w paletę przy kursorze na polu podanym przepada

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/lib/sudoku/play.ts:85-88
- **Detail**: Kursor klawiatury może stać na polu podanym; stuknięcie w symbol nic nie wpisuje i tylko czyści kursor — ani wpis, ani stempel.
- **Fix**: Gdy zaznaczone pole jest podane, stuknięcie w paletę działa jak przy braku zaznaczenia (włącza stempel); test.
- **Decision**: FIXED

### F3 — `checkPlay` nie pilnuje pełnej planszy

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/lib/sudoku/play.ts:145
- **Detail**: Wywołane wprost na niepełnej planszy oznaczy puste pola jako złe; tylko `pressKey` sprawdza `canCheck`.
- **Fix**: `checkPlay` zwraca stan bez zmian, gdy `!canCheck(state)`; test.
- **Decision**: FIXED

### F4 — `MOVES[key]` znajduje też klucze z prototypu

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/lib/sudoku/play.ts:92, :111
- **Detail**: `MOVES["constructor"]` to `Object`; dziś niemożliwe z prawdziwych `KeyboardEvent.key`, ale rzutowanie na `| undefined` to ukrywa.
- **Fix**: Zamienić na `switch` po klawiszu (bez rzutowania).
- **Decision**: FIXED

### F5 — Luki w testach strzałek i złego Enter

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: src/lib/sudoku/play.test.ts:203-217
- **Detail**: Lewa krawędź sprawdzona tylko w polu 0 (zawinięcie 4 → 3 przeszłoby); brak testu Enter na pełnej, złej planszy.
- **Fix**: Dodać ArrowLeft z pola `size` i Enter na pełnej złej planszy (ustawia `wrong`, nie rozwiązuje).
- **Decision**: FIXED
