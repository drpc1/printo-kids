---
change_id: count-on-screen
title: Karta „Policz” na ekranie
status: implementing
created: 2026-12-28
updated: 2026-12-28
issue: 791
archived_at: null
---

## Notes

S-80 w `context/foundation/roadmap.md`, kamień M-9.

Wydruk próbny 1:1 i próba „Policz” z dzieckiem (S-79, faza 3) są odłożone: użytkowniczka nie ma teraz drukarki (2026-12-28). Makieta wersji na ekranie powstaje bez czekania na nie. Pytanie, czy dziecko liczy, czy zgaduje (PRD Open Questions 33), zostaje otwarte.

### Makieta, 2026-12-28

`makieta.html` jest klikalna (lista wariantów na starcie); buduje ją `makieta.mts` z `makieta-szablon.html` i kart prawdziwego generatora, a zrzuty są w `zrzuty/`. Użytkowniczka przyjęła układ 2026-12-28, z odhaczaniem i wszystkimi czterema poziomami:

1. Poziomy 1–2: jeden rząd naraz na dużym polu, u góry pasek czterech rzędów z podaną odpowiedzią. Cztery rzędy naraz, jak na kartce, dałyby na telefonie 360 px obrazki Poziomu 2 po ok. 26 px.
2. „Narysuj kropki”: stuknięcie w pustym polu stawia kropkę, stuknięcie w kropkę ją zdejmuje. „Zakreśl liczbę”: trzy duże przyciski. „Wpisz liczbę” i Poziomy 3–4: klawiatura cyfr.
3. Poziomy 3–4: całe pole naraz, pod nim pola odpowiedzi z obrazkiem rodzaju.
4. Stuknięcie w obrazek odhacza go (blednie), drugie cofa; ✓ tego nie sprawdza.

Zmierzone boki obrazków (dłuższy bok największego na karcie, px):

| Ekran                     | Poziom 1 | Poziom 2 | Poziom 3 | Poziom 4 |
| ------------------------- | -------- | -------- | -------- | -------- |
| telefon 360 × 640         | 71       | 39       | 36       | 26       |
| telefon 390 × 780         | 77       | 43       | 39       | 29       |
| telefon poziomo 740 × 360 | 64       | 35       | 32       | 24       |
| tablet 768 × 1024         | 154      | 85       | 69       | 51       |
| komputer 1280 × 720       | 152      | 84       | 75       | 55       |

Na telefonie pole stuknięcia obrazka na Poziomach 2–4 jest mniejsze niż wspólne 56 px. Dotyczy to tylko odhaczania, a przyciski odpowiedzi mają co najmniej 51 px.

### Widok gry, 2026-12-28

Polskie zdania głośnika idą za poleceniami z kartki skróconymi do jednego zdania (GitHub 793): „Postaw tyle kropek, ile jest obrazków.” i „Wybierz, ile jest obrazków.”. Francuski jest już w rejestrze, więc ma te same klucze co inne języki. Przy „Narysuj kropki” w poziomie ✓ stoi pod polem, a nie obok, żeby pole było większe. Różnice względem planu opisuje `reviews/impl-review-phase-2.md`.

### Mutacje i próba, 2026-12-28

Reguły gry są sprawdzone mutacjami (`reviews/stryker-results.md`). Sprawdzone ręcznie i przyjęte: wygląd gry zgodny z makietą, głośnik, teksty we wszystkich językach oraz gra na iPhonie w Safari, w pionie i w poziomie. Zostaje Android w Chrome (kroki w `proba.md`).

### Próba z dzieckiem, 2026-12-29

Dziecko rozwiązało kartę. Przy małych liczbach liczyło obrazki, przy większych zgadywało. Wiek, poziom, „Odpowiedź” i to, czy obrazki Poziomu 4 da się policzyć i odhaczyć palcem, nie są zapisane, więc ta część pytania 33 w PRD zostaje otwarta. Zasady gry się nie zmieniają: to jedna próba, a złe sprawdzenie i tak nie podaje dobrej liczby.
