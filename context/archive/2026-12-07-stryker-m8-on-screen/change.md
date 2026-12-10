---
change_id: stryker-m8-on-screen
title: Stryker dla gry na ekranie (S-59)
status: archived
created: 2026-12-07
updated: 2026-12-10
archived_at: 2026-12-10T22:11:56Z
---

## Notes

S-59 z roadmapy M-8. Wąskie zakresy Strykera dla logiki gry na ekranie: sprawdzenie planszy, szarzenie symboli i wstawianie na dwa sposoby w sudoku, potem porównanie odpowiedzi i warunek ✓ w "Kto ma więcej", "Który nie pasuje", "Od najmniejszego", sekwencjach i parze obrazek–cień w "Cieniach". Zaczynamy od sudoku. Zakres według ryzyk z test-plan.md, bez ścigania 100%, ocalałe mutanty przeglądane pojedynczo (AGENTS.md, "Mutation testing"). Wzór konfiguracji: stryker/sudoku.config.json.
