<!-- PLAN-REVIEW-REPORT -->

# Plan Review: Zegar w trybie Odczytaj na ekranie

- **Plan**: context/changes/clock-read-on-screen/plan.md
- **Mode**: Deep, bez subagenta. Autor planu sprawdzał go sam, więc to nie jest niezależny przegląd.
- **Date**: 2026-12-26
- **Verdict**: REVISE, po poprawkach SOUND
- **Findings**: 0 critical, 4 warnings, 2 observations

Uwagi rozstrzygnięto bez rozmowy, bo zlecenie kazało poprawić plan według trafnych uwag.

## Verdicts

| Dimension             | Verdict |
| --------------------- | ------- |
| End-State Alignment   | PASS    |
| Lean Execution        | WARNING |
| Architectural Fitness | PASS    |
| Blind Spots           | WARNING |
| Plan Completeness     | WARNING |

## Grounding

7/7 ścieżek istnieje, `typeDigit`, `canType`, `digitsDisabled`, `onPlay`, `useWideBoardAspect` i `instructionKey` znalezione, skrót zgodny z planem, kryteria sukcesu i Progress zgadzają się jeden do jednego. `DigitKeypad` ma jednego użytkownika (`MathCrosswordPlay`), a `digit-entry.ts` jednego importera reguł (`math-crossword/play.ts`) i ten sam widok. US-53 i FR-066 nie są zajęte w `context/` ani na lokalnych gałęziach `claude/*`.

## Findings

### F1 — Przycisk gry pojawia się w trybie domyślnym

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Blind Spots
- **Location**: Phase 2, wpięcie na stronie
- **Detail**: Odczytaj to tryb domyślny, więc „Rozwiąż na ekranie” zobaczy każdy na `/clock`. Na telefonie przycisk zajmuje cały rząd (`src/components/CardPage.tsx:187-210`). Regresja w planie pomijała `phone-layout`, `phone-settings-rows`, `clock` i `card-settings`, które otwierają tę stronę.
- **Fix**: Dodać te testy do regresji, przycisk do testu strony zegara i punkt ręczny.
- **Decision**: FIXED

### F2 — Arkusz tłumaczeń nie wie, że zdanie czyta głośnik

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Completeness
- **Location**: Phase 2, teksty
- **Detail**: `scripts/translation-review.mjs:32` ma listę poleceń z kartki czytanych na głos, a na niej tylko tryb Połącz.
- **Fix**: Dopisać polecenie trybu Odczytaj.
- **Decision**: FIXED

### F3 — Klawisz i mała tarcza są mniejsze niż 56 px z PRD

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Completeness
- **Location**: Phase 1, PRD
- **Detail**: „Karty na ekranie” podaje pole stuknięcia co najmniej 56 px. Na 360 px sześć elementów w rzędzie daje 53 px. Wyjątek dla klawiatury jest dziś tylko w teście krzyżówki.
- **Fix**: Zapisać wyjątek 52 px w PRD.
- **Decision**: FIXED

### F4 — Telefon w poziomie z paskami przeglądarki

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Blind Spots
- **Location**: Phase 2, układ
- **Detail**: Cztery rzędy klawiszy po 52 px, odstępy, ✓ 80 px i marginesy dają 330 px. Testy sprawdzały tylko 360 px wysokości.
- **Fix**: Zmniejszyć ✓ w tym widoku do 56 px na niskim ekranie i dodać test 740×310.
- **Decision**: FIXED. Krzyżówka ma dziś ten sam problem i zostaje poza zakresem.

### F5 — „Następna tarcza z zawinięciem” nie mówi, czy obejmuje bieżącą

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Completeness
- **Location**: Reguły gry
- **Detail**: Przy jednej tarczy z pustą godziną „gotowe” w minutach może wrócić do niej albo zdjąć zaznaczenie. Makieta wraca.
- **Fix**: Zapisać, że bieżąca tarcza jest sprawdzana na końcu.
- **Decision**: FIXED

### F6 — Dwa zakresy mutacji na ten sam plik

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Lean Execution
- **Location**: Phase 3
- **Detail**: `digit-entry.ts` jest już w zakresie `on-screen-math-crossword`.
- **Fix**: Nie dodawać go do `on-screen-clock`, uruchomić oba zakresy zawężone.
- **Decision**: FIXED
