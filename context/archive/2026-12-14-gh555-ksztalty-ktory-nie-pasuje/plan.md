---
change_id: gh555-ksztalty-ktory-nie-pasuje
status: implemented
---

# Plan: więcej kształtów w regule kształtu „Który nie pasuje”

## Ustalenia z badania kodu

- `generate.ts` bierze `SUDOKU_SHAPES_4` (koło, kwadrat, trójkąt, serce, krzyżyk) w `shapeRow` (wspólny i inny) i w rozrzucaniu cechy „shape” (`inPairs`). Sudoku ma 9 (`SUDOKU_SHAPES`): dochodzą gwiazdka, romb, księżyc, kropla.
- `SUDOKU_SHAPES_4` jest też użyte przez sudoku 4×4 i `layout.test.ts` (test wyrównania obwiedni); tej stałej nie ruszamy, karta dostaje własną listę.
- Kolor na tej karcie jest niezależny od kształtu (`ODD_CRAYONS`, 7 kolorów), więc `sudokuShapeInk` (kolor przypisany kształtowi w sudoku) tu nie gra roli; czarny druk to obrys na białym.
- Wyrównanie wielkości: `SHAPE_FILL` w `layout.ts` (0,88 / dłuższy bok obwiedni). Pomiar nowych (`measure.mts`): gwiazdka 95,1 × 90,5 (fill 0,925), romb 70 × 100, księżyc 45 × 100, kropla 80 × 100 (fill 0,88). Test `layout.test.ts` ma sprawdzać obwiednię wszystkich kształtów karty.
- `engine.ts` `knownBad` używa koła i serca: bez zmian. `problems` (`rules.ts`) nie zna listy kształtów, nie wymaga zmian. Widok gry (`OddOneOutPlayBoard`) rysuje przez `OddOneOutPicture`, więc dziedziczy zmianę.
- Rozmiar ma rząd „rozmiar” i grupy 1–6 (kropki na kostce) w rozmiarze dużym i małym (0,5 / 0,55 / 0,6).

## Faza 1: makieta (ZATRZYMANIE do akceptacji)

`preview-ksztalty.png` (każdy kształt sam, duży i mały, kolor i czarny), `preview-grupy.png` (grupy 2–6), `preview-rzedy.png` (wiersze reguły kształtu, pary do oceny). Skrypt: `render-preview.mts`.

## Faza 2: wdrożenie (po akceptacji)

1. `ODD_ONE_OUT_SHAPES` w `src/lib/odd-one-out/` (lista zaakceptowanych kształtów, ewentualnie pary, które się nie spotykają w jednym wierszu) i użycie w `generate.ts`.
2. `SHAPE_FILL` w `layout.ts` o nowe kształty; test obwiedni na liście karty.
3. Testy: generator losuje każdy kształt, wiersze z parami wyłączonymi się nie zdarzają, `npm test`, lint, astro check, depcruise.
4. PRD (karta „Który nie pasuje”), glosariusz, `prd-index` bez zmian, test-plan jeśli wspomina 5 kształtów.
5. `/10x-impl-review` do `reviews/`, PR do `main` („ostatni punkt #555”, bez „Closes”).
