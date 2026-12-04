# Karta „Który nie pasuje” na ekranie (S-62) — Plan Brief

> Full plan: `context/changes/odd-one-out-on-screen/plan.md`
> Research: `context/changes/odd-one-out-on-screen/research.md`

## What & Why

Dziecko rozwiązuje kartę „Który nie pasuje” na ekranie: w każdym rzędzie stuka obrazek, który nie pasuje, sprawdza ✓ i dostaje pochwałę postaci (US-45, FR-055). To trzecia karta z widokiem gry po sudoku i „Kto ma więcej”.

## Starting Point

Powłoka widoku gry (`PlayShell`) jest wspólna od S-61. Odpowiedź karty to `OddRow.answer`; rysowanie obrazków ma `OddOneOutPicture`. Brakuje reguł gry, planszy z polami stuknięcia i integracji w `OddOneOutGenerator`.

## Desired End State

Przy pokazanej karcie jest „Rozwiąż na ekranie”; widok ma rzędy obrazków (pola ≥ 56 px), obwódkę wybranego, ✓, pochwałę. Bez tekstu poza okienkiem wyjścia i bez zapisu. Sudoku i pieniądze bez zmian.

## Key Decisions Made

| Decision    | Choice                                                  | Why                          | Source   |
| ----------- | ------------------------------------------------------- | ---------------------------- | -------- |
| Wybór       | Jeden obrazek na rząd; inny przenosi, ten sam zdejmuje  | Jak zakreślenie na papierze  | PRD      |
| Paleta      | Brak; `controls = null`                                 | Odpowiedzią jest sam obrazek | Research |
| Zły wynik   | Przerywany obrys złych rzędów (`WrongRowMark`)          | Wariant startowy, OQ 23      | PRD      |
| Sprawdzenie | Porównanie indeksów z `row.answer`                      | Odpowiedź jest w danych      | Research |
| Kolory      | Z karty (`card.colors`); nowa karta po zmianie na pasku | US-26                        | PRD      |
| Zakres      | Bez tagu `onScreen`, bez Strykera                       | S-66, S-59                   | Zadanie  |

## Scope

**In scope:** reguły, plansza, widok, integracja, e2e, zdanie w „Jak to działa”, słownik.
**Out of scope:** tag „Interaktywna”, inne karty, zapis gry, „Pokaż rozwiązanie”.

## Architecture / Approach

Czyste reguły w `src/lib/odd-one-out/play.ts`, widok na `PlayShell`, plansza jako jedno SVG z siatką pól.

## Phases at a Glance

| Phase           | What it delivers                          | Key risk                      |
| --------------- | ----------------------------------------- | ----------------------------- |
| 1. Reguły       | Stan gry, testy, słownik                  | —                             |
| 2. Widok        | Plansza, widok, integracja, e2e przepływu | Wygląd obwódki i złych rzędów |
| 3. Układ i opis | Bez przewijania, ≥ 56 px, „Jak to działa” | 6×6 w poziomie na `phone-360` |

**Prerequisites:** S-61 gotowe. **Estimated effort:** ~2 sesje, 3 fazy.

## Open Risks & Assumptions

- OQ 23 (zły wynik) nierozstrzygnięte; wariant do podmiany.
- Układ trudnego poziomu w poziomie na małym telefonie zmierzy e2e.

## Success Criteria (Summary)

- Dziecko rozwiąże kartę stuknięciami i dostanie pochwałę; pozostałe widoki bez regresji.
- CI zielone, PR-y do `main`.
