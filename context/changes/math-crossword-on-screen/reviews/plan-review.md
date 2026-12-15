<!-- PLAN-REVIEW-REPORT -->

# Plan Review: Krzyżówka matematyczna na ekranie (S-70)

- **Plan**: context/changes/math-crossword-on-screen/plan.md
- **Mode**: Deep (weryfikacja bez sub-agenta: ryzykowne twierdzenia sprawdzone wprost w kodzie)
- **Date**: 2026-12-14
- **Verdict**: REVISE → SOUND po poprawkach
- **Findings**: 0 critical, 3 warnings, 3 observations

## Verdicts

| Dimension             | Verdict |
| --------------------- | ------- |
| End-State Alignment   | PASS    |
| Lean Execution        | WARNING |
| Architectural Fitness | PASS    |
| Blind Spots           | WARNING |
| Plan Completeness     | WARNING |

## Grounding

6/6 paths ✓ (`layout.ts`, `card.ts`, `PlayShell.tsx`, `PlayControls.tsx`, `SequencePlay.tsx`, `WrongCellMark.tsx`; `src/lib/play/` nowy), 5/5 symbols ✓ (`layoutMathCrosswordSheet`, `GAME_KEYS`, `PaletteButton`, `RoundButton`, `onScreen`), brief↔plan ✓, Progress↔fazy ✓.

## Findings

### F1 — Podwójne wywołanie stuknięcia (klawiatura i plansza)

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Blind Spots
- **Location**: Faza 2 §1 (DigitKeypad), Faza 3 §1 (Contract)
- **Detail**: Klawiatura ma działać „przez `pointerdown` z `preventDefault` … oraz `click`”, co czytane wprost wpisuje cyfrę dwa razy. Plansza w fazie 2 dostaje `onBlank` z `click`, a faza 3 dokłada rozpoznanie pola przez `elementFromPoint` przy `pointerup`; dwie drogi dają dwa `tapBlank`, a `tapBlank` przełącza zaznaczenie, więc pole zaznacza się i od razu odznacza.
- **Fix**: Jedna droga: klawisz działa tylko na `click`, `pointerdown` tylko `preventDefault` (fokus zostaje na widoku). Plansza: pole działa na `click`; gesty w fazie 3 ustawiają flagę „był ruch / dwa palce” (próg 8 px) przy `pointerdown`/`pointermove` i `click` po takim geście jest pomijany. Bez `elementFromPoint`.
  - Strength: jedna ścieżka dla myszy, palca i czytnika; faza 3 nie przepina fazy 2.
  - Tradeoff: zależy od tego, że przeglądarka wysyła `click` po `pointerup` bez ruchu (standard).
  - Confidence: HIGH — tak działają dziś wszystkie plansze gry (`onClick`).
  - Blind spot: iOS po dwóch palcach może nie wysłać `click` wcale — to pożądane.
- **Decision**: FIXED

### F2 — Przycięcie przybliżenia liczone od kontenera, a plansza ma pasy

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Blind Spots
- **Location**: Faza 1 §2 (`board-zoom.ts`), Faza 3 §1
- **Detail**: Plansze gry rysują SVG `absolute inset-0 size-full` z domyślnym `meet` (`SequencePlayBoard.tsx:86-90`), więc plansza krzyżówki stoi w kontenerze z pustymi pasami (na `phone-360` Poziom 7: plansza ok. 348 × 455 px w kontenerze ok. 348 × 560). `clampView(view, box)` z „plansza nie odsłania pustego miejsca poza sobą” liczy granice od kontenera, więc przy małej skali przesuwa planszę do krawędzi zamiast środka, a przy większej źle liczy granice w osi z pasem.
- **Fix**: Funkcje dostają kontener (`box`) i prostokąt planszy przy skali 1 (`board`, policzony z proporcji `crosswordSize` i `box`); w każdej osi: plansza po przybliżeniu nie większa niż kontener → na środku, większa → krawędzie planszy nie wchodzą do środka kontenera. Kontener z `overflow-hidden`, `transform` na warstwie z SVG.
  - Strength: poprawne granice w obu osiach, testowalne w `board-zoom.test.ts`.
  - Tradeoff: jeden parametr więcej w każdej funkcji.
  - Confidence: HIGH — pasy wynikają wprost z `meet`.
  - Blind spot: None significant.
- **Decision**: FIXED

### F3 — Lupa bez miejsca w układzie

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Completeness
- **Location**: Faza 3 §1
- **Detail**: Plan nie mówi, gdzie stoi przycisk z lupą. W poziomie kolumna kontrolek ma cztery rzędy klawiszy (4 × 56 px + odstępy) i ✓ 80 px, ok. 340 z 348 px; lupa w tej kolumnie przewinęłaby widok.
- **Fix**: Lupa jako okrągły przycisk nałożony w rogu kontenera planszy (absolute, prawy górny róg), tylko przy skali > 1; e2e układu sprawdza, że nie nachodzi na klawiaturę ani ✓.
- **Decision**: FIXED

### F4 — Kółko myszy poza US-52

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Lean Execution
- **Location**: Faza 1 §2, Faza 3 §1
- **Detail**: US-52 i makieta mówią o stuknięciu, palcu i dwóch palcach; na `chromium` i `tablet-768` kratka ma co najmniej 44 px, więc przybliżenie się nie włącza. Obsługa `wheel` to kod bez wymagania.
- **Fix**: Bez `wheel`; `zoomAround` zostaje dla dwóch palców.
- **Decision**: FIXED

### F5 — Nierozstrzygnięte wartości: `MAX_SCALE`, remis strzałek, strzałki przy przybliżeniu

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Completeness
- **Location**: Faza 1 §2 i §4
- **Detail**: `MAX_SCALE` bez wartości; strzałka góra/dół bez reguły remisu (dwa puste pola w tej samej odległości); strzałka przy przybliżonej planszy może zaznaczyć pole poza widokiem.
- **Fix**: `MAX_SCALE = 3` (kratka 20 px w poziomie daje 60 px), skala `zoomToCell` przycięta do `MAX_SCALE`; remis → pole po lewej (jak Sekwencje); strzałki są dla komputera, gdzie przybliżenie się nie włącza, więc widok nie podąża za kursorem (zapisane w Critical Implementation Details).
- **Decision**: FIXED

### F6 — PR po każdej fazie a jeden PR zadania

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Completeness
- **Location**: Implementation Notes faz 1–3
- **Detail**: Notatki mówią „PR po każdej fazie”, a zadanie kończy jeden PR do `main` przechodzący `ci`, `smoke`, `e2e`, przed którym `main` jest scalony do gałęzi.
- **Fix**: Po każdej fazie `/10x-impl-review` i commit; jeden PR po fazie 3 i scaleniu `main`.
- **Decision**: FIXED
