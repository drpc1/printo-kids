<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Tylko słownik języka strony

- **Plan**: context/changes/one-dictionary-per-page/plan.md
- **Scope**: Phase 1 of 1
- **Reviewed phases**: 1
- **Date**: 2026-12-27
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warning, 2 observations

Przegląd zrobiła sesja, która pisała kod, bez osobnych agentów.

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

## Sprawdzone

- Skrypt z tekstami jest zwykłym skryptem w `<head>`, przed każdą wyspą. Astro zapisuje `<` jako `\u003c`, więc tekst słownika nie zamknie skryptu.
- Teksty pochodzą tylko ze słowników repo, bez danych użytkownika.
- Ochrona działa: po osłabieniu `dictionaries.browser.ts` test jednostkowy pada, a moduł z importem słownika zatrzymuje reguła `dictionaries-only-through-t`. Obie próby cofnięte.
- Brak klucza w `en` daje błąd TypeScript i czerwony test kompletności.

- Po wciągnięciu `main`: `npm test` 3329 przeszło, 0 nie; `npm run lint`, `npx astro check` i `npm run depcruise` czyste; miniatury bez zmian. Smoke i e2e działały na buildzie sprzed wciągnięcia; `main` nie zmienił kodu aplikacji, a tylko test, miniaturę i dokumenty.
- Pełne e2e na projektach CI: 1716 przeszło, 3 nie, 1517 pominiętych. Trzy nieudane powtórzone po 3 razy na trzech projektach: 63 przeszły.

## Findings

### F1 — Bramki są czerwone przez brak `es` na `main`

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: src/lib/plain-instruction-cards.test.ts:22
- **Detail**: Dwa wyniki `npm test` i jeden błąd `astro check` pochodzą z `main` (scalenie PR 761 i 766). Ta sama przyczyna zmienia miniaturę `public/thumbnails/es/krzyzowka.svg`. Zmiana ich nie wywołuje.
- **Fix**: Scalić PR 769 do `main`, a potem `main` do tej gałęzi i powtórzyć `npm test`, `astro check` i `npm run thumbnails`.
- **Decision**: FIXED (PR 769 scalony, `main` wciągnięty w `3ba3ef39`)

### F2 — Plan pominął cztery skrypty `print-fit`

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: context/changes/{german,spanish,portuguese,french}-version/print-fit/measure.mts
- **Detail**: Skrypty importowały `MESSAGES` z `t.ts`, a plan wymieniał tylko testy i `translation-review.mjs`. `astro check` je wykrył.
- **Fix**: Import z `src/i18n/dictionaries.ts`.
- **Decision**: FIXED

### F3 — Trzy testy e2e nie przeszły w pełnym przebiegu, a powtórzone przeszły

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: tests/e2e/sudoku-colors.spec.ts:41, card-settings.spec.ts:224, phone-layout.spec.ts:70
- **Detail**: `sudoku-colors` wymaga czterech kolorów, a losowa plansza 4×4 z 12 danymi polami może pokazać tylko trzy symbole. To losowość testu, niezależna od tej zmiany. Dwa pozostałe nie znalazły elementu w 5 s, gdy komputer był obciążony w 100%.
- **Fix**: Poza tą zmianą: w `sudoku-colors` porównywać liczbę kolorów z liczbą symboli na planszy.
- **Decision**: SKIPPED (poza zakresem)
