# Research: „Od najmniejszego” na ekranie (S-63)

Pytanie: co istnieje i co trzeba dołożyć, żeby dziecko rozwiązało kartę „Od najmniejszego” w widoku gry (US-46, FR-056). Wzory: `context/archive/2026-12-02-compare-on-screen/` (S-61) i `context/changes/odd-one-out-on-screen/` (S-62, scalone w #542). Stan: `origin/main` af8d30a0 (HEAD tego worktree), PRD v8 i S-63 w roadmapie są w drzewie. Badany zakres: `src/components/Play*.tsx`, `OddOneOutPlay*.tsx`, `SizeOrder*.tsx`, `src/lib/size-order/*`, `src/lib/odd-one-out/{play,layout}.ts`, `src/lib/cards.ts`, `tests/e2e/odd-one-out-on-screen*.spec.ts`; ścieżki równoległe: S-64 (PR #544 otwarty, branch `sequences-on-screen`), S-66 (brak w `main` i wśród otwartych PR; `grep onScreen src` nic nie zwraca).

## Co jest gotowe (obserwacje)

- Wspólna powłoka: `PlayShell.tsx` (historia, okienko „Gra trwa. Wyjść?”, pochwała, przycisk następnej karty, układ `play-wide`), `PlayControls.tsx` (`RoundButton`), `PlayPraise.tsx`, `PlayLeaveDialog.tsx`. Props: `board`, `boardAspect`, `controls` (może być `null`), `action`, `onGameKey`, `contentProps`, `closed`, `inProgress`, `praise` (`PlayShell.tsx:42-85`). Wzorzec użycia z `controls={null}`: `OddOneOutPlay.tsx` (cały plik).
- Integracja na stronie: `OddOneOutGenerator.tsx:43,120-146` — stan `playing`, `onPlay` i `playDisabled={view.kind !== "showing" || waitingForChild}` do `CardPage`, widok po `CardPage` w fragmencie, `onNewCard={handleGenerate}`. `SizeOrderGenerator.tsx` tego nie ma; zwraca bezpośrednio `<CardPage>` (bez fragmentu), więc trzeba go opakować.
- Reguły jako czyste funkcje na niezmiennym stanie: `src/lib/odd-one-out/play.ts` (`startPlay`, `tapPicture`, `canCheck`, `checkPlay`, `playInProgress`, `pressKey`) z testami. `WrongRowMark.tsx` jest ogólny (x, y, width, height w jednostkach planszy).
- Odpowiedź karty jest w danych: `answerOf(row)` (`src/lib/size-order/card.ts:14`) daje dla każdego obrazka rzędu jego miejsce od najmniejszego (1, 2, 3…). Sprawdzenie to porównanie miejsc, bez solvera; jedną odpowiedź w rzędzie gwarantuje konstrukcja karty (US-37: wszystkie wielkości różne).
- Karta: `SizeOrderCard { levelId, rows: SizeRow[] }`, `SizeRow { picture, heights, crayon }` (`types.ts`). Karta **nie zawiera `colors`** (inaczej niż `OddOneOutCard`): kolory są czystą dekoracją i nie wchodzą do klucza treści (`sizeOrderSpec.contentKey = settings.level`, `engine.ts`), więc ich przełączenie nie układa nowej karty (`SizeOrderGenerator.handleColorsChange` tylko zapamiętuje wybór). Widok gry musi więc dostać `colors` z ustawień strony jako prop w chwili otwarcia (wartość `memory.settings.colors`); paska w widoku nie ma, więc zmienić się w trakcie gry nie może.
- Klucz karty do restartu gry: nie jest polem karty; `view.verified.key` (jak `cardKey` przekazywany do `SizeOrderSheet`).
- Poziomy (`levels.ts`): łatwy 3 obrazki × 4 rzędy, średni 4 × 4, trudny 5 × 5. Najgęściej: 5 rzędów × 5 obrazków.
- Rysowanie obrazków (ikona, kształt sudoku, rysunek z „Cieni”) siedzi dziś **prywatnie** w `SizeOrderSheet.tsx` (`Figure`, `IconPicture`, `DrawingPicture`, gałąź kształtu w JSX). Widok gry potrzebuje tego samego, więc trzeba to wydzielić do wspólnego komponentu (np. `SizeOrderPicture.tsx`) i użyć w arkuszu i w planszy, bez kopiowania (zasada z briefu). Plik `SizeOrderSheet.tsx` nie jest w zakresie S-64 ani S-66.
- Geometria: `pictureAspect` i `rowTallestMm(picture, geometry)` (`layout.ts`) przyjmują `SizeOrderGeometry { areaTop, rowHeight, slotWidth, tallest }` i liczą tylko z `tallest` i `slotWidth` (plus `SIZE_ORDER_SHEET.slotShare`), więc plansza gry może podać własną geometrię w jednostkach planszy i dostać wysokość najwyższego obrazka rzędu (szeroka ikona zmniejsza cały rząd, jedna skala, wspólna linia dolna — dokładnie jak na papierze). `layoutSizeOrderSheet` zależy od paska polecenia i stron A4, więc dla gry się nie nadaje.
- Kropki: `groupOffsets(count)` w `src/lib/odd-one-out/layout.ts:4-45` to układ oczek kostki dla 1–6 (eksportowany); nadaje się do pola odpowiedzi (miejsca 1–5 na trudnym) i daje rozpoznawalne grupy zamiast rzędu drobnych kropek.
- Opis karty w „Jak to działa”: `src/lib/cards.ts` (wpis `odnajmniejszego`); wzór zdania o ekranie jest w wierszach `pieniadze` i `niepasuje`.
- Testy e2e wzorcowe: `tests/e2e/odd-one-out-on-screen.spec.ts` (przepływ) i `odd-one-out-on-screen-layout.spec.ts` (bez przewijania, pole ≥ 56 px, na projektach Chromium i `phone-360` w poziomie).
- Słownik (`context/domain/glossary.md`, sekcja „Karty na ekranie”): są „Zły rząd”, „Wybrany obrazek”, „Obwódka”; brak pojęć „miejsce” i „kropki miejsca”.

## Różnice względem S-62

1. **Odpowiedź to kolejność, nie wybór jednego pola.** Stan na rząd to lista stuknięć w kolejności (`taken[row]: number[]`, indeksy obrazków). Miejsce obrazka = pozycja w liście + 1. To samo rozwiązuje cofanie: stuknięcie ponumerowanego obrazka obcina listę od niego w górę („zdejmuje jego numer i wszystkie wyższe”). Rząd jest pełny, gdy lista ma `itemCount` elementów; ✓ wymaga pełnych wszystkich rzędów (US-46).
2. Sprawdzenie: rząd jest dobry, gdy dla każdego obrazka jego miejsce równa się `answerOf(row)[i]`. Zły rząd → `WrongRowMark` (wariant startowy, PRD Open Questions 23), bez ujawniania dobrej kolejności; zmiana w rzędzie zdejmuje go z `wrong` i ustawia `dirty` (jak S-62).
3. **Plansza ma dwa elementy na pole**: obrazek (jak na papierze, w jednej skali na wspólnej linii dolnej) i pole odpowiedzi pod nim z kropkami zamiast cyfry (dziecko nie pisze, PRD). Pole stuknięcia to cały slot (obrazek + pole odpowiedzi) — szerokość slotu i wysokość rzędu muszą dać ≥ 56 px.
4. **Kolory**: z prop `colors` jak w arkuszu (kredka rzędu, `var(--symmetry-<crayon>)`; rysunek z „Cieni” w kolorze albo jako czarny cień). Nowej karty nie układają (US-38).
5. Brak palety: `controls = null`, `action` = ✓ (`RoundButton`), jak S-62.
6. Klawiatura (PRD US-46 jej nie wymaga): do zdecydowania w planie; wersja minimalna = strzałki ruszają kursor po obrazkach, Spacja stuka obrazek pod kursorem, Backspace/Delete cofa ostatnie miejsce w rzędzie kursora, Enter sprawdza. `GAME_KEYS` pokrywa strzałki, Backspace, Delete, Enter; Spację karta obsługuje sama (`event.preventDefault()` jak dla cyfr w `OddOneOutPlay`). Kursor nie jest rysowany w S-62; ta sama decyzja tu byłaby spójna.

## Układ: ryzyko 56 px (do zmierzenia w e2e układu)

W S-62 pole 34 jednostki dawało 58 px na rząd na `phone-360` w poziomie, a w S-61 pole 40 dało 55,9 px i trzeba było je zbić do 43 (review F1). Tu najciaśniej jest na trudnym (5 × 5): w poziomie telefonu wysokość widoku ≈ 336 px daje ≈ 67 px na rząd, a szerokość slotu zależy od proporcji komórki. Slot musi być co najmniej tak szeroki jak wysoki, żeby oba wymiary pola były ≥ 56 px, więc komórka powinna być kwadratowa albo szersza niż wysoka (np. 44 × 44). Najwyższy obrazek mieści się w wysokości komórki minus pole odpowiedzi; przy 67 px i polu odpowiedzi ~22 px zostaje ~40 px na rysunek, mniej niż na papierze, ale przy `slotShare` 0,85 i szerokich ikonach rząd i tak się zmniejsza. Czy najmniejszy obrazek (0,55 × najwyższy na trudnym) jest jeszcze rozróżnialny, sprawdzi zrzut ekranu na `phone-360`. Granica 2 mm (`minStepMm`) dotyczy papieru i jest już egzekwowana przy generowaniu karty (`step-too-small-mm`), a ekran ma te same proporcje wysokości w rzędzie.

## Rozstrzygnięcia z PRD i briefu (nie do ponownego otwierania)

- Zły wynik: oznaczenie złych rzędów bez dobrej odpowiedzi (wariant startowy; OQ 23 czeka na test z dzieckiem).
- Bez „Pokaż rozwiązanie”, bez tekstu poza okienkiem wyjścia, bez zapisu, bez palety, bez cyfr w polu odpowiedzi (kropki).
- Poza zakresem: tag/chip `onScreen` i wiersz „Karty na ekranie” (S-66), Stryker (S-59), inne karty.
- Zdanie o ekranie w wierszu `odnajmniejszego` w `cards.ts`: wspólny plik z S-66 (flaga `onScreen`) i S-64; według briefu robimy je w kroku po scaleniu S-66 albo jako osobny, jednowierszowy krok na końcu (konflikt łatwy do rozwiązania, ale to jedyny wspólny plik poza roadmapą i słownikiem).

## Luki

- Czy zły wynik oznaczony `WrongRowMark` na rzędzie 3–5 obrazków zdradza zawężenie — to OQ 23, nie tego kawałka.
- Rzeczywista czytelność najmniejszych obrazków (trudny, telefon w poziomie) i kropek w polu odpowiedzi — dopiero zrzut ekranu i e2e układu.
- Wyśrodkowanie obrazków rastrowych („Cienie”) przez `PictureInField` w skali gry — sprawdzić na planszy; nowego kodu rysującego tu nie ma.
