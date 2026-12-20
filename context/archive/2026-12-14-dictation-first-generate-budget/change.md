---
change_id: dictation-first-generate-budget
title: Budżet czasu pierwszego Generuj dyktanda graficznego
status: archived
created: 2026-12-14
updated: 2026-12-14
archived_at: 2026-12-14T20:54:42Z
---

## Notes

Znalezisko F3 z przeglądu implementacji gh563-lato (GitHub 563, kategoria „Lato”). Pierwsze Generuj dyktanda z kategorią „Wszystkie” na poziomie lat7 buduje katalog obrysów w `catalogFor` (`src/lib/dictation/generate.ts`) i trwa ok. 1,1 s na komputerze stacjonarnym (1099 kombinacji kształtów i wariantów); na wolnym telefonie 4–5 razy dłużej, blisko reguły PRD „generowanie do 5 s”. Każda nowa kategoria pory roku (jesień, GitHub 564) dokłada kształty. Test `src/lib/dictation/engine.test.ts` mierzy trzy poziomy łącznie w 15 s, więc nie złapie przekroczenia na jednym poziomie.

Do zrobienia: (1) budżet CPU osobno dla każdego poziomu przy kategorii „Wszystkie” (`cpuClock()`, pomiar z kilku przebiegów); (2) pomiar i, jeśli uzasadniony, tańsze budowanie katalogu (np. leniwie albo tylko dla losowanego kształtu).
