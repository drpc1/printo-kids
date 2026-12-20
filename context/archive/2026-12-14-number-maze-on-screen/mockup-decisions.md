# Decyzje z makiety drogi „Labiryntu liczbowego” (2026-12-14)

Makieta: `public/mockup-number-maze.html` (PR #629, usunięta z `public/` w fazie 3), generowana skryptem `mockup.mts` z prawdziwych kart generatora, 20 na poziom. Rozstrzyga PRD Open Questions 31. Reguły w obowiązującym brzmieniu stoją w PRD US-51; tu zostaje historia wyboru. Użytkowniczka sprawdziła makietę na telefonie na Poziomie 6.

## Wybrane

| Pytanie                 | Decyzja                                                                                                                                                               | Dlaczego                                                                                                                   |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Stuknięcia              | Kratka obok końca drogi (bez skosów) przedłuża drogę, wcześniejsza kratka drogi ucina ją do siebie, inna kratka nic nie robi; droga kończy się na mecie               | Wartości startowe z PRD potwierdzone; ucinanie pozwala poprawić drogę bez gumki.                                           |
| Złe sprawdzenie         | Wariant C: bordowa ramka na pierwszej kratce poza dobrą drogą, a droga od tej kratki do mety staje się bordowa                                                        | Jedno miejsce do poprawy i widać, która część drogi jest do wymiany; dobra droga dalej nie jest pokazana.                  |
| Prowadzenie palcem      | Działa obok stuknięć: palec położony na drodze (albo na kratce, którą stuknięcie przedłuża) dokłada kolejne sąsiednie kratki, a cofnięty po drodze ją ucina           | Szybsze na dużych poziomach i naturalne dla dziecka jak ołówek; stuknięcia zostają dla małych rąk.                         |
| Trafienie w małą kratkę | Z zapasem: stuknięcie do 1,5 kratki od środka końca drogi, które nie trafia w kratkę drogi ani w wolną kratkę obok końca, trafia w najbliższą wolną kratkę obok końca | Kratka Poziomu 4 to 42 px w pionie i 38 px w poziomie na telefonie 360 px, poniżej 56 px; zapas daje palcowi większe pole. |
| Wygląd drogi            | Gruba, półprzezroczysta linia w kolorze akcentu przez środki kratek pod liczbami i blade tło akcentu w kratkach drogi; pulsujące kółko na końcu drogi                 | Liczby pod linią zostają czytelne, a tło pokazuje drogę także na małych kratkach.                                          |
| Start i meta            | Grube ramki jak na papierze i napisy „Start” nad kratką i „Meta” pod nią                                                                                              | Napisy są częścią karty z papieru, nie poleceniem; dziecko zna je z kartki (jak kółko „Start” w kodowaniu).                |
| Makieta                 | Usunięta z `public/` w implementacji; `mockup.mts` trafia do archiwum zmiany                                                                                          | Nic tymczasowego na prod.                                                                                                  |

## Odrzucone

- Wariant A (sama ramka na pierwszej złej kratce): mniej widać, że reszta drogi też jest do wymiany.
- Wariant B (ramka na każdej kratce, której liczba nie jest następną po poprzedniej): przy zgubionej drodze zaznacza prawie wszystko (27 kratek na jednej próbie Poziomu 4).
- Same stuknięcia, bez prowadzenia palcem.
- Trafienie dokładnie w kratkę pod palcem: za mało przy kratce 38–48 px.
- Sama linia bez tła kratek; same ramki startu i mety bez napisów.
- Liczby z jasną obwódką na nieprzezroczystej linii: obwódka cięła linię na kreski.

## Pomiary z makiety (przeglądarka, emulacja)

| Poziom         | Telefon w pionie 360×740 | Telefon w poziomie 740×360 |
| -------------- | ------------------------ | -------------------------- |
| Poziom 4 (8×9) | 42 px                    | 38 px                      |
| Poziom 6 (7×8) | 48 px                    | ok. 43 px (z proporcji)    |

Plansza mieści się bez przewijania. Poziom 4 nie był sprawdzony na prawdziwym telefonie; zapas przy końcu drogi i prowadzenie palcem mają to wyrównać, a test na stagingu przed wydaniem potwierdza.
