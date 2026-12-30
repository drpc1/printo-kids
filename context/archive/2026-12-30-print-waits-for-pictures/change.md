---
change_id: print-waits-for-pictures
title: Drukuj czeka na obrazki karty
status: archived
created: 2026-12-30
updated: 2026-12-30
issue: null
archived_at: 2026-12-30T22:08:41Z
---

## Notes

Przy zrzutach do `replace-simple-icons` rząd „Który nie pasuje” był prawie pusty ok. 0,4 s po Generuj, bo pliki PNG jeszcze się wczytywały.

**Odtworzenie (2026-12-30, `main` 45ffacda).** Playwright wstrzymywał pliki `/drawings`, `/shadows` i `/money`, a test klikał Drukuj zaraz po Generuj. Na „Policz”, „Cienie”, „Od najmniejszego” i „Pieniądze” (po włączeniu kolorów) `window.print()` ruszał, gdy obrazki arkusza nie były wczytane. PDF „Cieni” zrobiony w tej chwili miał 17 KB, a po wczytaniu 365 KB.

**Rozwiązanie.** `useSheetPicturesReady` (`src/hooks/useSheetPicturesReady.ts`), wywołany raz w `CardPage`, czyta elementy `<image>` pokazanego arkusza i trzyma Drukuj wyłączone, dopóki się nie wczytają. Obejmuje więc każdą kartę, także postać przy poleceniu, bez listy obrazków w generatorach. Druk zostaje synchroniczny w kliknięciu (Safari).

- Błąd wczytania liczy się jak wczytanie: Drukuj się włącza.
- Gdy przez 10 s nie dojdzie żaden kolejny obrazek, strona przestaje czekać.
- Wczytywanie z wyprzedzeniem w generatorach zostaje: przyspiesza przełącznik kolorów i widok gry.
- Ctrl+P i druk z menu przeglądarki nie dają się wstrzymać i mogą nadal wydrukować kartę bez obrazków.
