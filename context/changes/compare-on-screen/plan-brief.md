# Karta „Kto ma więcej” na ekranie (S-61) — Plan Brief

> Full plan: `context/changes/compare-on-screen/plan.md`
> Research: `context/changes/compare-on-screen/research.md`

## What & Why

Dziecko, które nie czyta, rozwiązuje kartę „Kto ma więcej” na ekranie: stuka `<`, `>` albo `=` w każdym rzędzie, sprawdza ✓ i dostaje pochwałę postaci (US-44, FR-054). To druga karta z widokiem gry po sudoku i pierwsza z wieloma niezależnymi odpowiedziami.

## Starting Point

Sudoku na ekranie (S-56) działa; jego powłoka siedzi w `SudokuPlay.tsx` razem ze szczegółami sudoku. Karta pieniędzy ma odpowiedź w `MoneyRow.answer`, a `Pile` jest prywatny w `MoneyGenerator.tsx`.

## Desired End State

Przy pokazanej karcie jest „Rozwiąż na ekranie”; widok gry ma kupki, trzy znaki ≥ 56 px i ✓, bez tekstu i zapisu. Sudoku bez zmian; S-62…S-65 używają wydzielonej powłoki.

## Key Decisions Made

| Decision           | Choice                                           | Why                               | Source   |
| ------------------ | ------------------------------------------------ | --------------------------------- | -------- |
| Powłoka            | Wspólny `PlayShell`, reguły osobno per karta     | Powtarza się UI, nie reguły       | Plan     |
| Czyszczenie        | Ponowne stuknięcie tym samym znakiem, bez gumki  | Znaków nie ubywa, mniej elementów | Plan     |
| Zły wynik          | Przerywany obrys złych rzędów (wariant startowy) | Zgodnie z PRD, podmiana w S-57    | PRD      |
| Sprawdzenie        | Porównanie z `row.answer`, bez solvera           | Odpowiedź jest w danych           | Research |
| Tag „Interaktywna” | Nie ruszamy                                      | Osobny slice S-66                 | Zadanie  |

## Scope

**In scope:** powłoka, reguły i plansza „Kto ma więcej”, integracja, zdanie w „Jak to działa”, słownik, testy.
**Out of scope:** tag/chip i `onScreen` (S-66), Stryker (S-59), inne karty, zapis gry.

## Architecture / Approach

`PlayShell` (historia, okienko wyjścia, pochwała, przyciski) plus plansza i panel dostarczane przez kartę. `src/lib/money/play.ts` to czyste reguły jak `sudoku/play.ts`.

## Phases at a Glance

| Phase           | What it delivers                              | Key risk                              |
| --------------- | --------------------------------------------- | ------------------------------------- |
| 1. Powłoka      | Wydzielone elementy wspólne, sudoku bez zmian | Regresja sudoku                       |
| 2. Karta        | Reguły, plansza, integracja, e2e              | Wspólny `Pile` nie może zmienić druku |
| 3. Układ i opis | Bez przewijania, zdanie w „Jak to działa”     | 5 rzędów w poziomie na telefonie      |

**Prerequisites:** S-56 gotowe. **Estimated effort:** ~3 sesje, 3 fazy.

## Open Risks & Assumptions

- OQ 23 (zły wynik) nierozstrzygnięte; wariant startowy do podmiany.
- Układ 5 rzędów w poziomie z polem ≥ 56 px zmierzy e2e.

## Success Criteria (Summary)

- Dziecko rozwiąże kartę stuknięciami i dostanie pochwałę; sudoku działa jak wcześniej.
- CI zielone, PR do `main`.
