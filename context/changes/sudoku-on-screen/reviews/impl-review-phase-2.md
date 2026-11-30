<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Sudoku na ekranie (S-56)

- **Plan**: context/changes/sudoku-on-screen/plan.md
- **Scope**: Phase 2 of 3
- **Reviewed phases**: 2
- **Date**: 2026-11-30
- **Verdict**: NEEDS ATTENTION
- **Findings**: 0 critical, 3 warnings, 4 observations

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | WARNING |
| Architecture        | PASS    |
| Pattern Consistency | WARNING |
| Success Criteria    | PASS    |

Success criteria: `npm test` (2142 pass, 1 pre-existing skip), `npm run lint` (0 errors, 1 pre-existing warning in context/archive), `npm run depcruise` (no violations), `npx astro check` (0 errors), `npm run build` (ok), e2e sudoku specs on chromium against the production build (19 passed), phone-layout sudoku tests on phone-360, pixel-7, tablet-768 (9 passed). Deliberate-break: print contract and `playInProgress` tests go red on broken code. Manual 2.7–2.8 pending (user).

Plan adherence notes: exit follows the user decision of 2026-11-30 (one tap + "Gra trwa. Wyjść?", Back the same) recorded in PRD US-43, plan and glossary. `colors` is narrowed to shapes inside `SudokuPlay` instead of the page (equivalent). The game stays mounted with `card = null` and leaves through `history.back()` (meets the plan-review F1 rule).

## Findings

### F1 — Strona pod widokiem gry nie jest zablokowana do przewijania

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/components/SudokuPlay.tsx:173-197
- **Detail**: Radix trzyma `RemoveScroll` w `DialogOverlay`; widok gry go nie renderuje, więc na iOS przeciągnięcie po planszy przewija ukrytą stronę (pasek adresu się chowa, plansza zmienia rozmiar), a na komputerze zostaje pasek przewijania (100vw w rozmiarze palety o ok. 15 px za duże).
- **Fix**: Dodać przezroczysty `DialogPrimitive.Overlay` (fixed inset-0) w portalu widoku gry.
- **Decision**: FIXED

### F2 — Przeładowanie w trakcie gry zostawia znacznik historii

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/components/SudokuPlay.tsx:93-108
- **Detail**: Wpis jest dokładany tylko, gdy `history.state` nie ma znacznika `sudokuPlay`. Po przeładowaniu znacznik zostaje, następne otwarcie nic nie dokłada, a wyjście `history.back()` przeładowuje stronę i gubi kartę. Sprzątanie efektu nie zdejmuje wpisu (dziś jedyną drogą wyjścia jest `popstate`).
- **Fix**: Znacznik z jednorazowym tokenem otwarcia (dokładany zawsze, gdy token w `history.state` nie jest tokenem tego otwarcia); komentarz, że `onClose` po `popstate` to jedyna droga zamknięcia.
- **Decision**: FIXED

### F3 — Enter zabrany przyciskom; „Nowa plansza” nie działa z Enter

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/components/SudokuPlay.tsx:160-170
- **Detail**: Obsługa klawiatury blokuje Enter także na przycisku palety, ✓ i „Nowa plansza”; na palecie Enter sprawdza planszę, na „Nowa plansza” nic nie robi.
- **Fix**: Enter obsługuje gra tylko, gdy fokus jest na samym widoku (nie na przycisku); na rozwiązanej planszy Enter daje nową planszę. Strzałki, cyfry i Backspace bez zmian.
- **Decision**: FIXED

### F4 — Fokus ginie po rozwiązaniu

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/components/SudokuPlay.tsx:225, 251
- **Detail**: Paleta staje się `disabled` po rozwiązaniu; jeśli miała fokus, spada on na `body` i gra przestaje dostawać klawisze.
- **Fix**: Po rozwiązaniu przenieść fokus na widok gry.
- **Decision**: FIXED

### F5 — Wariant złego sprawdzenia rozłożony na dwa pliki

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: src/components/SudokuPlayBoard.tsx:150-164
- **Detail**: Poruszenie kształtu na złym polu żyje w planszy, a ramka w `WrongCellMark`; S-57 musiałby zmienić oba pliki.
- **Fix**: `WrongCellMark.tsx` eksportuje też klasę ruchu złego kształtu; plansza tylko ją stosuje.
- **Decision**: FIXED

### F6 — Pola bez treści w nazwie dostępnej

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: src/components/SudokuPlayBoard.tsx:63-75
- **Detail**: `aria-label` pola to tylko wiersz i kolumna; czytnik nie mówi, co w nim jest, czy jest podane i czy jest zaznaczone.
- **Fix**: Dopisać do nazwy symbol albo „puste” i „podane”; `aria-current` na zaznaczonym polu.
- **Decision**: FIXED

### F7 — Opis na „Jak to działa” i luki w e2e

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: src/lib/cards.ts:144; tests/e2e/sudoku-on-screen.spec.ts
- **Detail**: Opis mówi „wstawia kształty”, a gra ma też cyfry. E2E nie sprawdza samej ramki (`[data-wrong-mark]`), Wstecz przy pustej planszy ani Enter na „Nowa plansza”.
- **Fix**: „kształty albo cyfry”; dopisać te trzy asercje.
- **Decision**: FIXED

Accepted without change: `cqmin` / container queries need iOS 16+ (PRD: current browser versions); repeated `print:hidden` on the leave dialog (same as ReprintDialog); Chromium history intervention on re-push during Back — manual check in phase 3 (row 3.3).
