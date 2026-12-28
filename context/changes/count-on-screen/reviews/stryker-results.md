# Stryker: „Policz” na ekranie (S-80)

## Reguły gry (`count/play.ts`)

Powtórzenie: `npm run mutate:on-screen-count -- --timeoutMS 30000` (config `stryker/on-screen-count.config.json`; ok. 9 min bez dłuższego limitu, 18 min z nim na obciążonym komputerze).

| Przebieg                       | Wynik  | Ubite | Ocalałe |
| ------------------------------ | ------ | ----- | ------- |
| 1 (2026-12-28)                 | 93,89% | 292   | 19      |
| 2 (po 1 teście i 4 asercjach)  | 97,43% | 303   | 8       |
| 3 (po asercji o kropce w polu) | 97,75% | 304   | 7       |

„Ubite” zawierają mutanty zakończone limitem czasu: 21 w przebiegu 1, 15 w przebiegu 2. W przebiegu 2 limit wynosił 30 s, a wszystkie 15 dotyczy kropek i zapętla test, który stawia je aż do zapełnienia pola, więc to prawdziwe wykrycia. Przebieg 3 jest policzony z przebiegu zawężonego do linii 133. Kod reguł się nie zmieniał.

Dopisane w `src/lib/count/play.test.ts`:

- Nowy test „only a group shown with a number waits to be started over”: puste pole ma kursor, a nie szare tło liczby do zastąpienia; stuknięcie pola, w którym dziecko właśnie pisze, nie każe zacząć liczby od nowa; rozwiązana karta nie ma szarego pola.
- „dalej leads to the next group…”: `canGoOn` jest prawdą, gdy jest dokąd iść. Wcześniej test sprawdzał tylko fałsz, więc stale wyłączony klawisz „dalej” by przeszedł.
- „digits, Backspace, the arrows and Enter…”: strzałka w lewo wraca do poprzedniej grupy, Delete kasuje jak Backspace, a przy „Zakreśl liczbę” Backspace nie kasuje wybranej liczby (3 asercje).
- „however the dots are scattered…”: żadna kropka nie staje poza polem, także gdy pole się zapełnia.

Ocalałe 7, przejrzane pojedynczo, bez asercji (nie dają błędu widocznego dla dziecka):

- `play.ts:63` (`leadingZero: ""` zamiast `"replaced"`): `acceptsDigit` nie wpuszcza zera na początek, więc samego „0” nigdy nie ma w polu (równoważny).
- `play.ts:79` (`dirty: false` na starcie): ✓ wymaga odpowiedzi w każdej grupie, a pierwsza i tak ustawia `dirty` (równoważny).
- `play.ts:81` (niepusta lista `wrong` na starcie): napis Strykera nie jest numerem żadnej grupy (równoważny).
- `play.ts:96` (`replace` także przy „Zakreśl liczbę”): widok czyta `replace` tylko przy wpisywaniu (równoważny dla dziecka).
- `play.ts:133` (dwa miejsca mniej przy dalszym brzegu pola): samo miejsce przy brzegu zostaje, więc zastępcza kropka może stanąć najwyżej o ok. 2 jednostki dalej, i to tylko w ciasnym rogu.
- `play.ts:153` i `166` (`<=` zamiast `<`): różnica tylko przy dokładnie równej odległości, gdzie oba wybory są dobre.

Przy okazji: pierwsza próba przebiegu 2 przerwała się, bo Stryker kopiuje cały katalog projektu razem z `.claude/worktrees`, a w jednym z nich trwał build. Ta konfiguracja pomija `.claude` (`ignorePatterns`); pozostałe zakresy nadal go kopiują.
