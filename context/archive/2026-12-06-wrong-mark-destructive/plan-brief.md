# Karty na ekranie: błąd bordową ciągłą ramką — Plan Brief

> Full plan: `context/changes/wrong-mark-destructive/plan.md`

## What & Why

Po złym sprawdzeniu karty na ekranie błędne pole albo rząd ma dostać ciągłą ramkę w `--destructive` (bordowy motywu). Dziecko ma zobaczyć błąd wyraźnie, a dobra odpowiedź nadal się nie pokazuje. Wariant przerywany był startowy, do podmiany po teście z dzieckiem (GitHub 558).

## Starting Point

Dwa komponenty SVG rysują ramkę: `WrongCellMark` (sudoku, sekwencje; kolor `--foreground`) i `WrongRowMark` (Kto ma więcej, Który nie pasuje, Od najmniejszego; kolor `--primary`), oba z `strokeDasharray`. Token `--destructive` już istnieje w obu motywach.

## Desired End State

Każde złe pole i rząd na wszystkich kartach na ekranie ma ciągłą bordową ramkę. Puste pole sekwencji i zużyty symbol w palecie nadal są kreskowane. Glossary i PRD opisują to samo.

## Key Decisions Made

| Decision | Choice | Why | Source |
| --- | --- | --- | --- |
| Kolor ramki | `var(--destructive)` | Token istnieje, nie dodajemy koloru | Plan (z issue) |
| Styl linii | ciągła, bez `strokeDasharray` | Wymóg issue | Plan (z issue) |
| Zakres | tylko `WrongCellMark` i `WrongRowMark` | Wszystkie karty używają tych dwóch | Plan |
| Kreskowanie pustego pola i palety | bez zmian | To nie jest oznaczenie błędu | Plan (z issue) |
| Testy | po jednej asercji e2e dla pola i rzędu | Istniejące sprawdzają tylko obecność | Plan |
| Open Questions 23 | tylko wygląd ramki ustalony | Samo wskazywanie błędów rozstrzyga test z dzieckiem | Plan |

## Scope

**In scope:** dwa komponenty ramki, dwie asercje e2e, glossary i PRD.

**Out of scope:** grubość, animacje, układ, nowe tokeny, pokazywanie dobrej odpowiedzi.

## Architecture / Approach

Podmiana atrybutów SVG w dwóch plikach; geometria bez zmian. Potem asercje e2e i synchronizacja dokumentacji.

## Phases at a Glance

| Phase | What it delivers | Key risk |
| --- | --- | --- |
| 1. Ramka w kodzie i testy | Ciągła bordowa ramka pola i rzędu, e2e | Czytelność w ciemnym motywie |
| 2. Dokumentacja | Glossary i PRD zgodne z kodem | Pominięte powtórzenia w PRD |

**Prerequisites:** osobna gałąź z `main` (obecna `fix/odd-one-out-kolorowe-ikony` ma cudze zmiany).
**Estimated effort:** ~1 sesja, 2 fazy.

## Open Risks & Assumptions

- Kontrast `--destructive` na tle karty w ciemnym motywie sprawdzamy ręcznie.
- E2E lokalnie wymaga wolnego portu (`E2E_PORT`), inaczej testuje cudzy serwer.

## Success Criteria (Summary)

- Błąd po sprawdzeniu jest bordową, ciągłą ramką na wszystkich kartach na ekranie.
- Kreskowane puste pola i zużyte symbole bez zmian; lint, testy, build i e2e zielone.
