<!-- PLAN-REVIEW-REPORT -->

# Plan Review: Sudoku na ekranie (S-56)

- **Plan**: context/changes/sudoku-on-screen/plan.md
- **Mode**: Deep (weryfikacja lokalna: `src/components/ui/dialog.tsx`, `tests/e2e/phone-layout.spec.ts:189-300`, ścieżki i symbole planu)
- **Date**: 2026-11-30
- **Verdict**: SOUND
- **Findings**: 0 critical, 2 warnings, 2 observations

## Verdicts

| Dimension             | Verdict |
| --------------------- | ------- |
| End-State Alignment   | PASS    |
| Lean Execution        | PASS    |
| Architectural Fitness | PASS    |
| Blind Spots           | WARNING |
| Plan Completeness     | WARNING |

## Grounding

Grounding: 7/7 paths ✓, 5/5 symbols ✓ (SUDOKU_SHAPE_NAMES, sudokuShapeInk, sudokuBlock, DialogPrimitive, ACTION_BUTTON_CLASS), brief↔plan ✓

## Findings

### F1 — Gra może zniknąć bez cofnięcia wpisu historii

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Blind Spots
- **Location**: Critical Implementation Details; Faza 2 §2
- **Detail**: Gra renderowana warunkiem `playing && view.verified !== null` znikała bez `history.back()`, gdy karta strony przestała być pokazana z innego powodu niż nieudana nowa plansza (np. zmiana profilu z drugiej karty przeglądarki), zostawiając martwy wpis historii.
- **Fix**: Każde zamknięcie nie z `popstate` idzie przez `history.back()`; `SudokuGenerator` nie odmontowuje gry po cichu. E2E: po wyjściu przytrzymaniem kolejny Wstecz opuszcza `/sudoku`.
- **Decision**: FIXED

### F2 — Enter na przycisku i Enter = sprawdź gryzą się

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Blind Spots
- **Location**: Faza 2 §3
- **Detail**: Pola i paleta to przyciski; Enter na przycisku z fokusem robi „klik” i jednocześnie sprawdzenie; strzałka wyjścia też reaguje na Enter.
- **Fix**: Obsługa klawiatury widoku jest jedyną drogą dla strzałek, cyfr, Backspace/Delete i Enter (`preventDefault`); strzałka wyjścia zatrzymuje swoje klawisze (`stopPropagation`).
- **Decision**: FIXED

### F3 — Skrócone tytuły w Progress

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Completeness
- **Location**: ## Progress 2.6, 2.7, 2.8, 3.1–3.4
- **Detail**: Wiersze Progress były skrótami kryteriów faz.
- **Fix**: Wiersze przepisane dosłownie z kryteriów.
- **Decision**: FIXED

### F4 — Nazwa planszy gry nie może być „Sudoku”

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Blind Spots
- **Location**: Faza 2 §3
- **Detail**: Istniejące testy szukają `getByRole("img", { name: "Sudoku" })` (karta A4); plansza gry o tej samej nazwie dałaby dwa trafienia.
- **Fix**: Plansza gry to `role="group"` o nazwie „Plansza”.
- **Decision**: FIXED
