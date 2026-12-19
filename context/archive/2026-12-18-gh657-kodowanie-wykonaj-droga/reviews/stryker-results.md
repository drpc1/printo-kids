# Stryker: gh657 Kodowanie (Wykonaj), droga dziecka

Data: 2026-12-19. Scope `on-screen-coding` (`stryker/on-screen-coding.config.json`), zawężony do zmienionego i sąsiedniego kodu:

```
npm run mutate:on-screen-coding -- --mutate "src/lib/coding/play.ts:161-496"
```

Wynik: 401 mutantów, 368 zabitych, 1 timeout, 32 przeżyło, wynik 92,02 %. Czas 4 min 57 s.

## Przeżywające mutanty, po kolei

| Linie    | Mutant                                                     | Werdykt                                                                                                                                                                                                                                                                                |
| -------- | ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 183 (2×) | filtr „nie odwiedzona” w `freeNext` wyłączony              | **Błąd widoczny dla dziecka**: stuknięcie z zapasem obok już przebytej kratki wybierało ją zamiast wolnej i obcinało drogę. Dodany test „a point near a cell the route has already visited…” w `play.test.ts`; po zepsuciu filtra test jest czerwony (59/60), po przywróceniu zielony. |
| 223–299  | pętle i warunki pól Zapisz (`nextEmptyField`, `setField`…) | Kod Zapisz z GitHub 659, bez zmian w tej zmianie. Poza zakresem.                                                                                                                                                                                                                       |
| 349 (2×) | `doneFields` w Zapisz zwraca 0                             | Równoważny: w Zapisz droga ma długość 1, więc pętla i tak daje 0.                                                                                                                                                                                                                      |
| 372      | regex klawisza 1–9 bez kotwicy                             | Kod Zapisz (klawisze liczb), poza zakresem.                                                                                                                                                                                                                                            |
| 381, 388 | Backspace i stempel w Zapisz                               | Kod Zapisz, poza zakresem.                                                                                                                                                                                                                                                             |
| 438–441  | `checkWrite` (porównanie pól)                              | Kod Zapisz, poza zakresem.                                                                                                                                                                                                                                                             |
| 468      | `wrong: ["Stryker was here"]` przy rozwiązanym Wykonaj     | Równoważny: Wykonaj nie czyta `wrong` (ma `wrongFrom`), a rozwiązana karta pokazuje pochwałę.                                                                                                                                                                                          |
| 473–477  | gałąź `checkPlay` dla Zapisz                               | Kod Zapisz, poza zakresem.                                                                                                                                                                                                                                                             |

Zmieniona mechanika Wykonaj (`tapRoute`, `routeTarget`, `doneFields`, `pressFollowKey`, `checkFollow`, `canCheck`, `playInProgress`) nie ma innych przeżywających mutantów.
