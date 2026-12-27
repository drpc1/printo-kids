# Stryker: Zegar w trybie Odczytaj na ekranie (S-78)

## Reguły gry (`clock/read-play.ts`)

Powtórzenie: `npm run mutate:on-screen-clock -- --mutate "src/lib/clock/read-play.ts"` (config `stryker/on-screen-clock.config.json`, od tej zmiany z testem `src/lib/clock/read-play.test.ts`; ok. 6 min).

| Przebieg           | Wynik  | Ubite | Ocalałe |
| ------------------ | ------ | ----- | ------- |
| 1 (2026-12-26)     | 94,74% | 234   | 13      |
| 2 (po 2 asercjach) | 95,55% | 236   | 11      |

Ubite liczone razem z 4 mutantami zakończonymi limitem czasu. Przebieg 2 jest policzony z przebiegu zawężonego do linii 60–69 i 102–104 (12 z 14 ubitych, było 10 z 14). Kod reguł się nie zmieniał.

Dopisane asercje (`src/lib/clock/read-play.test.ts`):

- „shows the first dial with its hour selected and every field empty”: na starcie `replace` jest fałszem. Bez tego puste pole miałoby szare tło liczby do zastąpienia zamiast kursora.
- „a tap on the selected field leaves no field selected”: stuknięcie zaznaczonego pola kończy wpis. Wcześniej test sprawdzał przy tym tylko zero w minutach.

Ocalałe 11, przejrzane pojedynczo, bez asercji (nie dają błędu widocznego dla dziecka):

- `read-play.ts:44` (`leadingZero: ""` zamiast `"kept"`): `digit-entry.ts` pyta tylko o `"replaced"`, więc wynik jest taki sam (równoważny).
- `read-play.ts:58` (treść błędu `startPlay` poza Odczytaj): komunikat dla programisty, widok nie startuje gry w innym trybie.
- `read-play.ts:66` (`dirty: false` na starcie): ✓ wymaga cyfry w każdym polu, a pierwszy wpis i tak ustawia `dirty` (równoważny).
- `read-play.ts:68` (niepusta lista `wrong` na starcie): napis Strykera nie jest numerem żadnej tarczy (równoważny).
- `read-play.ts:81` (`false` w `endEntry`): bez zaznaczonego pola dopisuje wpisowi klucz `null`, którego nic nie czyta (równoważny dla dziecka).
- `read-play.ts:89` (`part !== null` w `select`): bez zaznaczonego pola nic nie czyta `replace` (równoważny).
- `read-play.ts:125` (dwa mutanty) i `126` (`acceptsDigit` po rozwiązaniu i bez zaznaczenia): rozwiązana karta nie ma zaznaczonego pola, a bez niego żadna cyfra nie przechodzi (równoważne).
- `read-play.ts:133` (`part === null` w `typeDigit`): to samo sprawdza `acceptsDigit` w drugiej części warunku (równoważny).
- `read-play.ts:234` (`replace: true` po rozwiązaniu): brak zaznaczonego pola, a nowa karta zaczyna od nowego stanu (równoważny).

### Po fazie 4 (pełna godzina, cofnięcie, strzałki tarczy)

| Przebieg       | Wynik  | Ubite | Ocalałe |
| -------------- | ------ | ----- | ------- |
| 3 (2026-12-26) | 93,42% | 298   | 21      |

Przebieg 3 jest złożony z pełnego i zawężonego do linii 100–163. W pełnym 56 mutantów z tych linii skończyło się limitem czasu, więc fragment poszedł drugi raz z `--timeoutMS 30000 --concurrency 3`: 79 ubitych, 4 ocalałe, bez limitów czasu.

Ocalałe 21, bez nowych asercji:

- 10 to lista `DIGITS` bez jednej cyfry. Pełną godzinę rozpoznaje się po tym, że nie pasuje żadna cyfra, a po „0”, „1” i „2” pasuje ich kilka, więc brak jednej niczego nie zmienia (równoważne).
- 11 to te same miejsca co wyżej (numery linii się przesunęły).
- W nowych funkcjach (`canTurn`, `turnDial`, `canErase`, `canFinish`) nic nie ocalało.

## Reguły wpisu (`play/digit-entry.ts`)

Powtórzenie: `npm run mutate:on-screen-math-crossword -- --mutate "src/lib/play/digit-entry.ts"` (ok. 2 min).

| Przebieg       | Wynik | Ubite | Ocalałe |
| -------------- | ----- | ----- | ------- |
| 1 (2026-12-26) | 100%  | 55    | 0       |
