<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Karta „Kto ma więcej” na ekranie (S-61)

- **Plan**: context/changes/compare-on-screen/plan.md
- **Scope**: Phase 1 of 3
- **Reviewed phases**: 1
- **Date**: 2026-12-03
- **Verdict**: APPROVED
- **Findings**: 0 critical, 2 warnings, 3 observations

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | WARNING |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

## Findings

### F1 — leavingRef nigdy nie jest zerowany; powłoka zakłada świeży mount przy każdym otwarciu

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/components/PlayShell.tsx:73-113
- **Detail**: Wpis historii dodaje efekt `[]`, a `leavingRef` zostaje true po wyjściu. Działa, bo rodzic odmontowuje powłokę po `onClose`. Karta, która zostawi ją zamontowaną i odwróci `closed`, nie dostanie wpisu historii. Logika jest przeniesiona dosłownie z SudokuPlay.
- **Fix**: Udokumentować w JSDoc powłoki „świeży mount przy każdym otwarciu” (S-62…S-65 mają to samo założenie).
- **Decision**: PENDING

### F2 — popstate traktuje każdy popstate jako Wstecz

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Safety & Quality
- **Location**: src/components/PlayShell.tsx:91-99
- **Detail**: Zachowanie identyczne jak w oryginalnym SudokuPlay (przeniesione bez zmian). Nawigacja „do przodu” albo popstate innego nasłuchiwacza zamknęłaby widok. Nie jest regresją tej fazy.
- **Fix**: Zostawić (poza zakresem refaktoru bez zmiany zachowania); ewentualnie osobne zgłoszenie.
- **Decision**: PENDING

### F3 — Klucz historii „sudokuPlay” w powłoce współdzielonej

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: src/components/PlayShell.tsx:16
- **Detail**: Nazwa jest specyficzna dla sudoku; działa poprawnie (token odróżnia wpisy).
- **Fix**: Zmienić na „playView” (żaden test ani kod go nie odczytuje poza powłoką).
- **Decision**: PENDING

### F4 — Przestarzały komentarz „szarzeje, ale dalej działa” w PaletteButton i słowniku

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/components/PlayControls.tsx (JSDoc `used`), context/domain/glossary.md wiersz „Wykorzystany symbol”
- **Detail**: PRD (2026-12-02) opisuje wykorzystany symbol jako puste kreskowane pole; kod i komentarz sprzed fazy 1. Nie powstało w tej fazie; stan kodu to osobna sprawa sudoku.
- **Fix**: Zostawić (nie dotyczy S-61); wiersz „Znak” w słowniku poprawić z „stos” na „kupka”.
- **Decision**: PENDING

### F5 — Powłoka bez regionu statusu dla czytników ekranu

- **Severity**: 💡 OBSERVATION
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Safety & Quality
- **Location**: src/components/PlayPraise.tsx
- **Detail**: Pochwała jest aria-hidden bez odpowiednika dla czytników; zasada „bez tekstu w widoku gry” jest decyzją produktu.
- **Fix**: Zostawić zgodnie z PRD (brak tekstu).
- **Decision**: PENDING
