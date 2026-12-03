---
change_id: sudoku-used-symbol-not-gray
title: Wykorzystany symbol w sudoku na ekranie nie jest szary
status: impl_reviewed
created: 2026-12-02
updated: 2026-12-02
archived_at: null
---

## Notes

Test z dzieckiem (2026-12-02): symbole, które same są szare (księżyc), wyglądały na zablokowane, więc dziecko je mijało, choć były dostępne. Wykorzystany symbol nie szarzeje już, tylko staje się pustym, kreskowanym polem (bez zmniejszania, bo przycisk palety ma mieć co najmniej 56 px) z blado widocznym symbolem (`PaletteButton` w `src/components/SudokuPlay.tsx`); dostępny szary symbol zostaje na pełnym, jednolitym przycisku. Zachowanie (nieaktywny, nie da się wybrać) bez zmian, z #536.

Zmiana zrobiona bez planu; sprawdzone zrzutem 6×6 z kolorami na telefonie (390 px). Do zrobienia: /10x-impl-review przed archiwizacją, PRD US-43, FR-053 i "Karty na ekranie" zaktualizowane.
