# Krzyżówka matematyczna na ekranie (S-70) — plan wdrożenia

## Overview

Dziecko rozwiązuje krzyżówkę matematyczną na ekranie: stuka puste pole, wpisuje liczbę własną klawiaturą cyfr, kończy wpis „gotowe”, sprawdza ✓, a po dobrym rozwiązaniu chwali je postać (PRD US-52, FR-063). Na telefonie mała kratka przybliża planszę. Klawiatura cyfr jest wspólną częścią widoku gry (później Zegar w trybie Odczytaj). Reguły rozstrzygnęła makieta (`mockup-decisions.md`, PRD Open Questions 32, zamknięte 2026-12-14); kod opisuje `research.md`.

## Current State Analysis

- Sześć kart ma widok gry na wspólnym `PlayShell` (`src/components/PlayShell.tsx`): karta podaje `board`, `boardAspect`, `controls`, `action` (✓) i `onGameKey`; reguły są czystymi funkcjami w `src/lib/<karta>/play.ts`. Najbliższy wzór: Sekwencje (`src/lib/sequence/play.ts`, `src/components/SequencePlay.tsx`), czyli pole, potem element; klawiatura komputera ze strzałkami między pustymi polami.
- `MathCrosswordGenerator.tsx` nie ma `playing`, `onPlay` ani widoku gry; wzór wpięcia: `SequenceGenerator.tsx:45`, `:122-125`, `:146-155`.
- Karta: `cells` (liczba z `id`, znak, „=”), `values`, `blanks` (`src/lib/math-crossword/card.ts:27-41`); jedno rozwiązanie potwierdza oracle, więc porównanie z `values` wystarcza.
- Miejsca zakreskowane liczy tylko `layoutMathCrosswordSheet` w mm strony (`src/lib/math-crossword/layout.ts:60-73`).
- Klawiatury cyfr i przybliżania planszy nie ma w kodzie. Strona pozwala przybliżać przeglądarką (`src/layouts/Layout.astro:22`), a `PlayShell` ma `touch-manipulation` na całym widoku.
- Tag „Interaktywna”: `onScreen` w `src/lib/cards.ts`; lista kart z tagiem przypięta w `src/lib/cards.test.ts:127-131`, `tests/e2e/catalog.spec.ts:522`, `tests/e2e/how-it-works.spec.ts:225`; `cards.test.ts:134` wymaga „Rozwiąż na ekranie” w opisie; „Jak to działa” pokazuje `description` karty.
- `package.json` wymienia pliki testów jawnie, a `src/lib/test-script.test.ts` pilnuje, że każdy `*.test.ts` jest na liście.

## Desired End State

Na stronie krzyżówki przy pokazanej karcie jest „Rozwiąż na ekranie”. Widok gry pokazuje krzyżówkę jak na kartce: liczby podane, znaki i „=” na szarym tle, puste pola białe, zakreskowane miejsca. Stuknięcie pustego pola je zaznacza (ramka akcentu, kursor); klawiatura cyfr pod planszą (dwa rzędy 1–5 ⌫ / 6–0 ↵, w poziomie siatka 3 × 4 z boku) dopisuje cyfry, najwyżej trzy, w kolorze akcentu; po zaznaczeniu pola z liczbą pierwsza cyfra ją zastępuje. „Gotowe”, inne pole, to samo pole albo tło kończą wpis. ✓ aktywny przy pełnej planszy i zmianie od sprawdzenia; złe pola mają bordową ramkę, dobre rozwiązanie daje pochwałę i „Nowa karta”. Na ekranie, gdzie kratka ma mniej niż ok. 40 px, stuknięcie pustego pola przybliża planszę do kratki ok. 48 px; palec przesuwa, dwa palce przybliżają, lupa wraca do całości, a ✓ oddala do całości. Na komputerze cyfry, Backspace, Enter i strzałki działają jak klawiatura cyfr. Bez przewijania na `chromium`, `phone-360` (pion i poziom), `pixel-7`, `tablet-768`. Krzyżówka ma tag „Interaktywna” i zdanie o ekranie w „Jak to działa”.

### Key Discoveries:

- Wymiary kart (pomiar 2026-12-14): do 7 × 9 (Poziomy 1–2), 11 × 13 (3–5), 13 × 17 (6–7); kratka na `phone-360` w pionie 49 / 31 / 26 px, w poziomie 38 / 26 / 20 px, na tablecie 84 / 58 / 44 px (`mockup-decisions.md`).
- Tekst kratki jak na papierze: `glyphRatio`, `longGlyphRatio`, `longGlyphFrom`, `baselineShift`, `boldSigns` w `src/lib/math-crossword/sheet.ts`.
- `WrongCellMark` (`src/components/WrongCellMark.tsx:11`) rysuje ramkę złego pola w jednostkach planszy.

## What We're NOT Doing

- Klawiatury systemowej (`inputmode`), paska liczb jak w Sekwencjach, klawisza „dalej”, gry tylko na części poziomów.
- „Pokaż rozwiązanie” w widoku gry, zapisu gry, tekstu w widoku gry.
- Zegara w trybie Odczytaj (osobny kawałek; korzysta z gotowej klawiatury cyfr).
- Przybliżania na innych kartach, biblioteki do gestów.
- Strykera (S-71), zmian w karcie do druku poza wydzieleniem funkcji miejsc zakreskowanych.

## Implementation Approach

Reguły jako czyste funkcje: wpis cyfr i przybliżenie w module wspólnym `src/lib/play/` (nie znają krzyżówki, żeby użył ich Zegar i żeby Stryker objął je w S-71), stan gry krzyżówki w `src/lib/math-crossword/play.ts`. Widok to cienka warstwa na `PlayShell`; klawiatura cyfr to komponent obok `PlayControls`. Gesty (pointer events, `wheel`, Safari `gesturestart`) żyją w planszy krzyżówki i wołają czyste funkcje przybliżenia. Pliki wspólne z sesjami S-67–S-69 (`cards.ts`, testy katalogu, słownik, PRD, roadmapa, `package.json`) dostają tylko dopisane albo pojedyncze zmienione wiersze; przed każdym PR `main` scalony do gałęzi.

## Critical Implementation Details

- **State sequencing**: zastępowanie liczby to flaga stanu ustawiana przy zaznaczeniu pola z liczbą i zdejmowana po pierwszej cyfrze albo cofnięciu; nowe zaznaczenie pustego pola jej nie ustawia. Zmiana tekstu pola ustawia `dirty` i zdejmuje pole z `wrong`, jak w Sekwencjach.
- **User experience spec**: jedna droga stuknięcia: pole planszy i klawisz klawiatury cyfr działają na `click` (mysz, palec, czytnik). Gesty planszy ustawiają przy `pointerdown`/`pointermove` flagę „był ruch ponad ok. 8 px albo dwa palce”, a `click` po takim geście jest pomijany — palec, który przesunął przybliżoną planszę, nie zaznacza pola. `tapBlank` przełącza zaznaczenie, więc podwójne wywołanie zaznaczyłoby i od razu odznaczyło pole. Enter na przycisku z fokusem (strzałka, ✓, klawisz) wciska ten przycisk; widok obsługuje Enter tylko, gdy fokus ma sam widok (jak `SequencePlay`).
- **Strzałki przy przybliżeniu**: klawisze są dla komputera, gdzie kratka ma co najmniej 40 px i przybliżenie się nie włącza, więc widok nie podąża za kursorem strzałek.
- **Timing & lifecycle**: plansza zna swój rozmiar w px z `ResizeObserver` na kontenerze; przybliżenie po zmianie rozmiaru (obrót telefonu) wraca do całości, żeby granice przesunięcia nie liczyły się ze starego rozmiaru.

## Phase 1: Reguły gry, wpisu cyfr i przybliżenia

### Overview

Cała logika bez UI, z testami: wspólny wpis cyfr, wspólne przybliżenie, stan gry krzyżówki, wydzielone miejsca zakreskowane.

### Changes Required:

#### 1. Wpis cyfr (wspólny)

**File**: `src/lib/play/digit-entry.ts`, `src/lib/play/digit-entry.test.ts`

**Intent**: Reguły klawiatury cyfr dla każdej karty: dopisanie cyfry z limitem, zero wiodące, zastępowanie, cofnięcie. Nie znają karty.

**Contract**: `DIGIT_ENTRY_MAX = 3`; `typeDigit(text: string, digit: string, replace: boolean): string` (replace → sama cyfra; tekst „0” zastępuje następna cyfra; przy `DIGIT_ENTRY_MAX` cyfrach bez replace tekst bez zmian; cyfra spoza 0–9 bez zmian); `eraseDigit(text: string): string`; `canType(text, replace): boolean` dla stanu klawiszy.

#### 2. Przybliżenie planszy (wspólne)

**File**: `src/lib/play/board-zoom.ts`, `src/lib/play/board-zoom.test.ts`

**Intent**: Matematyka przybliżenia jako czyste funkcje, żeby gesty w komponencie były cienkie i testowalne.

**Contract**: `ZoomView { scale: number; x: number; y: number }` (przesunięcie w px kontenera, skala od 1), `WHOLE_BOARD`; `ZOOM_BELOW_PX = 40`, `ZOOM_CELL_PX = 48`, `MAX_SCALE = 3`; `ZoomFrame { box: {width, height} /* kontener */; board: {x, y, width, height} /* prostokąt planszy w kontenerze przy skali 1, z pasami po bokach albo u góry i dołu (SVG `meet`) */ }`, `fitBoard(box, aspect)` liczy `board`; `clampView(view, frame)` (skala 1…MAX_SCALE; w każdej osi plansza po przybliżeniu nie większa niż kontener stoi na środku, większa nie odsłania pustego miejsca przy krawędzi kontenera; skala ≈1 → `WHOLE_BOARD`); `zoomToCell(view, cellPx, center, frame)` (bez zmian, gdy `cellPx * view.scale >= ZOOM_BELOW_PX`, inaczej skala `min(ZOOM_CELL_PX / cellPx, MAX_SCALE)` i środek pola na środku kontenera, przycięte); `zoomAround(view, factor, point, frame)` (dwa palce); `panBy(view, dx, dy, frame)`. Bez kółka myszy (US-52 nie wymaga, na komputerze przybliżenie się nie włącza).

#### 3. Miejsca zakreskowane w kratkach

**File**: `src/lib/math-crossword/layout.ts` (+ `layout.test.ts`)

**Intent**: Pętla z `layoutMathCrosswordSheet` staje się funkcją w kratkach, której używa arkusz i plansza gry; wydruk bez zmian.

**Contract**: `crosswordGaps(card): { row: number; col: number }[]`; `crosswordSize(card): { cols, rows }`; `layoutMathCrosswordSheet` mapuje wynik na mm.

#### 4. Stan gry krzyżówki

**File**: `src/lib/math-crossword/play.ts`, `src/lib/math-crossword/play.test.ts`

**Intent**: Reguły US-52 jako czyste funkcje na stanie niezmiennym, jak `src/lib/sequence/play.ts`.

**Contract**: `MathCrosswordPlayState { blanks: readonly number[] /* id pustych pól w kolejności czytania */; entries: readonly string[] /* "" = puste */; selected: number | null; replace: boolean; dirty: boolean; solved: boolean; wrong: readonly number[] }`; `startPlay(card)`; `tapBlank(state, id)` (zaznacza, ponowne stuknięcie zdejmuje; zaznaczenie pola z liczbą ustawia `replace`); `tapOutside(state)` (zdejmuje zaznaczenie); `typeDigit(state, digit)`, `eraseDigit(state)`, `finishEntry(state)` („gotowe”); `pressKey(state, card, key)` (cyfry 0–9 i Backspace/Delete na zaznaczonym polu; Enter: z zaznaczeniem „gotowe”, bez — sprawdzenie, gdy `canCheck`; strzałki: lewo/prawo poprzednie/następne puste pole w kolejności czytania, góra/dół najbliższe kolumną puste pole w najbliższym wierszu wyżej/niżej z pustym polem (remis → pole po lewej, jak Sekwencje), pierwsza strzałka bez zaznaczenia zaznacza pierwsze pole, bez zawijania); `entryOf(state, id)`; `canCheck`, `checkPlay(state, card)` (porównuje `Number(entry)` z `card.values[id]`; dobre → `solved`, zaznaczenie zdjęte), `playInProgress`.

#### 5. Lista testów

**File**: `package.json`

**Intent**: Nowe pliki testów w skrypcie `test` (pilnuje `src/lib/test-script.test.ts`).

**Contract**: dopisane `src/lib/play/digit-entry.test.ts`, `src/lib/play/board-zoom.test.ts`, `src/lib/math-crossword/play.test.ts`.

### Success Criteria:

#### Automated Verification:

- Testy reguł zielone: `npm test`
- Lint, `npx astro check` i `npm run depcruise` zielone

#### Manual Verification:

- Przegląd: reguły w `play.ts` odpowiadają US-52 zdanie po zdaniu (zaznaczenie, trzy cyfry, zero, zastępowanie, gotowe, ✓, złe pole)

**Implementation Note**: Po fazie `/10x-impl-review` i commit fazy; PR jeden, po fazie 3.

---

## Phase 2: Widok gry i integracja

### Overview

Klawiatura cyfr, plansza i widok gry krzyżówki na `PlayShell`, „Rozwiąż na ekranie” na stronie, klawisze komputera, e2e reguł gry. Plansza bez przybliżania (dochodzi w fazie 3).

### Changes Required:

#### 1. Klawiatura cyfr

**File**: `src/components/DigitKeypad.tsx`

**Intent**: Wspólna klawiatura widoku gry, bez tekstu, nie zna karty.

**Contract**: props `onDigit(digit: string)`, `onErase()`, `onDone()`, `disabled` (brak zaznaczenia: wszystkie klawisze nieaktywne, blade), `digitsDisabled`, `eraseDisabled`; nazwy dostępne „1”…„0”, „Cofnij”, „Gotowe”; ikony z `lucide-react` (cofnięcie, ↵); `data-digit-keypad`; układ dwa rzędy `1 2 3 4 5 ⌫ / 6 7 8 9 0 ↵`, przy `play-wide` siatka 3 × 4 `1–9 / ⌫ 0 ↵`; klawisz co najmniej ok. 52 × 56 px na `phone-360`, wygląd jak `PaletteButton` (obramowanie, zaokrąglenie); klawisz działa tylko na `click`; `pointerdown` ma wyłącznie `preventDefault`, żeby klawisz nie zabierał fokusu widokowi (inaczej Enter z klawiatury komputera wcisnąłby ostatnio kliknięty klawisz).

#### 2. Plansza krzyżówki

**File**: `src/components/MathCrosswordPlayBoard.tsx`

**Intent**: Jedno SVG w jednostkach kratki: kratki z ramką, szare tło podanych, białe puste, zakreskowanie z `crosswordGaps`, liczby i znaki jak na papierze (stałe z `MATH_CROSSWORD_SHEET`), liczba dziecka w kolorze akcentu, zaznaczenie (ramka akcentu, kursor, podświetlenie przy `replace`), `WrongCellMark` na złych polach.

**Contract**: props `card`, `state`, `onBlank(id)`, `onOutside()`; pole i tło działają na `click` (jedyna droga, patrz Critical Implementation Details); puste pole to `role="button"` z `aria-label` bez treści do czytania dla dziecka (np. „Puste pole”), `data-blank`, `data-answer`, `data-entry`, `data-selected`, `data-wrong`; `svg[data-card-key]`; `aria-label="Plansza"`.

#### 3. Widok gry

**File**: `src/components/MathCrosswordPlay.tsx`

**Intent**: Jak `SequencePlay`: stan, nowa gra przy nowej karcie, `PlayShell` z planszą, klawiaturą cyfr w `controls` i ✓ w `action`; klawisze komputera (cyfry 0–9 i `GAME_KEYS`) przez `pressKey`.

**Contract**: props `card`, `characterSrc`, `onNewCard`, `onClose`; tytuł „Krzyżówka matematyczna na ekranie”; `contentProps={{ "data-math-crossword-play": "" }}`; `nextLabel="Nowa karta"`; `boardAspect` z `crosswordSize`.

#### 4. Strona krzyżówki

**File**: `src/components/MathCrosswordGenerator.tsx`

**Intent**: `playing`, `onPlay`, `playDisabled={view.kind !== "showing" || waitingForChild}` i widok gry z kartą tylko przy `showing`; „Pokaż rozwiązanie” nie przechodzi do widoku.

**Contract**: jak `SequenceGenerator.tsx:122-155`.

#### 5. E2E reguł gry

**File**: `tests/e2e/math-crossword-on-screen.spec.ts`

**Intent**: Przepływ dziecka: otwarcie, ✓ nieaktywny, wpis klawiaturą cyfr (`data-answer`), najwyżej trzy cyfry, zastępowanie po ponownym zaznaczeniu, cofnięcie, „gotowe”, zła liczba → ramka na tym polu bez dobrej liczby, poprawka → pochwała i „Nowa karta”; klawisze komputera (cyfry, Backspace, Enter, strzałki) na `chromium`; „Pokaż rozwiązanie” włączone na stronie nie pokazuje liczb w widoku; wyjście w trakcie gry pyta.

**Contract**: wzór `tests/e2e/sequences-on-screen.spec.ts`.

### Success Criteria:

#### Automated Verification:

- `npm test`, `npm run lint`, `npx astro check`, `npm run depcruise`, `npm run build` zielone
- E2E `math-crossword-on-screen` oraz regresja `sequences-on-screen` i `sudoku-on-screen` zielone (z `E2E_PORT` na wolnym porcie)

#### Manual Verification:

- Przepływ dziecka na telefonie (Poziomy 1–2): zaznaczenie, wpis, „gotowe”, ✓, pochwała

**Implementation Note**: Po fazie `/10x-impl-review` i commit fazy; PR jeden, po fazie 3.

---

## Phase 3: Przybliżanie, układ, tag i domknięcie

### Overview

Gesty przybliżania na planszy, e2e układu na czterech projektach, tag „Interaktywna”, zdanie w „Jak to działa”, dokumenty zgodne z kodem.

### Changes Required:

#### 1. Przybliżanie na planszy

**File**: `src/components/MathCrosswordPlayBoard.tsx` (ew. hook `src/hooks/useBoardZoom.ts`)

**Intent**: Kontener planszy z `overflow-hidden`, SVG w warstwie z `transform` według `ZoomView`; rozmiar kontenera z `ResizeObserver`, prostokąt planszy z `fitBoard`; stuknięcie pustego pola woła `zoomToCell`; jeden palec przy skali > 1 przesuwa (`panBy`), dwa palce przybliżają (`zoomAround`); `touch-action: none` na planszy i `preventDefault` na `gesturestart` w Safari; przycisk z lupą (`aria-label="Cała plansza"`, bez tekstu) nałożony w prawym dolnym rogu kontenera planszy (jak w makiecie) (absolute, nie w kolumnie kontrolek, która w poziomie nie ma na niego miejsca), widoczny tylko przy skali > 1, wraca do `WHOLE_BOARD`; sprawdzenie (dobre i złe) i zmiana rozmiaru wracają do całości; krótka animacja (bez niej przy `prefers-reduced-motion`).

**Contract**: pole dalej działa na `click`; gest z ruchem ponad ok. 8 px albo z dwoma palcami pomija następny `click` (flaga w `ref`, zerowana przy `pointerdown`).

#### 2. E2E układu

**File**: `tests/e2e/math-crossword-on-screen-layout.spec.ts`

**Intent**: Na Poziomach 2 i 7: brak przewijania, plansza, klawiatura, ✓ i strzałka w oknie i bez nakładania; klawisz co najmniej 52 × 56 px, ✓ co najmniej 56 px; na `phone-360` (pion i poziom) stuknięcie pustego pola na Poziomie 7 przybliża (kratka na ekranie co najmniej 44 px), lupa wraca do całości i nie nachodzi na klawiaturę ani ✓, ✓ po złym sprawdzeniu oddala; na `tablet-768` i `chromium` Poziom 7 nie przybliża.

**Contract**: wzór `tests/e2e/sequences-on-screen-layout.spec.ts`.

#### 3. Tag i „Jak to działa”

**File**: `src/lib/cards.ts`, `src/lib/cards.test.ts`, `tests/e2e/catalog.spec.ts`, `tests/e2e/how-it-works.spec.ts`

**Intent**: `onScreen: true` dla `krzyzowka` i zdanie w opisie („Kartę możesz wydrukować albo stuknąć „Rozwiąż na ekranie” …: dziecko stuka puste pole, wpisuje liczbę klawiaturą cyfr, sprawdza ✓…”); listy kart z tagiem dostają „Krzyżówka matematyczna” w kolejności katalogu.

**Contract**: tylko dopisane wpisy (pliki zmieniają też S-67–S-69).

#### 4. Dokumenty i porządek

**File**: `context/domain/glossary.md`, `context/foundation/roadmap.md`, `.claude/launch.json`, `public/mockup-math-crossword.html`

**Intent**: Słownik: „Klawiatura cyfr” → `DigitKeypad`, `src/lib/play/digit-entry.ts`; „Przybliżenie planszy” → `src/lib/play/board-zoom.ts`; nowe wiersze stanu gry krzyżówki tylko, gdy nazwa różni się od istniejących pojęć. Roadmapa: S-70 `done` po zielonym PR. Makieta nie trafia do repo: niecommitowany `public/mockup-math-crossword.html` usunięty, konfiguracja `mockup` z `.claude/launch.json` zdjęta.

**Contract**: PRD US-52 bez zmian, chyba że implementacja zmieni wartość (wtedy reguła przepisana, nie dopisana).

### Success Criteria:

#### Automated Verification:

- E2E `math-crossword-on-screen-layout` zielone na `chromium`, `phone-360`, `pixel-7`, `tablet-768`
- `npm test` (katalog, `cards.test.ts`) i e2e `catalog`, `how-it-works` zielone
- Pełne bramki lokalnie zielone: lint, depcruise, test, astro check, build, smoke
- PR do `main` przechodzi `ci`, `smoke`, `e2e`

#### Manual Verification:

- Telefon (Safari iOS i Chrome Android): Poziom 7 — stuknięcie przybliża, palec przesuwa, dwa palce przybliżają bez przybliżania całej strony, lupa i ✓ wracają do całości
- Tag „Interaktywna” na krzyżówce w katalogu i zdanie w „Jak to działa”

**Implementation Note**: Po fazie `/10x-impl-review`, commit, scalenie `main` do gałęzi, jeden PR do `main`; S-70 `done` po zielonym PR.

---

## Testing Strategy

### Unit Tests:

- `digit-entry`: limit trzech cyfr, zero wiodące, zastępowanie, cofnięcie pustego, cyfra spoza 0–9.
- `board-zoom`: próg 40 px (bez zmian przy ≥ 40), skala do 48 px przycięta do `MAX_SCALE`, plansza z pasami (`fitBoard`): mniejsza od kontenera w osi stoi na środku, większa przycięta do krawędzi, powrót do całości przy skali ≈ 1, `zoomAround` zachowuje punkt pod palcem.
- `play.ts`: kolejność czytania, zaznaczenie i zdejmowanie, zastępowanie tylko po zaznaczeniu pola z liczbą, `dirty` i `wrong` po zmianie, `canCheck`, `checkPlay` dobre/złe, strzałki bez zawijania, Enter z i bez zaznaczenia, rozwiązana karta bez zmian, `playInProgress`.
- `layout`: `crosswordGaps` daje te same miejsca co dotychczasowy arkusz.

### Integration Tests:

- E2E reguł (faza 2) i układu z przybliżaniem (faza 3).

### Manual Testing Steps:

1. Telefon, Poziom 2: zaznacz pole, wpisz liczbę, „gotowe”, wypełnij, ✓ ze złą liczbą, popraw, pochwała.
2. Telefon, Poziom 7: stuknij pole (przybliżenie), przesuń palcem, przybliż dwoma palcami, lupa, ✓ oddala.
3. Telefon w poziomie: klawiatura z boku, plansza bez przewijania.

## Performance Considerations

Plansza Poziomu 7 ma do ok. 120 kratek SVG; przy przesuwaniu zmienia się tylko `transform` warstwy, bez przerysowania kratek.

## References

- Research: `context/changes/math-crossword-on-screen/research.md`
- Decyzje makiety: `context/changes/math-crossword-on-screen/mockup-decisions.md`
- Wzór: `src/lib/sequence/play.ts`, `src/components/SequencePlay.tsx`, `src/components/SequenceGenerator.tsx:122-155`
- Wcześniejsza karta na ekranie: `context/archive/2026-12-04-shadows-on-screen/plan.md`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles.

### Phase 1: Reguły gry, wpisu cyfr i przybliżenia

#### Automated

- [x] 1.1 Testy reguł zielone: `npm test` — 200a6080
- [x] 1.2 Lint, `npx astro check` i `npm run depcruise` zielone — 200a6080

#### Manual

- [x] 1.3 Przegląd: reguły w `play.ts` odpowiadają US-52 zdanie po zdaniu (zaznaczenie, trzy cyfry, zero, zastępowanie, gotowe, ✓, złe pole) — 200a6080

### Phase 2: Widok gry i integracja

#### Automated

- [x] 2.1 `npm test`, `npm run lint`, `npx astro check`, `npm run depcruise`, `npm run build` zielone — e49c5bbb
- [x] 2.2 E2E `math-crossword-on-screen` oraz regresja `sequences-on-screen` i `sudoku-on-screen` zielone (z `E2E_PORT` na wolnym porcie) — e49c5bbb

#### Manual

- [ ] 2.3 Przepływ dziecka na telefonie (Poziomy 1–2): zaznaczenie, wpis, „gotowe”, ✓, pochwała

### Phase 3: Przybliżanie, układ, tag i domknięcie

#### Automated

- [x] 3.1 E2E `math-crossword-on-screen-layout` zielone na `chromium`, `phone-360`, `pixel-7`, `tablet-768` — b259d7a5
- [x] 3.2 `npm test` (katalog, `cards.test.ts`) i e2e `catalog`, `how-it-works` zielone — b259d7a5
- [x] 3.3 Pełne bramki lokalnie zielone: lint, depcruise, test, astro check, build, smoke — b259d7a5
- [x] 3.4 PR do `main` przechodzi `ci`, `smoke`, `e2e` — 7411380e

#### Manual

- [ ] 3.5 Telefon (Safari iOS i Chrome Android): Poziom 7 — stuknięcie przybliża, palec przesuwa, dwa palce przybliżają bez przybliżania całej strony, lupa i ✓ wracają do całości
- [x] 3.6 Tag „Interaktywna” na krzyżówce w katalogu i zdanie w „Jak to działa” — b259d7a5
