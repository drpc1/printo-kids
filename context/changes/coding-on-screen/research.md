---
date: 2026-12-16T12:03:29+01:00
researcher: Claude (Opus 5.5)
git_commit: 96102083
branch: claude/coding-on-screen-plan
repository: drpc1/printo-kids
topic: "Jak dodać widok gry karty kodowania (US-50) według decyzji z makiety"
tags: [research, coding, on-screen, PlayShell, play.ts, palette, e2e]
status: complete
last_updated: 2026-12-16
last_updated_by: Claude (Opus 5.5)
last_updated_note: "Open Question 1 rozstrzygnięte: meta dłuższą drogą na Poziomie 4 to złe sprawdzenie"
---

# Research: kodowanie na ekranie (S-68)

**Date**: 2026-12-16T12:03:29+01:00
**Researcher**: Claude (Opus 5.5)
**Git Commit**: 96102083
**Branch**: claude/coding-on-screen-plan
**Repository**: drpc1/printo-kids

## Research Question

Jak dodać widok gry karty kodowania (PRD US-50, decyzje w `mockup-decisions.md`): co z reguł gry, palety, powłoki widoku, planszy, znacznika `onScreen` i testów istniejących kart na ekranie da się wziąć, a co jest nowe (pole z dwiema częściami na Poziomie 4, zaznaczenie przechodzące na następne puste pole, postać idąca po strzałkach dziecka, układ telefonu w poziomie).

## Summary

Karta kodowania wchodzi na ekran tym samym trójpodziałem co dziewięć kart z `onScreen: true` (`src/lib/cards.ts:28`, lista w `src/lib/cards.test.ts:127-141`): czyste reguły w nowym `src/lib/coding/play.ts`, widok `CodingPlay.tsx` z `PlayShell` i plansza `CodingPlayBoard.tsx`; strona `CodingGenerator.tsx` dostaje `playing`, `onPlay` i `playDisabled` jak `ShadowsGenerator.tsx`.

Do wzięcia bez zmian: zasady stempla i „pole, potem symbol” z sudoku (`src/lib/sudoku/play.ts:60-91`, każda karta ma własną kopię, wspólnego pomocnika nie ma), `PaletteButton` i `RoundButton` (`src/components/PlayControls.tsx:7`, `:52`), `WrongCellMark` i `WRONG_SYMBOL_MOTION` (`src/components/WrongCellMark.tsx:4`, `:11`), `Praise` (`src/components/PlayPraise.tsx:14`), obwódka obrazka z „Który nie pasuje” (`OddOneOutPlayBoard.tsx`, `data-ring`) i dwukolorowa droga z „Labiryntu liczbowego” (`NumberMazePlayBoard.tsx:268-307`). Ruch po kratce daje `step` i `isFree` (`src/lib/coding/search.ts:12`, `:21`).

Nowe, bez wzoru w inspekcjonowanym kodzie: (1) przejście zaznaczenia na następne puste pole (nie robi tego żadna akcja w czterech inspekcjonowanych `play.ts`: sudoku, sekwencje, „Który nie pasuje”, labirynt liczbowy; grep `nextEmpty`/`firstEmpty` w `src/lib` nic nie znalazł); (2) pole z dwiema częściami; (3) chodzenie postaci, czyli pierwsza animacja gry sterowana z JS (grep `setTimeout|setInterval|requestAnimationFrame|matchMedia` w plikach `.ts`/`.tsx` w `src` poza testami znalazł tylko debounce w `src/hooks/useCardSettings.ts:43,59`), z osobną obsługą `prefers-reduced-motion`; (4) układ Poziomu 4 w telefonie w poziomie: panel `PlayShell` nie przewija się (`src/components/PlayShell.tsx:181-182`, `:204-217`), a makieta przy 9 i więcej polach wychodziła poza ekran.

Dla planu jest jedna luka w regule z US-50: na Poziomie 4 dziecko może dojść do mety inną, dłuższą drogą przy tej samej liczbie pól (Open Questions niżej).

## Detailed Findings

### Model karty i ruch po kratce

- `CodingCard` (`src/lib/coding/card.ts:17-29`): `level`, `mode`, `blocked[row][col]`, `start`, `goal`, `path: Dir[]`, `targets` (w Zapisz pusta lista, w Wykonaj trzy obrazki z jednym `isGoal`, `:10-15`).
- Polecenia pól: `level.grouped ? groupSteps(card.path) : card.path.map((dir) => [1, dir])` (`src/lib/coding/layout.ts:76`); `groupSteps` w `card.ts:57`. Pola przykładu to pierwsze `exampleCells` pól w trybie Zapisz (`layout.ts:99`).
- Poziomy (`src/lib/coding/levels.ts:37-103`): `exampleCells` 1 / 1 / 2 / 2, `maxAnswers` 8 / 12 / 17 / 18, `grouped` tylko na Poziomie 4 (kratka 10×10). Bieg w jednym kierunku na kratce 10×10 ma najwyżej 9 kroków, więc liczby 1–9 obejmują każde polecenie Poziomu 4 (wniosek z wymiaru kratki; test generatora tego nie sprawdza, nie inspekcjonowano `generate.test.ts` pod tym kątem).
- `walk(card)` (`card.ts:73`) idzie po `path` bez zatrzymania, także poza kratkę. Chodzenie dziecka z zatrzymaniem przed przeszkodą trzeba napisać: rozwinąć polecenia pól w kroki i iść `step` (`search.ts:12`), dopóki `isFree` (`search.ts:21`, „na kratce i nie przeszkoda”).
- Silnik: `codingEngine.generate(settings, random, previousKey)` (`src/lib/coding/engine.ts:121`) zwraca `VerifiedCard`; komponenty nie mogą importować `generate.ts` (reguła `cards-only-through-engines`, `.dependency-cruiser.cjs:130-143`).

### Reguły gry: wzory w `play.ts`

- Kształt każdego modułu: niezmienny stan z `dirty`, `solved`, `wrong`; `startPlay`, akcje zwracające nowy stan, `pressKey`, `canCheck`, `checkPlay`, `playInProgress` (sudoku `src/lib/sudoku/play.ts:15-27`, `:29`, `:114`, `:164`, `:169`, `:187`).
- Stempel i zaznaczenie (sudoku): `tapCell` (`:60-75`) — pole podane zwraca `given: true`, bez narzędzia przełącza `selected`, gumka czyści, stempel wstawia albo czyści to samo; `tapTool` (`:82-91`) — przy zaznaczonym polu i bez stempla wstawia raz i ustawia `selected: null`, inaczej przełącza stempel. Sekwencje powtarzają to samo (`src/lib/sequence/play.ts:118`, `:137`), a liczby z paska trafiają tylko w zaznaczone pole (`tapNumber`, `:152`). Wspólnego pomocnika stempla nie ma: `src/lib/play/` ma tylko `digit-entry.ts` i `board-zoom.ts`, a `src/lib/connect-play/play.ts` służy kreskom.
- Przejście zaznaczenia: w inspekcjonowanych `play.ts` (sudoku, sekwencje, „Który nie pasuje”, labirynt liczbowy) każde wstawienie z palety kończy się `selected: null` albo zostawia zaznaczenie; przejścia na następne puste pole nie ma. Kursor klawiatury w sudoku i sekwencjach nie zawija (`sudoku/play.ts:94-107`, `sequence/play.ts:161`).
- Wybór obrazka (Wykonaj): `tapPicture` w „Który nie pasuje” (`src/lib/odd-one-out/play.ts:46`) — to samo stuknięcie zdejmuje, inne przenosi; `canCheck` (`:101`) i `checkPlay` (`:106`) dają `wrong` z rzędów. Dla kodowania to jeden wybór zamiast rzędów.
- Pierwsze złe miejsce: `checkPlay` labiryntu liczbowego ustawia `wrongFrom` na pierwszą kratkę różną od drogi karty (`src/lib/number-maze/play.ts:213-226`), `wrongTail` (`:228`) daje bordową część drogi.

### Powłoka, paleta i układ

- `PlayShell` (`src/components/PlayShell.tsx`): props m.in. `board`, `boardAspect`, `controls`, `action`, `characterSrc`, `inProgress`, `onGameKey` (`:32-79`); klawisze gry to strzałki, Backspace, Delete, Enter (`:11`).
- Pion: wiersze „strzałka wyjścia / plansza / kontrolki” (`:181`). Szeroko (`play-wide`, czyli `@media (orientation: landscape) and (min-aspect-ratio: 5/4)`, `src/styles/global.css:6`): trzy kolumny, plansza w środkowej z `aspect-(--board-aspect)`, kontrolki i ✓ w prawej, wyśrodkowane (`:182`, `:204-217`). Kolumna kontrolek nie ma przewijania.
- `PaletteButton` (`src/components/PlayControls.tsx:7-49`): co najmniej 56 px; w pionie szerokość z `--tools` (`:40`), szeroko `clamp(56px,13vh,80px)` niezależnie od liczby przycisków, więc szeroki rząd może wyjść poza kolumnę. Stempel: `aria-pressed` i obwódka `ring-4` (`:42`).
- Rozwiązania układu w poziomie, które już są w kodzie: Sekwencje wstawiają ✓ do drugiego rzędu paska liczb szeroko (`src/components/SequencePlay.tsx:233-240`); `DigitKeypad` przestawia jeden zestaw 12 przycisków z dwóch rzędów po 6 na siatkę 3 × 4 przez `play-wide:grid-cols-3` i `play-wide:order-N` (`src/components/DigitKeypad.tsx:14-27`, `:103-104`).
- Animacje gier to dziś same klatki CSS z parą `motion-reduce` (`src/styles/global.css:224-322`; komentarz `:224-225`: stan spoczynkowy elementu jest stanem końcowym). Potrząśnięcie: `WRONG_SYMBOL_MOTION` = `play-wiggle` (obrót, nie przesunięcie).
- Pochwała: `Praise` (`src/components/PlayPraise.tsx:14-52`) w polu planszy; przy `characterSrc === null` same gwiazdki.

### Plansza i rysunki karty

- `CodingSheet.tsx` eksportuje tylko `CodingSheet` (`:145`); `Arrow` (`:53`, obrót z `ROTATION`, `:50`), `Flag` (`:73`), `Picture` (`:112`) i znacznik startu (`:216-233`, `<image data-start>` albo kółko „Start”) są lokalne. Plansza gry potrzebuje ich w jednostkach kratki, nie w mm strony (`layoutCodingSheet`, `layout.ts:69`, układa całe A4).
- Wzór planszy: jeden SVG `absolute inset-0 size-full` w polu `[container-type:size]` powłoki, z eksportowaną funkcją `boardAspect` (`SequencePlayBoard.tsx:85-91`, `NumberMazePlayBoard.tsx:246-260`). Kontrolki HTML idą w `controls` poza SVG (`MathCrosswordPlay.tsx:127-142`); pola mogą też być `<g role="button">` w SVG (Sekwencje, `SequencePlayBoard.tsx:133-141`).
- Dwukolorowa droga: `NumberMazePlayBoard.tsx:268-303` (polilinia `--primary` do pierwszej złej kratki, dalej `--destructive` z `data-wrong-tail`), `WrongCellMark` na `wrongFrom` (`:305-307`).
- Obwódka obrazka: `<rect data-ring>` z `stroke var(--primary)` i `animate-[play-fade-in_0.15s_ease-out] motion-reduce:animate-none` (`OddOneOutPlayBoard.tsx:102-116`); działa w dowolnych współrzędnych SVG.

### Strona karty

- `CodingGenerator.tsx` nie ma `playing`, `onPlay` ani `playDisabled`; przekazuje do `CardPage` `printDisabled`, `onRegenerate`, `onPrinted` (`:111-117`). Zmiana poziomu albo trybu idzie przez `change` → `applySettings` (`:44-58`), więc przy pokazanej karcie daje nową kartę (I-9).
- Wzór: `ShadowsGenerator.tsx:35` (`playing`), `:117-120` (`onPlay`, `playDisabled={view.kind !== "showing" || waitingForChild}`), `:139-147` (widok gry z kartą albo `null`, `characterSrc={bar.characterSrc}`, `onNewCard={handleGenerate}`). Przycisk „Rozwiąż na ekranie” pokazuje się, gdy strona poda `onPlay` (`src/components/CardPage.tsx:70-75`, `:197-206`).

### Rejestr, „Jak to działa” i testy

- `kodowanie` w `src/lib/cards.ts:55-62` nie ma `onScreen`. Katalog jest alfabetyczny (`cardsInCatalogOrder`, `:193`), więc „Kodowanie” wchodzi w liście kart na ekranie po „Cienie”, przed „Krzyżówka matematyczna”. Pinują to `src/lib/cards.test.ts:127-141` (lista tytułów) i `:144-148` („Rozwiąż na ekranie” w `description`) oraz `tests/e2e/how-it-works.spec.ts:226` (lista w tekście). `src/pages/how-it-works.astro` czyta listę z `cardsOnScreen()` (`cards.ts:219`), bez listy w kodzie.
- Testy reguł: `node:test` z `void describe` / `void test` i nagłówkiem „Provenance”; karty ze stałych (`number-maze/play.test.ts`) albo z generatora z ziarnem (`sudoku/play.test.ts`, `mulberry32`). Nowy `src/lib/coding/play.test.ts` musi wejść do skryptu `test` w `package.json:12`; `src/lib/test-script.test.ts:33-37` wywala nieuwzględniony plik.
- E2E: para spec na kartę, reguły (`tests/e2e/number-maze-on-screen.spec.ts`, tylko projekt `chromium`, odpowiedź z `data-answer`, brak tekstu w widoku, „Gra trwa. Wyjść?”, brak druku widoku) i układ (`number-maze-on-screen-layout.spec.ts`, każdy projekt, `phone-360` także w poziomie 780×360, wszystko w oknie bez przewijania). Projekty: `chromium`, `phone-360`, `pixel-7`, `tablet-768`, `iphone-13` tylko poza Windows albo z `E2E_WEBKIT=1` (`playwright.config.ts:39-54`).
- Stryker: zakres `on-screen-coding` zakłada S-71 (`context/foundation/roadmap.md:281-292`), wzór `stryker/on-screen-sudoku.config.json`; S-68 go nie dodaje.

## Code References

- `src/lib/coding/card.ts:17-29` — `CodingCard`; `:57` `groupSteps`; `:73` `walk` (bez zatrzymania)
- `src/lib/coding/search.ts:12` `step`, `:21` `isFree`
- `src/lib/coding/levels.ts:37-103` — poziomy (`exampleCells`, `grouped`, `maxAnswers`)
- `src/lib/coding/layout.ts:76`, `:99` — polecenia pól i pola przykładu
- `src/lib/sudoku/play.ts:60-91` — stempel i „pole, potem symbol”
- `src/lib/sequence/play.ts:152` — liczba tylko w zaznaczone pole
- `src/lib/odd-one-out/play.ts:46`, `:101-119` — wybór obrazka i sprawdzenie
- `src/lib/number-maze/play.ts:213-228` — `wrongFrom`, `wrongTail`
- `src/components/PlayShell.tsx:181-182`, `:204-217` — układ pion / szeroko, kolumna kontrolek
- `src/components/PlayControls.tsx:7-49`, `:52-80` — `PaletteButton`, `RoundButton`
- `src/components/DigitKeypad.tsx:14-27`, `:103-104` — przestawienie przycisków szeroko
- `src/components/SequencePlay.tsx:233-240` — ✓ w pasku liczb szeroko
- `src/components/WrongCellMark.tsx:4`, `:11` — wstrząs i ramka złego pola
- `src/components/NumberMazePlayBoard.tsx:268-307` — droga dobra / bordowa
- `src/components/OddOneOutPlayBoard.tsx:102-116` — obwódka obrazka
- `src/components/CodingSheet.tsx:50-145`, `:216-233` — lokalne `Arrow`, `Flag`, `Picture`, start
- `src/components/CodingGenerator.tsx:44-58`, `:111-117` — zmiana ustawień, props `CardPage`
- `src/components/ShadowsGenerator.tsx:35`, `:117-120`, `:139-147` — wzór podłączenia gry
- `src/lib/cards.ts:55-62`, `:193`, `:219`; `src/lib/cards.test.ts:127-148`; `tests/e2e/how-it-works.spec.ts:226`
- `package.json:12`, `src/lib/test-script.test.ts:33-37` — lista plików testów
- `src/hooks/useCardSettings.ts:43,59` — debounce; jedyny timer znaleziony grepem w `src` poza testami

## Architecture Insights

- Reguły są czyste i testowane osobno, widok trzyma stan i podaje planszę, kontrolki i ✓ powłoce. Chodzenie postaci pasuje do tego podziału, gdy `checkPlay` liczy cały wynik naraz (kroki drogi dziecka, krok zatrzymania, pole z ramką, pierwszy zły krok), a widok tylko odtwarza go w czasie. Wtedy reguły, testy i przyszły Stryker (S-71) nie zależą od zegara.
- Każda karta kopiuje logikę stempla. Kodowanie dokłada drugi rodzaj symbolu (liczba) i przejście zaznaczenia; wspólny pomocnik byłby nowym kodem, nie wydzieleniem.
- Animacje gier zakładają, że stan spoczynkowy elementu jest stanem końcowym (`global.css:224-225`). Chodzenie z timerem łamie to założenie, jeśli przy `prefers-reduced-motion` nie pokaże od razu stanu końcowego.

## Historical Context (from prior changes)

- `context/archive/2026-12-14-number-maze-on-screen/plan.md` — trzy fazy: reguły z testami (`:43`), widok, przycisk, `onScreen` i e2e przepływu (`:96`), e2e układu, usunięcie makiety, słownik i roadmapa (`:159`). Makietę usunął commit f4c0c787 w ostatniej fazie; `mockup.mts` zostaje w folderze zmiany.
- `context/archive/2026-12-14-math-crossword-on-screen/plan.md` — trzy fazy (`:46`, `:109`, `:172`); stąd `DigitKeypad` z przestawieniem szeroko.
- `context/archive/2026-12-14-clock-connect-on-screen/` — gra tylko w jednym trybie i zdanie z trybem w `description` (`cards.ts`, wpis zegara); kodowanie ma grę w obu trybach, więc zdanie trybu nie jest potrzebne.
- `context/archive/2026-11-17-coding-card/` — nic o grze na ekranie.
- `context/changes/coding-on-screen/mockup-decisions.md` — decyzje z makiety i pomiary (Poziom 4: w pionie 360×740 mieści się, w poziomie 740×360 nie przy 9 i więcej polach w 10 z 15 prób).

## Related Research

- `context/archive/2026-12-14-number-maze-on-screen/research.md`
- `context/archive/2026-12-14-math-crossword-on-screen/research.md`

## Open Questions

1. ~~**Poziom 4: meta inną drogą.**~~ Rozstrzygnięte 2026-12-16 przez użytkowniczkę: to złe sprawdzenie. Na Poziomie 4 dziecko wpisuje liczby, więc tą samą liczbą pól może dojść do mety dłuższą drogą niż jedyna najkrótsza droga karty (`codingProblems`, `card.ts:118-119`); polecenie mówi „najkrótszą”. Postać przechodzi wszystkie pola, droga za nią jest bordowa od pierwszego kroku poza drogą karty, ramkę dostaje pierwsze pole różne od karty i nie ma pochwały. Reguła jest w US-50. Dla planu: `checkPlay` nie może uznać „postać na mecie” za dobre rozwiązanie; porównuje pola z `groupSteps(card.path)`.
2. **Układ Poziomu 4 w poziomie.** Do wyboru w planie: liczby 1–9 jako siatka 3 × 3 obok strzałek (jak `DigitKeypad`), pola odpowiedzi w SVG planszy z `boardAspect` liczącym je, ✓ w rzędzie palety (jak Sekwencje). Test układu jak `number-maze-on-screen-layout.spec.ts` na `phone-360` w poziomie rozstrzyga.
3. **Chodzenie i ograniczenie ruchu.** Tempo kroku (makieta: 320 ms) i co przy `prefers-reduced-motion`: od razu stan końcowy (droga, postać na miejscu zatrzymania, ramka) — zgodnie z zasadą z `global.css:224-225`.
4. **Klawiatura.** W sudoku strzałki klawiatury przesuwają kursor (`sudoku/play.ts:114-124`); w kodowaniu strzałka jest też symbolem. Plan wybiera mapowanie klawiszy (np. kursor strzałkami, wstawianie innymi klawiszami albo odwrotnie).
5. **Rysunki karty.** Wyeksportować `Arrow`, `Flag`, `Picture` i start z `CodingSheet.tsx` (albo przenieść do wspólnego pliku), żeby plansza gry i druk rysowały to samo.
