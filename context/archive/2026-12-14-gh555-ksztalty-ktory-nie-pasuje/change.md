---
change_id: gh555-ksztalty-ktory-nie-pasuje
title: Więcej kształtów w regule kształtu „Który nie pasuje”
status: archived
created: 2026-12-14
updated: 2026-12-14
archived_at: 2026-12-14T21:38:59Z
---

## Notes

GitHub 555, ostatni punkt: wiersze „Który nie pasuje” z regułą kształtu, koloru i rozmiaru losują dziś tylko z 5 figur (`SUDOKU_SHAPES_4`).

Decyzje po makiecie (2026-12-14): reguła kształtu, koloru, rozmiaru i liczby losuje ze wszystkich 9 kształtów sudoku (`ODD_SHAPES`). Księżyc przerobiony na sierp z dwóch okręgów (okrąg 1 minus okrąg 0,85 przesunięty o 0,55; wariant G, grubość 70%, szerokość 72%), wspólny z sudoku 9×9 i „Od najmniejszego”; poprzedni (tępe rogi, 45% szerokości) odrzucony. Romb i kwadrat nie stoją w jednym wierszu (`CONFUSABLE_SHAPES`, problem `confusable-shapes`). `SHAPE_FILL`: gwiazdka 0,925, romb 0,88, księżyc 0,977, kropla 0,88. Karta „Sekwencje” ma własny księżyc i nie jest ruszana. Odrzucone warianty księżyca A, B, C, D, E, F, H, I, J: `preview-ksiezyc.png`, `moon-variants.mts`.
