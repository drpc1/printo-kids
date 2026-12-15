---
date: 2026-12-14T23:04:14+01:00
researcher: Claude (Opus 5.5)
git_commit: d5e4782f
branch: claude/number-maze-on-screen
repository: drpc1/printo-kids
topic: "Jak dodać widok gry „Labiryntu liczbowego” (US-51) na wzór „Cieni”"
tags: [research, number-maze, on-screen, PlayShell, play.ts, e2e]
status: complete
last_updated: 2026-12-14
last_updated_by: Claude (Opus 5.5)
---

# Research: widok gry „Labiryntu liczbowego” na ekranie (S-69)

## Research Question

Jak dodać widok gry „Labiryntu liczbowego” (PRD US-51, decyzje w `mockup-decisions.md`) na wzór „Cieni”: gdzie leżą reguły gry, powłoka widoku, przycisk na stronie karty, znacznik `onScreen` i zdanie „Jak to działa”, oraz jak są zbudowane testy `play.test.ts` i e2e.

## Summary

Każda karta na ekranie ma trzy części: czyste reguły w `src/lib/<karta>/play.ts` (stan niezmienny, `startPlay`, akcje, `canCheck`, `checkPlay`, `playInProgress`, `pressKey`), widok `<Karta>Play.tsx`, który trzyma stan i podaje planszę, panel i ✓ do wspólnej `PlayShell`, oraz planszę `<Karta>PlayBoard.tsx` (jeden SVG skalowany do miejsca, z atrybutami `data-*` dla e2e). Strona karty dodaje stan `playing`, przekazuje `onPlay` i `playDisabled` do `CardPage` i montuje widok gry (wzór: `ShadowsGenerator.tsx:117-147`). Znacznik `onScreen: true` i zdanie z „Rozwiąż na ekranie” w `description` w `src/lib/cards.ts` pinuje `src/lib/cards.test.ts:127-138`; strona „Jak to działa” czyta oba z rejestru. Dla „Labiryntu liczbowego” nowa jest mechanika drogi (przedłużanie, ucinanie, stuknięcie z zapasem, prowadzenie palcem) i zła droga; wzór przeciągania z przechwyceniem wskaźnika jest w `SizeOrderPlayBoard.tsx`.

## Detailed Findings

### Reguły gry (`play.ts`)

- `src/lib/shadows/play.ts:21-46`: stan `ShadowsPlayState` (readonly pola, `dirty`, `solved`, `wrong`) i `startPlay(card)`; akcje zwracają nowy stan albo ten sam obiekt, gdy nic się nie zmienia (`setLink`, `:73-89`).
- `:148-171` `pressKey`: Enter sprawdza, gdy `canCheck`; strzałki, spacja, Backspace/Delete.
- `:174-190` `canCheck` (`!solved && dirty && pełna karta`) i `checkPlay` (zły → `dirty: false`, `wrong`; dobry → `solved: true`).
- `:192-194` `playInProgress`: coś wstawione i nie rozwiązane; tylko wtedy wyjście pyta („Gra trwa. Wyjść?”).
- Dla labiryntu liczbowego karta ma `values` i `path` (`src/lib/number-maze/card.ts:4-10`), indeks kratki `row * cols + col`, a `neighbours(cell, cols, rows)` (`:27-37`) daje sąsiadów bez skosów. Wymiary i krok są w poziomie (`src/lib/number-maze/levels.ts`, `numberMazeLevelById`). Stan gry potrzebuje więc tylko drogi dziecka (`number[]` od startu `0`), `dirty`, `solved` i początku złej drogi.

### Powłoka widoku gry

- `src/components/PlayShell.tsx:19-31`: wyjście przez historię, pytanie przy grze w toku, jeden montaż na otwarcie (rodzic odmontowuje po `onClose`).
- `:11` `GAME_KEYS` = strzałki, Backspace, Delete, Enter; karta dostaje je w `onGameKey`.
- `:177-181` treść ma `touch-manipulation`; plansza z przeciąganiem musi sama dać `touch-none` (jak `SizeOrderPlayBoard.tsx:169`), żeby palec nie przewijał.
- `:193-201` pole planszy ma `[container-type:size]` i w szerokim układzie `aspect-(--board-aspect)`; karta podaje `boardAspect` (wzór `shadowsBoardAspect`, `ShadowsPlayBoard.tsx:31-33`).
- `ShadowsPlay.tsx:42-48`: nowa karta (inny klucz) zaczyna nową grę; `:50-71` przy `card === null` powłoka zostaje zamontowana z `closed`.

### Plansza i wskaźnik

- `ShadowsPlayBoard.tsx:47-54` `boardPoint`: punkt stuknięcia w jednostkach planszy przez `getScreenCTM().inverse()`; ten sam sposób wystarczy do „stuknięcia z zapasem” i do kratki pod palcem.
- „Cienie” używają `onClick` na polach (`:221-229`); przeciąganie w „Od najmniejszego” używa `onPointerDown` na elemencie, `setPointerCapture` na SVG i `onPointerMove`/`onPointerUp`/`onPointerCancel` na SVG (`SizeOrderPlayBoard.tsx:107-169`). Labirynt potrzebuje pointer events (stuknięcie i prowadzenie jednym mechanizmem), nie `onClick`.
- E2E czytają odpowiedź z atrybutów planszy (`data-answer` w „Cieniach”, `ShadowsPlayBoard.tsx:216`, czytane w `tests/e2e/shadows-on-screen.spec.ts:43-48`); widok jej nie pokazuje. Dla labiryntu odpowiednikiem jest pozycja kratki na drodze karty.
- Liczby na papierze: `NumberMazeSheet.tsx:11` `FONT = "ui-sans-serif, system-ui, sans-serif"`, pogrubione; wielkości z `NUMBER_MAZE_SHEET.digitShare` / `wideDigitShare` (`src/lib/number-maze/sheet.ts`).

### Strona karty

- `ShadowsGenerator.tsx:117-121` przekazuje `onPlay` (ustawia `playing`) i `playDisabled={view.kind !== "showing" || waitingForChild}`; `:139-147` montuje `ShadowsPlay` z kartą tylko przy `view.kind === "showing"`, `characterSrc={bar.characterSrc}`, `onNewCard={handleGenerate}`.
- `CardPage.tsx:70-75` opisuje `onPlay` / `playDisabled`; przycisk „Rozwiąż na ekranie” jest w `:197-206` i pojawia się tylko, gdy strona poda `onPlay`.
- `NumberMazeGenerator.tsx` nie ma dziś `onPlay` ani `playing` (cały plik, 119 linii).

### Rejestr kart i „Jak to działa”

- `src/lib/cards.ts:23-30`: `onScreen?: true` i `description` (2–3 zdania dla „Jak to działa”). Wpis `liczby` jest w `:101-109`, bez `onScreen`.
- `src/lib/cards.test.ts:127-132` pinuje listę tytułów kart na ekranie w kolejności katalogu: dziś `["Cienie", "Kto ma więcej", "Który nie pasuje", "Od najmniejszego", "Sekwencje", "Sudoku"]`; „Labirynt liczbowy” wchodzi między „Który nie pasuje” a „Od najmniejszego”. `:134-138` wymaga słów „Rozwiąż na ekranie” w `description` każdej karty na ekranie.
- `src/pages/how-it-works.astro:9,16` wypisuje tytuły kart na ekranie z `cardsOnScreen()`; `tests/e2e/how-it-works.spec.ts:217-223` sprawdza wiersz „Karty na ekranie”.

### Testy

- `npm test` uruchamia jawną listę plików w `package.json` (skrypt `test`); nowy `src/lib/number-maze/play.test.ts` trzeba dopisać do tej listy. Styl: `node:test` + `node:assert/strict`, mała karta w stałej, pomocnik stuknięć przez `reduce` (`src/lib/shadows/play.test.ts:1-40`).
- E2E są w `tests/e2e/`: przepływ na projekcie `chromium` (`shadows-on-screen.spec.ts:10-12`) i układ na wszystkich projektach CI z dodatkowym widokiem w poziomie na `phone-360` (`shadows-on-screen-layout.spec.ts:89-99`). Spec układu „Cieni” wymaga pola stuknięcia co najmniej 56 px (`:16`); dla labiryntu PRD US-51 przyjmuje mniejszą kratkę, więc spec sprawdza dopasowanie bez przewijania i rozłączność ✓ i strzałki z planszą, a nie 56 px kratki.
- Stryker ma zakresy `on-screen-*` dla sześciu kart (`stryker/`); zakres `on-screen-number-maze` to osobny kawałek S-71.

### Środowisko lokalne

- `npm run dev` w tym worktree kończy się `spawn UNKNOWN` z miniflare (obserwowane 2026-12-14). Playwright buduje i uruchamia `astro preview` na `E2E_PORT` (`playwright.config.ts:8-10,58-63`); czy preview wstaje w tym worktree, nie sprawdzono.

## Code References

- `src/lib/shadows/play.ts:21-194` — wzór czystych reguł gry
- `src/components/ShadowsPlay.tsx:24-142` — wzór widoku gry na `PlayShell`
- `src/components/ShadowsPlayBoard.tsx:31-54` — proporcja planszy i punkt w jednostkach planszy
- `src/components/SizeOrderPlayBoard.tsx:107-169` — przeciąganie z przechwyceniem wskaźnika, `touch-none`
- `src/components/PlayShell.tsx:11,19-31,193-201` — klawisze gry, zasady wyjścia, pole planszy
- `src/components/ShadowsGenerator.tsx:117-147` — wpięcie przycisku i widoku gry na stronie
- `src/lib/number-maze/card.ts:4-37` — karta i sąsiedzi
- `src/lib/cards.ts:23-30,101-109` i `src/lib/cards.test.ts:127-138` — `onScreen` i jego test
- `tests/e2e/shadows-on-screen.spec.ts`, `tests/e2e/shadows-on-screen-layout.spec.ts` — wzór e2e

## Architecture Insights

- Reguły w `lib` są czyste i testowane jednostkowo; komponent tylko rysuje stan i tłumaczy wskaźnik na kratkę. Geometria planszy (rozmiar kratki, pasy napisów, zapas 1,5 kratki) jest w komponencie albo małym module obok, a decyzja „przedłuż / utnij / nic” w `play.ts`.
- „Stuknięcie z zapasem” potrzebuje punktu, nie tylko kratki; da się je trzymać w `play.ts` jako funkcję na punkcie w jednostkach kratki (kolumna, wiersz jako liczby rzeczywiste), co pozwala testować je bez DOM.
- Prowadzenie palcem to ciąg tych samych akcji na kratkach (przedłuż sąsiednią, utnij do wcześniejszej), więc nie potrzebuje osobnego stanu w `play.ts`; tylko widok pamięta, czy palec prowadzi.

## Historical Context (from prior changes)

- `context/archive/2026-12-04-shadows-on-screen/mockup-decisions.md` — kreska w kolorze akcentu, bordowy kolor złej kreski, makieta usunięta z `public/` w implementacji.
- `context/changes/number-maze-on-screen/mockup-decisions.md` — decyzje tej zmiany (wariant C, palec, zapas, tło kratek, napisy „Start”/„Meta”).

## Related Research

- `context/archive/2026-12-04-shadows-on-screen/research.md`

## Open Questions

- Czy `astro preview` (Playwright) wstaje w tym worktree mimo błędu miniflare w `npm run dev`; jeśli nie, e2e lokalnie trzeba uruchomić z innego katalogu albo zostawić CI.
- Zmiany równoległe S-67 i S-70 dopisują swoje karty do tej samej listy w `cards.test.ts:127-132` i do `package.json` `test`; przy scalaniu spodziewane drobne konflikty.
