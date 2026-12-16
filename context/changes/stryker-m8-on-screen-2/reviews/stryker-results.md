# Stryker: gra na ekranie, część druga (S-71)

Kodowanie na ekranie (`on-screen-coding`) wejdzie po S-68, bo tej karty na ekranie jeszcze nie ma.

## Zegar, Połącz (`connect-play/play.ts`, `line-hit.ts`, `clock/play.ts`)

Powtórzenie: `npm run mutate:on-screen-clock` (config `stryker/on-screen-clock.config.json`, testy `src/lib/clock/play.test.ts`, `src/lib/shadows/play.test.ts`, `src/lib/connect-play/line-hit.test.ts`; ok. 6 min). Wspólna logika kreski (`connect-play/play.ts`) nie ma własnego testu, kryją ją testy Zegara i Cieni, dlatego zakres uruchamia oba pliki.

| Przebieg                    | Wynik  | Ubite | Ocalałe |
| --------------------------- | ------ | ----- | ------- |
| 1 (2026-12-15)              | 96,04% | 267   | 11      |
| 2 (po 3 nowych testach)     | 98,20% | 273   | 5       |
| 3 (po teście kreski, pełny) | 98,92% | 275   | 3       |

Przebieg 2 policzony z przebiegu zawężonego do `line-hit.ts` (`--mutate "src/lib/connect-play/line-hit.ts"`: 39 z 39 ubitych, było 33 z 39); `play.ts` obu plików nie zmieniał się. Przebieg 3 jest pełny, na całym zakresie (278 mutantów: `clock/play.ts` 91,67%, `connect-play/line-hit.ts` 100%, `connect-play/play.ts` 99,12%), po przeglądzie wdrożenia (F2).

Dopisane testy (`src/lib/connect-play/line-hit.test.ts`): dotyk dokładnie na promieniu nadal trafia w kreskę, stroma kreska przy kolumnie obrazków poza x 0 jest trafiana na całej długości (dotyk w środku i bliżej początku, nie w dalszej części), kreska o zerowej długości jest trafiana dotykiem przy kropce. Po przeglądzie dopisany test w `src/lib/clock/play.test.ts`: „drawing a line that is already there, after the selection moved to its dial, keeps the marks and the check as they were” (po złym ✓ zdjęcie kreski z kropki, zaznaczenie jej, przeniesienie zaznaczenia na kropkę z kreską i stuknięcie kropki, do której ta kreska już prowadzi: `wrong` zostaje, bez tego dziecko traciłoby czerwony znacznik bez zmiany kreski). `dirty` jest w tej sekwencji z konieczności już `true` (kropkę bez kreski po ✓ da się dostać tylko przez zdjęcie kreski), więc test chroni `wrong`, a nie `dirty`.

Ocalałe 3 (w przebiegu 3), przejrzane pojedynczo, bez asercji (nie dają błędu widocznego dla dziecka):

- `clock/play.ts:24` (treść błędu `startPlay` poza Połącz): komunikat to wyjątek programisty, UI nigdy nie startuje gry poza Połącz.
- `connect-play/play.ts:64` (`a !== null` w `sameDot`): `selected` jest w tym miejscu zawsze niepuste (równoważny).
- `connect-play/play.ts:91` (`to === null ? -1 : indexOf`): przy zdejmowaniu kreski `indexOf(null)` w kopii nie znajduje już innego pustego pola z `wrong` (po sprawdzeniu każde pole ma kreskę, a zdejmuje się po jednej), więc wynik taki sam (równoważny).

## Labirynt liczbowy (`number-maze/play.ts`)

Powtórzenie: `npm run mutate:on-screen-number-maze` (config `stryker/on-screen-number-maze.config.json`, test `src/lib/number-maze/play.test.ts`; ok. 2,5 min na przebieg). Oba przebiegi pełne, na całym `play.ts` (326 mutantów).

| Przebieg                | Wynik  | Ubite | Ocalałe |
| ----------------------- | ------ | ----- | ------- |
| 1 (2026-12-16)          | 81,60% | 266   | 60      |
| 2 (po 6 nowych testach) | 89,88% | 293   | 33      |

Ubite liczone razem z 2 mutantami zakończonymi limitem czasu (w tabeli Strykera osobna kolumna `timeout`).

Dopisane testy (`src/lib/number-maze/play.test.ts`):

- „a long slanted line crosses the cells in the order the line meets their borders, in all four directions” (`cellsAlong`: długa skośna linia w czterech kierunkach; szybki palec po skosie prowadzi drogę przez właściwe kratki).
- „cells above and below the board are left out” (`cellsAlong`: kratki nad i pod planszą).
- „the slack never leads to a cell of the path: the nearest free cell wins even when the path cell is nearer” (`tapTarget`: stuknięcie z zapasem nie ucina drogi, tylko wybiera wolną kratkę).
- „a point exactly 1.5 cells from the end's centre still reaches” (`tapTarget`: granica `TAP_SLACK`) i „a tie goes to the first free cell” (remis idzie do pierwszej wolnej kratki); po przeglądzie rozdzielone z jednego testu.
- „a point just off the left, top or bottom edge, out of the slack, is no cell and never a cell of another row” (`tapTarget`: palec tuż za lewą krawędzią nie trafia w ostatnią kratkę poprzedniego rzędu).
- „a first step off the card's path frames the cell after the start and the whole rest is the tail” (`wrongTail`: zły pierwszy krok, ogon bez zerowania).

Ocalałe 33, przejrzane pojedynczo, bez asercji (nie dają błędu widocznego dla dziecka):

- `play.ts:68` (`state.wrongFrom !== null &&` w `cutTo`): `path.includes(null)` jest fałszem, wynik taki sam (równoważny).
- `play.ts:79` (dwa mutanty, `cell < 0` i `cell > goalOf`): kratka poza planszą nie jest ani na drodze, ani wolnym sąsiadem końca, więc `tapCell` i tak zwraca stan (równoważne).
- `play.ts:109` (`under !== null &&`): `includes(null)` jest fałszem (równoważny).
- `play.ts:136-139` (`deltaCol`/`deltaRow` w gałęzi `stepCol`/`stepRow` równych 0, `>=` zamiast `>`, `true`/`<=` w drugiej gałęzi, 9 mutantów): przy zerowym kroku `1/0` daje `Infinity`, a dla kroku zerowego granica tej osi nie jest używana, bo `col === lastCol` albo `row === lastRow` (równoważne).
- `play.ts:149` (dwa mutanty `row === lastRow` i `col !== lastCol` w pętli `cellsAlong`): po dojściu do końcowego rzędu (kolumny) kolejna granica tej osi leży poza odcinkiem (`t > 1`), a granica drugiej osi w odcinku, więc wybór ten sam (równoważne).
- `play.ts:192` (11 mutantów i pusty blok, granica planszy w `pressKey`): strzałka poza planszą daje kratkę poza zakresem albo zawiniętą do sąsiedniego rzędu, która nie jest sąsiadem końca drogi, więc `tapCell` ją odrzuca (równoważne, o ile plansza ma co najmniej 3 kolumny, a ma 5-7).
- `play.ts:196` (dwa mutanty, `path.length > 1`): przy jednej kratce `path[-1]` jest `undefined`, a kratka nigdy nim nie jest (równoważne).
- `play.ts:229` (dwa mutanty, `wrongFrom === null`): `indexOf(null)` daje -1, wynik pusty tak samo (równoważne).
- `play.ts:233` (`index === -1 ? [] :` w dwóch mutantach: `false` i tablica `"Stryker was here"`): `wrongFrom` spoza drogi czyści `cutTo`, więc stanu z `indexOf` równym -1 nie da się osiągnąć (równoważne, obrona w głąb).

## Krzyżówka matematyczna (`math-crossword/play.ts`, `play/digit-entry.ts`, `play/board-zoom.ts`)

Powtórzenie: `npm run mutate:on-screen-math-crossword` (config `stryker/on-screen-math-crossword.config.json`, testy `src/lib/math-crossword/play.test.ts`, `src/lib/play/digit-entry.test.ts`, `src/lib/play/board-zoom.test.ts`; ok. 8 min na przebieg). Wszystkie trzy przebiegi pełne, 351 mutantów.

| Przebieg                  | Wynik  | Ubite | Ocalałe | `play.ts` | `digit-entry.ts` | `board-zoom.ts` |
| ------------------------- | ------ | ----- | ------- | --------- | ---------------- | --------------- |
| 1 (2026-12-16)            | 91,74% | 322   | 29      | 89,43%    | 100%             | 96,00%          |
| 2 (po 4 nowych testach)   | 94,87% | 333   | 18      | 93,50%    | 100%             | 97,33%          |
| 3 (po przeglądzie, pełny) | 95,44% | 335   | 16      | 94,31%    | 100%             | 97,33%          |

Dopisane testy:

- `play.test.ts`, „changing one wrong field clears only its own mark" (zmiana jednego złego pola zdejmuje tylko jego znacznik, drugi zostaje).
- `play.test.ts`, „typing the same number again changes nothing: the marks stay and the check keeps waiting" (ta sama liczba wpisana ponownie nie zdejmuje znacznika i nie włącza ✓).
- `play.test.ts`, „down goes to the field right below, not to a farther one to its right" (strzałka w dół wybiera pole w tej samej kolumnie, nie dalsze po prawej).
- `play.test.ts`, „an arrow that stays on the same field does not arm replacing" (strzałka w miejscu nie uzbraja zastępowania, następna cyfra dopisuje się do liczby).
- `play.test.ts`, „a key that only ends in a digit (F1) changes nothing and keeps replacing armed” (po przeglądzie: klawisz F1–F12 nie rozbraja zastępowania).
- Asercje dopisane do istniejących testów: `startPlay` (brak złych pól, `entryOf` pola podanego to `""`) i `fitBoard` (proporcje 2 i 0,5, nie tylko 1), „all right: solved…” (po dobrym ✓ `dirty` jest `false`; z mutantem plansza zostawałaby przybliżona podczas pochwały).

Ocalałe 16 (w przebiegu 3), przejrzane pojedynczo, bez asercji (nie dają błędu widocznego dla dziecka lub rodzica):

- `play.ts:35` (`if (true)` w `positions`): komórki bez id nie psują mapy pól (równoważny).
- `play.ts:44` i `:129` (`?? {}`): id pól karty zawsze są w mapie (równoważne).
- `play.ts:51` (`dirty: false` na starcie): puste pola i tak blokują ✓ (równoważny).
- `play.ts:64` (`true &&`): `entries[-1]` daje `""`, więc `replace` zostaje fałszem (równoważny).
- `play.ts:69` (dwa mutanty): `setSelected` jest wołane tylko z zaznaczonym polem (równoważne).
- `play.ts:70` (trzy mutanty: `solved`, `index < 0`, `&&`): rozwiązaną kartę i brak zaznaczenia odcinają wcześniej `typeDigit` i `eraseDigit` (równoważne).
- `play.ts:91` (`tapOutside` bez zaznaczenia): ta sama wartość stanu, inna tożsamość obiektu (równoważny).
- `play.ts:96` (jeden mutant, regex bez `$`): `^[0-9]` przepuszcza tylko klawisze zaczynające się cyfrą, a taki klawisz nie istnieje (równoważny). Mutant bez `^` nie jest równoważny i jest zabity: `”F1”` przechodziłby i rozbrajał zastępowanie.
- `play.ts:165` (`blanks.length === 0`): karta zawsze ma puste pola (równoważny).
- `play.ts:198` (jeden mutant, `replace: true` po rozwiązaniu): rozwiązana karta jest zablokowana, cyfry nie działają (równoważny). Mutant `dirty: true` nie jest równoważny i jest zabity: bez `dirty: false` plansza zostawałaby przybliżona podczas pochwały.
- `board-zoom.ts:62` (`drawn < room`): przy równości obie gałęzie dają to samo przesunięcie (równoważny).
- `board-zoom.ts:71` (`scale <= WHOLE_BELOW`): różnica tylko przy skali dokładnie 1,01, niewidoczna na planszy.
