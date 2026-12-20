<!-- IMPL-REVIEW-REPORT -->
# Implementation Review: Wykorzystany symbol w sudoku na ekranie jest nieaktywny

- **Plan**: brak (`plan.md` nie istnieje; zmiana zaimplementowana przed planem, opis w `change.md`)
- **Scope**: Full change (bez faz)
- **Reviewed phases**: none
- **Date**: 2026-12-01
- **Verdict**: APPROVED (po poprawce F1)
- **Findings**: 0 critical, 1 warning, 1 observation

## Verdicts

| Dimension | Verdict |
|-----------|---------|
| Plan Adherence | PASS (brak planu; zgodne z `change.md`) |
| Scope Discipline | PASS |
| Safety & Quality | PASS |
| Architecture | PASS |
| Pattern Consistency | PASS |
| Success Criteria | PASS (`play.test.ts` 16/16, eslint czysty, e2e `sudoku-on-screen` 6/6 na chromium) |

## Findings

### F1 — E2E `sudoku-on-screen` łamały się po zmianie

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM
- **Dimension**: Success Criteria
- **Location**: tests/e2e/sudoku-on-screen.spec.ts
- **Detail**: Testy klikały wykorzystane (teraz nieaktywne) symbole i zakładały, że pełna plansza może mieć błędne pole przez ten sam symbol. Po zmianie pełna plansza ma zawsze każdy symbol dokładnie tyle razy, ile wynosi rozmiar, więc błędna plansza to zamiana dwóch pól.
- **Fix**: dopasowano testy: stempel wyłącza się sam, błąd to zamiana dwóch pól, symbol wybierany spośród aktywnych.
- **Decision**: FIXED

### F2 — Martwe style „used && active"

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW
- **Dimension**: Pattern Consistency
- **Location**: src/components/SudokuPlay.tsx:340
- **Detail**: Wykorzystany symbol nie bywa już aktywny, więc `used && active` jest nieosiągalne, a `used && !active` dubluje `disabled:opacity-40`.
- **Fix**: usunąć obie linie; zostawione, bo to kosmetyka.
- **Decision**: SKIPPED
