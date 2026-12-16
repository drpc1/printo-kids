# Stryker dla gry na ekranie, część druga (S-71) Implementation Plan

## Overview

Testy mutacyjne (Stryker) logiki gry na ekranie trzech gotowych kart: Zegar w trybie Połącz (S-67), Labirynt liczbowy (S-69) i Krzyżówka matematyczna (S-70). Każdy zakres dostaje config w `stryker/`, skrypt `npm run mutate:<zakres>` i sekcję w `reviews/stryker-results.md`. Ocalałe mutanty przeglądamy pojedynczo i dopisujemy asercję tylko przy błędzie widocznym dla dziecka albo rodzica (AGENTS.md, „Mutation testing"). Kod produktu się nie zmienia, tylko testy, configi i dokumentacja.

## Current State Analysis

- Reguły kreski (tarcza–zegar cyfrowy, „Cienie") są we wspólnym `src/lib/connect-play/play.ts` (`createConnectPlay`); `src/lib/clock/play.ts` i `src/lib/shadows/play.ts` to cienkie nakładki. Plik nie ma własnego testu, kryją go `src/lib/clock/play.test.ts` i `src/lib/shadows/play.test.ts`. Istniejący zakres `on-screen-shadows` (S-59) mutuje tylko nakładkę `shadows/play.ts`, więc logika kreski w nowym miejscu nie była mutowana.
- `src/lib/connect-play/line-hit.ts` (geometria trafienia w kropkę) ma własny test `line-hit.test.ts`.
- `src/lib/number-maze/play.ts` (242 linie) ma `play.test.ts` (414 linii). Istniejący zakres `number-maze` mutuje tylko `card.ts` i `generate.ts`.
- `src/lib/math-crossword/play.ts` (207 linii) ma `play.test.ts`; wspólne `src/lib/play/digit-entry.ts` i `board-zoom.ts` mają własne testy. Istniejący zakres `math-crossword` mutuje tylko `card.ts`.
- Wszystkie te pliki testów są już w skrypcie `test` w `package.json`.
- Wzór: S-59 (`context/archive/2026-12-07-stryker-m8-on-screen`): config z `commandRunner` `node scripts/with-env.mjs MUTATION_RUN=1 -- node --experimental-strip-types --test <testy>`, `coverageAnalysis: "off"`, `concurrency: 4`.
- Kodowanie na ekranie (S-68) nie istnieje (status proposed, czeka na makietę), więc zakres `on-screen-coding` z roadmapy nie ma czego mutować.

## Desired End State

- `stryker/on-screen-clock.config.json`, `stryker/on-screen-number-maze.config.json`, `stryker/on-screen-math-crossword.config.json` i skrypty `mutate:on-screen-clock`, `mutate:on-screen-number-maze`, `mutate:on-screen-math-crossword` w `package.json`.
- Każdy zakres uruchomiony co najmniej raz; ocalałe mutanty z realnym ryzykiem zabite nowymi testami, reszta opisana jednym zdaniem.
- `context/changes/stryker-m8-on-screen-2/reviews/stryker-results.md` z tabelami przebiegów, listą dopisanych testów i ocalałymi mutantami, w układzie jak w S-59.
- Wiersze w `context/foundation/test-plan.md` §5a oraz wzmianka o pliku wyników w AGENTS.md („Mutation testing").
- Bramki zielone: `npm test`, `npm run lint`, `npx astro check`, `npm run depcruise`, `npm run build`.

### Key Discoveries:

- Niewiadoma roadmapy (osobny zakres dla wspólnej logiki kreski i klawiatury cyfr, czy w zakresie karty) rozstrzygnięta według miejsca kodu: kreska wchodzi do `on-screen-clock`, klawiatura cyfr i przybliżenie do `on-screen-math-crossword`.
- Zakres `on-screen-clock` musi uruchamiać także `shadows/play.test.ts`: mutant we wspólnej kresce może być zabity przez test Cieni, a nie Zegara (`connect-play/play.ts` nie ma testu).
- `number-maze` mutowany w S-50 kosztował ok. 99 min, ale to generator; logika gry to jeden plik z jednym plikiem testów (rząd minut jak w S-59).

## What We're NOT Doing

- Nie mutujemy Kodowania na ekranie (S-68 nie istnieje); zakres `on-screen-coding` i zamknięcie S-71 w roadmapie czekają na osobną zmianę po S-68 (decyzja użytkownika: S-71 zostaje otwarty).
- Nie zmieniamy `context/foundation/roadmap.md` poza automatycznym `planning` ze skilla; stanu `done` dla S-71 nie ustawiamy przy archiwizacji, dopóki nie powstanie zakres Kodowania.
- Nie zmieniamy kodu produktu (`play.ts` itd.); gdy mutant ujawni błąd w produkcie, zgłaszamy go użytkownikowi.
- Nie mutujemy komponentów React (`ClockPlayBoard`, `NumberMazePlayBoard`, ...), generatorów ani układów, i nie gonimy 100%.
- Nie usuwamy ani nie zmieniamy istniejących configów `on-screen-shadows`, `number-maze`, `math-crossword`.

## Implementation Approach

Faza na zakres: config i skrypt, pierwszy przebieg (w tle, przez subagenta, komputer nie śpi), przegląd ocalałych pojedynczo, dopisanie testów z luk widocznych dla użytkownika, drugi przebieg, wpis do wyników, commit. Komendy dłuższe niż ~2 min idą w tle. `npm ci` i `npx astro sync` w worktree już wykonane.

## Faza 1: Zakres `on-screen-clock`

### Overview

Kreska tarcza–zegar cyfrowy i jej zdejmowanie, gumka, klawisze, sprawdzenie ✓ i `playInProgress` we wspólnym `connect-play/play.ts`, plus nakładka Zegara i trafienie w kropkę.

### Changes Required:

#### 1. Config i skrypt

**File**: `stryker/on-screen-clock.config.json`, `package.json`

**Intent**: Nowy zakres według wzoru `stryker/on-screen-shadows.config.json`; skrypt `mutate:on-screen-clock` obok pozostałych.

**Contract**: `mutate`: `src/lib/connect-play/play.ts`, `src/lib/connect-play/line-hit.ts`, `src/lib/clock/play.ts`; komenda testów: `src/lib/clock/play.test.ts`, `src/lib/shadows/play.test.ts`, `src/lib/connect-play/line-hit.test.ts`.

#### 2. Testy z luk

**File**: `src/lib/clock/play.test.ts`, `src/lib/shadows/play.test.ts` lub `src/lib/connect-play/line-hit.test.ts`

**Intent**: Dla każdego ocalałego mutanta decyzja: asercja (błąd widoczny dla dziecka lub rodzica) albo uzasadnienie równoważności. Test dopisujemy tam, gdzie leży pokrewny scenariusz.

**Contract**: Brak nowych plików testów; nowy plik wymagałby wpisu w skrypcie `test`.

#### 3. Wyniki

**File**: `context/changes/stryker-m8-on-screen-2/reviews/stryker-results.md`

**Intent**: Sekcja „Zegar, Połącz" z komendą powtórzenia, tabelą przebiegów, listą dopisanych testów i ocalałymi z uzasadnieniem.

**Contract**: Układ jak `context/archive/2026-12-07-stryker-m8-on-screen/reviews/stryker-results.md`.

### Success Criteria:

#### Automated Verification:

- Zakres przechodzi pierwszy przebieg i daje wynik: `npm run mutate:on-screen-clock`
- Testy zakresu przechodzą: `node --experimental-strip-types --test src/lib/clock/play.test.ts src/lib/shadows/play.test.ts src/lib/connect-play/line-hit.test.ts`
- Cały zestaw przechodzi: `npm test`
- Lint przechodzi: `npm run lint`

#### Manual Verification:

- Każdy ocalały mutant w wynikach ma decyzję (asercja albo jedno zdanie uzasadnienia)
- Dopisane testy zepsute break-checkiem (zepsuty kod produkcyjny) czerwienią się

**Implementation Note**: Po fazie i zielonych bramkach: staging po jawnych ścieżkach, zatwierdzenie komunikatu commita przez użytkownika, SHA w Progress.

---

## Faza 2: Zakres `on-screen-number-maze`

### Overview

Przedłużanie i ucinanie drogi dziecka, stuknięcie z zapasem, prowadzenie palcem (`cellsAlong`), klawisze, porównanie z drogą karty i `wrongFrom`.

### Changes Required:

#### 1. Config i skrypt

**File**: `stryker/on-screen-number-maze.config.json`, `package.json`

**Intent**: Zakres na `src/lib/number-maze/play.ts`; skrypt `mutate:on-screen-number-maze`.

**Contract**: testy: `src/lib/number-maze/play.test.ts`; w razie czasu zawężenie `--mutate "plik:od-do"`.

#### 2. Testy z luk i wyniki

**File**: `src/lib/number-maze/play.test.ts`, `context/changes/stryker-m8-on-screen-2/reviews/stryker-results.md`

**Intent**: Jak w fazie 1; sekcja „Labirynt liczbowy".

**Contract**: bez nowych plików testów.

### Success Criteria:

#### Automated Verification:

- Przebieg Strykera kończy się wynikiem: `npm run mutate:on-screen-number-maze`
- Testy gry przechodzą: `node --experimental-strip-types --test src/lib/number-maze/play.test.ts`
- Cały zestaw przechodzi: `npm test`
- Lint przechodzi: `npm run lint`

#### Manual Verification:

- Każdy ocalały mutant ma decyzję w wynikach
- Dopisane testy przechodzą break-check

**Implementation Note**: Rytuał końca fazy jak w fazie 1.

---

## Faza 3: Zakres `on-screen-math-crossword`

### Overview

Wybór pola, wpisywanie i cofanie cyfr, klawisze, warunek ✓ i sprawdzenie w `math-crossword/play.ts` oraz wspólna klawiatura cyfr i przybliżenie planszy.

### Changes Required:

#### 1. Config i skrypt

**File**: `stryker/on-screen-math-crossword.config.json`, `package.json`

**Intent**: Zakres na `src/lib/math-crossword/play.ts`, `src/lib/play/digit-entry.ts`, `src/lib/play/board-zoom.ts`; skrypt `mutate:on-screen-math-crossword`.

**Contract**: testy: `src/lib/math-crossword/play.test.ts`, `src/lib/play/digit-entry.test.ts`, `src/lib/play/board-zoom.test.ts`.

#### 2. Testy z luk i wyniki

**File**: odpowiedni plik testu z listy powyżej, `context/changes/stryker-m8-on-screen-2/reviews/stryker-results.md`

**Intent**: Jak w fazie 1; sekcja „Krzyżówka matematyczna". Przy `board-zoom.ts` tylko mutanty z błędem widocznym na planszy (granice powiększenia, przesunięcie), reszta jako równoważne.

**Contract**: bez nowych plików testów.

### Success Criteria:

#### Automated Verification:

- Przebieg Strykera kończy się wynikiem: `npm run mutate:on-screen-math-crossword`
- Testy zakresu przechodzą: `node --experimental-strip-types --test src/lib/math-crossword/play.test.ts src/lib/play/digit-entry.test.ts src/lib/play/board-zoom.test.ts`
- Cały zestaw przechodzi: `npm test`
- Lint przechodzi: `npm run lint`

#### Manual Verification:

- Każdy ocalały mutant ma decyzję w wynikach
- Dopisane testy przechodzą break-check

**Implementation Note**: Rytuał końca fazy jak w fazie 1.

---

## Faza 4: Zamknięcie

### Overview

Dokumentacja zakresów i pełne bramki.

### Changes Required:

#### 1. test-plan i AGENTS.md

**File**: `context/foundation/test-plan.md` (§5a), `AGENTS.md` (sekcja „Mutation testing")

**Intent**: Wiersze trzech zakresów w tabeli §5a (mutanty, wynik przed i po, ocalałe) z krótką notą „gra na ekranie, część druga"; w AGENTS.md ścieżka do nowego `stryker-results.md`. Notę, że Kodowanie na ekranie (`on-screen-coding`) wejdzie po S-68, zapisujemy w wynikach i w §5a.

**Contract**: bez zmiany reguł; tylko wiersze i odnośnik.

### Success Criteria:

#### Automated Verification:

- Lint, typy i zależności: `npm run lint`, `npx astro check`, `npm run depcruise`
- Testy i build: `npm test`, `npm run build`

#### Manual Verification:

- Wyniki w `stryker-results.md` zgadzają się z wierszami w §5a
- Użytkownik zdecydował o pushu i PR-ze (bez zgody nie pushujemy)

**Implementation Note**: Przed PR: `/10x-impl-review`. Po merge czekamy na potwierdzenie użytkownika przed `/10x-archive`; archiwizacja nie oznacza S-71 jako `done`.

---

## Testing Strategy

### Unit Tests:

- Nowe asercje tylko dla mutantów z błędem widocznym dla użytkownika (zły rząd, zła kreska, droga, wpisana liczba, ✓ aktywne/nieaktywne).
- Każdy nowy test przechodzi break-check.

### Integration Tests:

- Brak; e2e kart już istnieją i nie są zmieniane.

### Manual Testing Steps:

1. Przejrzeć listę ocalałych w raporcie HTML Strykera dla każdego zakresu.
2. Dla każdej nowej asercji zepsuć kod produkcyjny i zobaczyć czerwony test.

## Performance Considerations

Przebiegi trwają minuty do kilkudziesięciu minut, limity czasu Strykera są ścienne: komputer nie może zasnąć (`request_keep_awake`), zakresy uruchamiamy po jednym. Gdy zakres jest za długi, zawężamy `--mutate "plik:od-do"`.

## Migration Notes

Brak.

## References

- Wzór: `context/archive/2026-12-07-stryker-m8-on-screen/reviews/stryker-results.md`, `stryker/on-screen-shadows.config.json`
- Roadmapa: `context/foundation/roadmap.md` (S-71)
- `context/foundation/test-plan.md` §5a

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Zakres `on-screen-clock`

#### Automated

- [x] 1.1 Zakres przechodzi pierwszy przebieg i daje wynik: `npm run mutate:on-screen-clock` — 457f5d8a
- [x] 1.2 Testy zakresu przechodzą — 457f5d8a
- [x] 1.3 Cały zestaw przechodzi: `npm test` — 457f5d8a
- [x] 1.4 Lint przechodzi: `npm run lint` — 457f5d8a

#### Manual

- [x] 1.5 Każdy ocalały mutant w wynikach ma decyzję (asercja albo jedno zdanie uzasadnienia) — 457f5d8a
- [x] 1.6 Dopisane testy zepsute break-checkiem czerwienią się — 457f5d8a

### Phase 2: Zakres `on-screen-number-maze`

#### Automated

- [x] 2.1 Przebieg Strykera kończy się wynikiem: `npm run mutate:on-screen-number-maze` — 475a6e99
- [x] 2.2 Testy gry przechodzą — 475a6e99
- [x] 2.3 Cały zestaw przechodzi: `npm test` — 475a6e99
- [x] 2.4 Lint przechodzi: `npm run lint` — 475a6e99

#### Manual

- [x] 2.5 Każdy ocalały mutant ma decyzję w wynikach — 475a6e99
- [x] 2.6 Dopisane testy przechodzą break-check — 475a6e99

### Phase 3: Zakres `on-screen-math-crossword`

#### Automated

- [x] 3.1 Przebieg Strykera kończy się wynikiem: `npm run mutate:on-screen-math-crossword` — cf65e05e
- [x] 3.2 Testy zakresu przechodzą — cf65e05e
- [x] 3.3 Cały zestaw przechodzi: `npm test` — cf65e05e
- [x] 3.4 Lint przechodzi: `npm run lint` — cf65e05e

#### Manual

- [x] 3.5 Każdy ocalały mutant ma decyzję w wynikach — cf65e05e
- [x] 3.6 Dopisane testy przechodzą break-check — cf65e05e

### Phase 4: Zamknięcie

#### Automated

- [x] 4.1 Lint, typy i zależności: `npm run lint`, `npx astro check`, `npm run depcruise` — 27d07893
- [x] 4.2 Testy i build: `npm test`, `npm run build` — 27d07893

#### Manual

- [x] 4.3 Wyniki w `stryker-results.md` zgadzają się z wierszami w §5a
- [x] 4.4 Użytkownik zdecydował o pushu i PR-ze
