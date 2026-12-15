# Decyzje z makiety krzyżówki matematycznej na ekranie (2026-12-14)

Makieta: `public/mockup-math-crossword.html`, generowana skryptem `mockup.mts` z prawdziwych kart generatora (12 na poziom). Strona nie jest commitowana. Rozstrzyga PRD Open Questions 32. Reguły w obowiązującym brzmieniu stoją w PRD US-52; tu zostaje historia wyboru.

## Wybrane

| Pytanie                   | Decyzja                                                                                                                                                                                                    | Dlaczego                                                                                                              |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Małe kratki na telefonie  | Wariant B: każdy poziom ma grę także na telefonie; stuknięcie kratki mniejszej niż ok. 40 px przybliża planszę wokół niej do ok. 48 px, palec przesuwa, dwa palce przybliżają, lupa wraca do całej planszy | Dziecko gra każdy poziom na urządzeniu, które ma pod ręką; rodzic nie musi wiedzieć, że wyższy poziom wymaga tabletu. |
| Układ klawiatury cyfr     | Dwa rzędy: 1 2 3 4 5 ⌫ i 6 7 8 9 0 ↵, klawisz ok. 53 × 56 px na telefonie 360 px; w poziomie siatka 3 × 4 z boku planszy                                                                                   | Niska (ok. 120 px), zostawia planszy więcej miejsca niż siatka 3 × 4 (ok. 240 px).                                    |
| Kiedy widać klawiaturę    | Zawsze; bez zaznaczonego pola klawisze są blade i nieaktywne                                                                                                                                               | Plansza nie zmienia rozmiaru przy każdym zaznaczeniu.                                                                 |
| Koniec wpisu              | Klawisz „gotowe” (↵, bez tekstu) zdejmuje zaznaczenie; stuknięcie innego pustego pola kończy wpis i zaznacza tamto; stuknięcie zaznaczonego pola albo tła zdejmuje zaznaczenie                             | Dziecko widzi jawny koniec; pole nie przeskakuje samo w inne miejsce.                                                 |
| Pole, które ma już liczbę | Po zaznaczeniu pole jest podświetlone, pierwsza cyfra zastępuje całą liczbę; ⌫ usuwa ostatnią cyfrę                                                                                                        | Poprawka jednym stuknięciem cyfry, bez kasowania po kolei.                                                            |
| Najwyżej trzy cyfry       | Przy trzech cyfrach klawisze cyfr są nieaktywne (poza zastępowaniem); zero na początku liczby zastępuje następna cyfra                                                                                     | Liczby na karcie są do 100, więc trzecia cyfra wystarcza, a „07” nie jest liczbą do porównania.                       |
| Wygląd pól                | Pola podane, znaki i „=” na szarym tle (jak pola podane sudoku), puste pola białe; liczba dziecka w kolorze akcentu; zaznaczone pole ma ramkę akcentu i migający kursor                                    | Pole do wpisania widać od razu, a liczba dziecka różni się od podanej.                                                |
| Złe pole                  | Bordowa ramka (`--destructive`), bez dobrej liczby, jak w sudoku                                                                                                                                           | Ten sam znak błędu co na innych kartach.                                                                              |

## Odrzucone

- Gra tylko na części poziomów na telefonie (pole co najmniej 36 px: Poziomy 1–2; albo 30 px: Poziomy 1–5); wyższe poziomy na tablecie i komputerze. Rodzic musiałby rozumieć, dlaczego przycisk znika przy wyższym poziomie.
- Gra tylko na tablecie i komputerze: zabiera grę także łatwym poziomom, na których kratka ma ok. 49 px.
- Plansza bez przybliżania: kratka 26 px na Poziomach 6–7, łatwo stuknąć sąsiednią.
- Siatka 3 × 4 jak w telefonie: na telefonie w pionie zabiera planszy ok. 120 px (Poziomy 1–2: 40 px zamiast 49 px).
- Klawiatura tylko przy zaznaczonym polu: plansza skacze przy każdym zaznaczeniu.
- Klawisz „dalej” (→ do następnego pustego pola): pole zmienia się samo, dziecko traci z oczu działanie, które liczy.
- Bez klawisza końca: koniec wpisu niejawny.
- Cyfry dopisywane do liczby w polu: poprawka wymaga najpierw kasowania.
- Klawiatura systemowa (`inputmode="numeric"`): zasłania pół ekranu i różni się między iOS a Androidem (decyzja przed makietą).
- Pasek 5 liczb jak w Sekwencjach: zamieniłby liczenie w zgadywanie (decyzja przed makietą).

## Pomiary z makiety

Kratka w px przy największej karcie poziomu (13 × 17 kratek na Poziomach 6–7, 11 × 13 na 3–5, 7 × 9 na 1–2), bez przybliżenia, klawiatura w dwóch rzędach:

| Ekran                      | P1–2 | P3–5 | P6–7 |
| -------------------------- | ---- | ---- | ---- |
| Telefon w pionie 360×740   | 49   | 31   | 26   |
| Telefon w poziomie 740×360 | 38   | 26   | 20   |
| Tablet 768×1024            | 84   | 58   | 44   |

Przybliżenie włącza się więc na telefonie od Poziomu 3 (w poziomie już od Poziomu 1), a na tablecie nigdy. Progi 40 px i 48 px są startowe; potwierdza je test z dzieckiem.
