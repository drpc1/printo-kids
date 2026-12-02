---
change_id: sudoku-used-symbols-disabled
title: Wykorzystany symbol w sudoku na ekranie jest nieaktywny
status: archived
created: 2026-12-01
updated: 2026-12-02
archived_at: 2026-12-02T13:33:13Z
---

## Notes

Decyzja 2026-12-01 po teście z dzieckiem na poziomie łatwym: w grze sudoku na ekranie symbol, którego na planszy jest już tyle, ile ma rząd, jest nieaktywny w palecie i na klawiaturze, a aktywny stempel takiego symbolu wyłącza się sam. Gumka i czyszczenie pola zwalniają symbol.

Zmiana jest już zaimplementowana bez planu (`src/lib/sudoku/play.ts`, `src/components/SudokuPlay.tsx`, `src/lib/sudoku/play.test.ts`, PRD US-43 i "Karty na ekranie", makieta `interactive-cards-sudoku`); ten folder ją tylko dokumentuje. Do zrobienia: /10x-impl-review przed PR.
