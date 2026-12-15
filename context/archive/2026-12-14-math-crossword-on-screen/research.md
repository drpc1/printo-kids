---
date: 2026-12-14T22:56:09+01:00
researcher: Claude (Opus 5.5)
git_commit: 161736fa
branch: claude/laughing-torvalds-cc49a0
repository: printo-kids
topic: "Krzyżówka matematyczna na ekranie (S-70): gdzie wpiąć widok gry, klawiaturę cyfr i przybliżanie planszy"
tags: [research, on-screen, play-shell, math-crossword, digit-keypad, zoom]
status: complete
last_updated: 2026-12-14
last_updated_by: Claude (Opus 5.5)
---

# Research: Krzyżówka matematyczna na ekranie (S-70)

## Research Question

Co w kodzie jest już gotowe do gry na ekranie krzyżówki matematycznej (US-52 po makiecie z 2026-12-14), czego brakuje i gdzie wpiąć: logikę gry (`play.ts`), widok gry, wspólną klawiaturę cyfr (później dla Zegara w trybie Odczytaj), przybliżanie planszy na telefonie, znacznik `onScreen`, zdanie w „Jak to działa” i testy (`play.test.ts`, e2e).

## Summary

- Sześć kart z widokiem gry (sudoku, „Kto ma więcej”, „Który nie pasuje”, „Od najmniejszego”, Sekwencje, „Cienie”) ma ten sam wzór: czysty moduł reguł `src/lib/<karta>/play.ts` (stan niezmienny, `startPlay`, akcje `tap*`, `pressKey`, `canCheck`, `checkPlay`, `playInProgress`), plansza `<Karta>PlayBoard.tsx`, widok `<Karta>Play.tsx` na wspólnym `PlayShell`, a strona karty trzyma `playing` i przekazuje `onPlay` / `playDisabled` do `CardPage`. Krzyżówka wpina się tak samo; najbliższy wzór to Sekwencje (pole, potem element; numer z paska tylko do zaznaczonego pola).
- Klawiatury cyfr nie ma w kodzie. `PlayControls.tsx` ma tylko `PaletteButton` i `RoundButton` (`src/components/PlayControls.tsx:7`, `:52`); nowa `DigitKeypad` stanie obok (glosariusz nazywa ją już „planowane: `DigitKeypad` obok `PlayControls`”). Reguły wpisu (najwyżej trzy cyfry, zero wiodące, zastępowanie po zaznaczeniu) to czyste funkcje, które mogą żyć w module wspólnym, żeby Zegar ich nie kopiował.
- Przybliżania planszy nie ma w żadnym widoku gry (przeszukane `src/components/*Play*.tsx` i `PlayShell.tsx`: brak `scale`, `pinch`, `wheel`). Plansze są SVG z `viewBox` dopasowanym do kontenera `[container-type:size]` (`src/components/PlayShell.tsx:195-203`). Przybliżanie to nowy kod; widok ma `touch-manipulation` na całości (`PlayShell.tsx:179`), a strona pozwala przybliżać przeglądarką (`src/layouts/Layout.astro:22`, `width=device-width, initial-scale=1`, bez `maximum-scale`), więc plansza musi przejąć gesty (`touch-action: none` na planszy).
- Miejsca zakreskowane liczy dziś tylko `layoutMathCrosswordSheet` w milimetrach strony (`src/lib/math-crossword/layout.ts:60-73`); plansza gry potrzebuje ich w kratkach, więc warto wydzielić czystą funkcję z tej pętli i użyć jej w obu miejscach.
- `onScreen: true` w `src/lib/cards.ts` i zdanie z „Rozwiąż na ekranie” w `description` są sprawdzane testem (`src/lib/cards.test.ts:127-138`); „Jak to działa” wyświetla `card.description` (`src/pages/how-it-works.astro:86`), więc zdanie w „Jak to działa” to zdanie w opisie karty. Lista kart z tagiem jest też w e2e katalogu (`tests/e2e/catalog.spec.ts:522`).

## Detailed Findings

### Wspólna powłoka widoku gry

- `PlayShell` (`src/components/PlayShell.tsx`) daje pełnoekranowe okno, strzałkę wyjścia, wpis w historii, okienko „Gra trwa. Wyjść?” i pochwałę; karta podaje `board`, `boardAspect`, `controls`, `action` (✓) i `onGameKey`. Siatka: pion `grid-rows-[auto_minmax(0,1fr)_auto]`, poziom (`play-wide`) trzy kolumny z planszą o proporcji `--board-aspect` w środku (`PlayShell.tsx:178-182`, `:195-203`). Panel `controls` i `action` są w jednej kolumnie `flex flex-col items-center gap-3` (`PlayShell.tsx:205-215`).
- `play-wide` to `(orientation: landscape) and (min-aspect-ratio: 5/4)` (`src/styles/global.css:6`). Makieta przyjmuje w poziomie siatkę 3 × 4 z boku planszy; w `PlayShell` panel w poziomie stoi w trzeciej kolumnie, więc układ klawiatury zależy od `play-wide` w samym komponencie klawiatury.
- `GAME_KEYS` (`PlayShell.tsx:11`) obejmuje strzałki, Backspace, Delete i Enter; cyfry obsługuje karta sama (Sekwencje: `/^[1-9]$/` w `SequencePlay.tsx` `handleKeyDown`).
- Złe pole: `WrongCellMark` (`src/components/WrongCellMark.tsx:11`) rysuje ramkę `--destructive` w jednostkach planszy; `WRONG_SYMBOL_MOTION` porusza symbolem złego pola.

### Wzór logiki gry (Sekwencje)

- `src/lib/sequence/play.ts`: stan z `fields`, `entries`, `selected`, `dirty`, `solved`, `wrong`; `tapField` (`:118`) zaznacza lub odznacza pole, `tapNumber` (`:152`) wstawia do zaznaczonego, `pressKey` (`:196`) obsługuje klawiaturę komputera, `canCheck` (`:225`) wymaga pełnej planszy i zmiany od sprawdzenia, `checkPlay` (`:230`) liczy złe pola, `playInProgress` (`:245`) decyduje o pytaniu przy wyjściu. Krzyżówka potrzebuje tego samego zestawu, z `entries` jako ciągami cyfr (`""` = puste) i flagą zastępowania po zaznaczeniu pola z liczbą.
- Odpowiedź krzyżówki: `card.values[id]` dla `id` z `card.blanks` (`src/lib/math-crossword/card.ts:32-41`); oracle potwierdza jedno rozwiązanie (`src/lib/math-crossword/oracle.test.ts`), więc porównanie liczb z `values` wystarcza.

### Strona karty i `CardPage`

- `CardPage` pokazuje „Rozwiąż na ekranie” tylko, gdy strona poda `onPlay` (`src/components/CardPage.tsx:70`, przycisk `:197-208`).
- `SequenceGenerator` trzyma `playing` (`src/components/SequenceGenerator.tsx:45`), podaje `onPlay` i `playDisabled={view.kind !== "showing" || waitingForChild}` (`:122-125`) i montuje `SequencePlay` z kartą tylko przy `view.kind === "showing"` (`:146-155`). `MathCrosswordGenerator` nie ma jeszcze żadnej z tych części (`src/components/MathCrosswordGenerator.tsx`), a jego „Pokaż rozwiązanie” (`solutionFor`) zostaje na stronie: widok gry nie dostaje tej flagi (US-52).

### Plansza krzyżówki

- Karta ma `cells` (liczba, znak, „=” z `row`, `col`), `values`, `blanks` (`card.ts:27-41`). Wymiar planszy to największy `col`/`row` + 1, jak w `layout.ts`.
- Tekst kratki: `glyphRatio` 0,52 boku, `longGlyphRatio` 0,42 od trzech znaków, `baselineShift` 0,36 (`src/lib/math-crossword/sheet.ts`, funkcja `glyph` w `src/components/MathCrosswordSheet.tsx:16-33`). Plansza gry może użyć tych samych stałych, żeby liczby wyglądały jak na papierze.
- Zakreskowanie: pętla w `layout.ts:60-73` liczy miejsca z kratkami ze wszystkich czterech stron i zwraca je w mm strony.

### Rozmiary pól (z makiety, karty z generatora)

Pomiar skryptem na 20 kartach na poziom (2026-12-14): największe plansze 7 × 9 (Poziomy 1–2), 11 × 13 (3–5), 13 × 17 (6–7); `levels.ts` dopuszcza do 14 × 18 na Poziomie 7 (`cols`, `rows`), ale generator w tym pomiarze nie przekroczył 13 × 17. Kratka na telefonie 360 × 740 w pionie przy klawiaturze w dwóch rzędach: 49 / 31 / 26 px; w poziomie 740 × 360: 38 / 26 / 20 px (`mockup-decisions.md`). Przybliżenie (kratka < ok. 40 px) zadziała więc na telefonie od Poziomu 3, a w poziomie od Poziomu 1.

### Katalog, „Jak to działa”, testy

- `onScreen?: true` (`src/lib/cards.ts:28`), wpis krzyżówki bez niego (`cards.ts:64-71`), `cardsOnScreen` (`cards.ts:217`).
- `cards.test.ts:127-138`: lista tytułów kart z tagiem w kolejności katalogu i wymóg „Rozwiąż na ekranie” w opisie.
- `tests/e2e/catalog.spec.ts:522`: `ON_SCREEN_CARDS`; przecięcie z chipem „Logika” (`:567`) nie zmieni się, bo krzyżówka ma tylko umiejętność `liczby`.
- `package.json:12`: skrypt `test` wymienia pliki testów jawnie; `src/lib/test-script.test.ts` pilnuje, że każdy `*.test.ts` na dysku jest na liście, więc `src/lib/math-crossword/play.test.ts` (i test modułu klawiatury) trzeba dopisać.
- E2E kart na ekranie to para `<karta>-on-screen.spec.ts` (reguły) i `<karta>-on-screen-layout.spec.ts` (bez przewijania, rozmiary pól na projektach `chromium`, `phone-360`, `pixel-7`, `tablet-768`, a na `phone-360` też w poziomie); wzór `tests/e2e/sequences-on-screen-layout.spec.ts`. Lokalnie `E2E_PORT` na wolnym porcie (AGENTS.md).

## Code References

- `src/components/PlayShell.tsx:11` — `GAME_KEYS`
- `src/components/PlayShell.tsx:178-215` — siatka widoku, kontener planszy, kolumna kontrolek
- `src/components/PlayControls.tsx:7`, `:52` — `PaletteButton`, `RoundButton`
- `src/components/SequencePlay.tsx` — widok gry z zaznaczeniem pola i paskiem liczb, obsługa cyfr z klawiatury
- `src/lib/sequence/play.ts:59-247` — wzór czystych reguł gry
- `src/components/SequenceGenerator.tsx:45`, `:122-125`, `:146-155` — wpięcie widoku gry w stronę karty
- `src/components/CardPage.tsx:70`, `:197-208` — `onPlay`, przycisk „Rozwiąż na ekranie”
- `src/components/MathCrosswordGenerator.tsx` — strona krzyżówki (bez gry)
- `src/components/MathCrosswordSheet.tsx:16-33` — tekst kratki jak na papierze
- `src/lib/math-crossword/card.ts:27-41` — `MathCell`, `MathCrosswordCard`
- `src/lib/math-crossword/layout.ts:60-73` — miejsca zakreskowane (mm)
- `src/lib/math-crossword/sheet.ts` — `glyphRatio`, `longGlyphRatio`, `baselineShift`, `boldSigns`
- `src/components/WrongCellMark.tsx:11` — ramka złego pola
- `src/lib/cards.ts:28`, `:64-71`, `:217`; `src/lib/cards.test.ts:127-138`; `tests/e2e/catalog.spec.ts:522`
- `src/pages/how-it-works.astro:86` — opis karty w „Jak to działa”
- `src/styles/global.css:6` — wariant `play-wide`
- `src/layouts/Layout.astro:22` — viewport bez blokady przybliżania strony

## Architecture Insights

- Reguły gry są czyste i testowane osobno (`node --test`), widok tylko trzyma stan; Stryker (S-71) będzie mutował `src/lib/<karta>/play.ts`, więc reguły wpisu cyfr warto trzymać w `src/lib`, nie w komponencie.
- Klawiatura cyfr ma dwóch użytkowników (krzyżówka teraz, Zegar w trybie Odczytaj potem), więc komponent i reguły wpisu nie powinny znać krzyżówki: wejście to bieżący tekst pola i flaga zastępowania, wyjście nowy tekst.
- Przybliżanie jest lokalne dla planszy krzyżówki (US-52); inne karty mają pole co najmniej 56 px albo 38 px w sudoku i go nie potrzebują. Matematyka przybliżenia (skala, przesunięcie, granice, przybliżenie do pola) da się trzymać jako czyste funkcje w `src/lib`, a gesty (pointer events, `wheel`, Safari `gesturestart`) w komponencie.

## Historical Context (from prior changes)

- `context/archive/2026-12-04-shadows-on-screen/plan.md` — trzy fazy: reguły i dokumenty, widok i integracja, układ, tag i domknięcie (z usunięciem makiety z `public/`).
- `context/archive/2026-12-04-sequences-on-screen/` — pasek liczb tylko do zaznaczonego pola, bez stempla; decyzja, której krzyżówka nie powtarza (klawiatura cyfr zamiast paska, `mockup-decisions.md`).
- `context/archive/prd-closed-open-questions.md` (pytanie 28) — klawiatura 0–9 w Sekwencjach odrzucona, bo wymagałaby dwóch stuknięć na liczbę; w krzyżówce liczby są do 100, więc wielocyfrowy wpis jest konieczny.

## Related Research

- `context/archive/2026-12-04-sequences-on-screen/research.md`
- `context/archive/2026-12-04-shadows-on-screen/research.md`

## Open Questions

- Czy iOS Safari (i Chrome/Brave iOS) przepuszcza pinch do planszy przy `touch-action: none`, czy trzeba dodatkowo blokować `gesturestart`; rozstrzyga próba na urządzeniu w fazie układu.
- Równoległe S-67–S-69 dopiszą swoje karty do `cards.ts`, `cards.test.ts`, `catalog.spec.ts`, glosariusza i PRD; przy scalaniu oczekiwane drobne konflikty list.
