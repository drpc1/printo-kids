---
change_id: wrong-mark-destructive
title: Błąd po sprawdzeniu na kartach na ekranie: bordowa ciągła ramka
status: archived
created: 2026-12-06
updated: 2026-12-06
archived_at: 2026-12-06T17:04:59Z
---

## Notes

GH issue 558 (bug). Po złym sprawdzeniu karty na ekranie błędne pole (`WrongCellMark`: sudoku, sekwencje) lub rząd (`WrongRowMark`: Kto ma więcej, Który nie pasuje, Od najmniejszego) ma dostać ciągłą ramkę w `--destructive` zamiast przerywanej (`--foreground` / `--primary`). Puste pole sekwencji i zużyty symbol w palecie zostają kreskowane. Dobra odpowiedź nadal się nie pokazuje. Wariant startowy z US-43/US-44, PRD Open Questions 23.
