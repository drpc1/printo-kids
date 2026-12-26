<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Zegar w trybie Odczytaj na ekranie

- **Plan**: context/changes/clock-read-on-screen/plan.md
- **Scope**: Phase 1 of 3
- **Reviewed phases**: 1
- **Date**: 2026-12-26
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warning, 2 observations

Przegląd zrobiła ta sama sesja, która pisała kod, bez osobnych agentów, więc to nie jest niezależna ocena.

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | WARNING |
| Success Criteria    | PASS    |

## Sprawdzone kryteria

- `npm test`: 3008 testów, 0 błędów, 1 pominięty.
- `npm run lint`: 0 błędów, 1 ostrzeżenie w `context/archive/` sprzed tej zmiany. `npx astro check`, `npm run depcruise` i `npm run build`: bez błędów.
- `npx playwright test math-crossword-on-screen` na `chromium`, `phone-360`, `pixel-7` i `tablet-768`: 25 zielonych, 39 pominiętych, bez zmian w testach.
- Celowe psucie kodu: 6 zmian w regułach (zero w minutach, zakres godziny, powrót do tej samej tarczy, porównanie minut, ta sama wartość, ta sama cyfra) i każda daje czerwony test.

## Reguły a US-53

| Punkt US-53                                         | Gdzie w kodzie                         | Stan                    |
| --------------------------------------------------- | -------------------------------------- | ----------------------- |
| Mała tarcza pokazuje tarczę                         | `tapDial`                              | zgodne                  |
| Zaznaczenie od otwarcia, „gotowe” prowadzi dalej    | `startPlay`, `finishEntry`, `openPart` | zgodne                  |
| Dwie cyfry, zakres, zero w minutach                 | `limitsOf`, `acceptsDigit`, `ended`    | zgodne                  |
| Zastąpienie liczby, cofnięcie                       | `select`, `typeDigit`, `eraseDigit`    | zgodne                  |
| ✓ i porównanie z odpowiedzią                        | `canCheck`, `checkPlay`                | zgodne                  |
| Zła tarcza bez wskazania pola                       | `wrong` (numery tarcz), `checkPlay`    | zgodne, ramka w fazie 2 |
| Klawiatura komputera                                | `pressKey`                             | zgodne                  |
| Układ, rozmiary, ukrycie w Dorysuj, „Jak to działa” | widok                                  | faza 2                  |

## Findings

### F1 — Rozkładanie napisu operatorem `...` w teście

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: src/lib/clock/read-play.test.ts:46
- **Detail**: `[...pressed]` na napisie to błąd ESLint `no-misused-spread`.
- **Fix**: `Array.from(pressed)`.
- **Decision**: FIXED

### F2 — `canType` bez limitów pola

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/lib/play/digit-entry.ts
- **Detail**: Plan dawał `canType` opcjonalne limity. Nikt by ich nie użył: zegar pyta o każdą cyfrę przez `acceptsDigit`, a krzyżówka ma limity domyślne.
- **Fix**: Zostawić bez argumentu.
- **Decision**: ACCEPTED

### F3 — PRD opisuje grę, której jeszcze nie ma w aplikacji

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: context/foundation/prd.md, US-53
- **Detail**: Przycisk w trybie Odczytaj, plansza i zdanie „Jak to działa” powstaną w fazie 2. Do tego czasu PRD i glosariusz (`ClockDialStrip`) wyprzedzają kod, tak jak zakłada plan.
- **Fix**: Brak, domknie to faza 2.
- **Decision**: ACCEPTED
