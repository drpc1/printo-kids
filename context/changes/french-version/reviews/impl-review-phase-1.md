<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Wersja francuska (S-76, GitHub 704)

- **Plan**: context/changes/french-version/plan.md
- **Scope**: Phase 1 of 6
- **Reviewed phases**: 1
- **Date**: 2026-12-26
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warning (naprawione), 2 observations

Przegląd bez subagentów, zrobiony w sesji, która pisała fazę.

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

- Pomiar: 32 klucze `sheet.*` (z nowym na godziny 0–4), 7 `speech.*`, 16 nazw kart i 5 umiejętności. Wszystkie teksty i warianty się mieszczą. „Départ” w kółku Kodowania dopiero po fazie 2, z zapasem 0,2 mm na Poziomie 4.
- Skrypt woła funkcje z `src/`. Kopią są wartości, których kod nie eksportuje, limity z testów i reguła czcionki z fazy 2, której w kodzie jeszcze nie ma.
- Próba na złych tekstach: skrypt zgłosił za długie słowo startu, za szeroki podpis sudoku, za długą krzyżówkę, dyktando w jednej linii, cyfrę w zdaniu głośnika i za szeroką umiejętność. Kończy się wtedy kodem 1.
- Osiem istniejących plików testów układu z francuskimi tekstami podstawionymi w pamięci pod angielski: ze zwykłymi spacjami 266 testów, 0 błędów. Z twardymi 2 błędy (labirynt liczbowy, Poziom 5 i 6), bo łamanie dymka gubi twardą spację. To znany brak, który naprawia faza 2.
- Typografia 71 tekstów: przed `? ! : ;` wszędzie U+00A0, bez U+202F, prostych apostrofów i cudzysłowów.
- Podgląd w Chromium na Windows: polecenia mieszczą się także w prawdziwej czcionce. Próbnego wydruku nie było, należy do fazy 4.
- `npx astro check`: 0 błędów, 0 ostrzeżeń.
- W `src/`, `tests/` i `scripts/` nic się nie zmieniło. Pliki nie zawierają imion ani sekretów.

## Findings

### F1 — Zaokrąglenie dawało fałszywy błąd przy „Arrivée”

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: print-fit/measure.mts, `measureLabel`
- **Detail**: Napis równo ze ścianą labiryntu miał zapas −1e−14 mm zamiast 0, więc skrypt kończył się błędem. Istniejący test układu liczy to samo inaczej i jest zielony.
- **Fix**: Zaokrąglić zapas do 6 miejsc.
- **Decision**: FIXED

### F2 — Podgląd ważył 1 MB

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: print-fit/measure.mts, punkt „Nazwy kart”
- **Detail**: 16 osadzonych miniatur nic nie wnosiło, bo nazwy są już wybrane.
- **Fix**: Zostawić samą nazwę w ramce o szerokości kolumny. Podgląd ma teraz 93 kB.
- **Decision**: FIXED

### F3 — Mały zapas „Départ” zależy od czcionki

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: decisions.md, „Zależy od fazy 2”
- **Detail**: 0,2 mm na Poziomie 4 zmierzono w Segoe UI i Arial. Czcionki iPhone’a i Androida mogą być szersze.
- **Fix**: Wydruk z telefonu w fazie 4 obejmuje Kodowanie bez postaci. Do tego czasu ryzyko jest zapisane.
- **Decision**: ACCEPTED

## Po przeglądzie

Po wyborze użytkowniczki (2026-12-26) zmieniły się dwa polecenia, nonogram i Kodowanie Wykonaj, a w nonogramie doszedł trzeci wariant. Pomiar powtórzony: 72 teksty, wszystkie się mieszczą.
