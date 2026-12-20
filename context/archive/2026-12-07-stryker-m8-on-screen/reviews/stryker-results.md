# Stryker: gra na ekranie (S-59)

Powtórzenie: `npm run mutate:on-screen-sudoku` (config `stryker/on-screen-sudoku.config.json`, zakres `src/lib/sudoku/play.ts`, testy `src/lib/sudoku/play.test.ts`; ok. 1,5 min).

## sudoku (`play.ts`)

| Przebieg                | Wynik  | Ubite | Ocalałe |
| ----------------------- | ------ | ----- | ------- |
| 1 (2026-12-07)          | 85,77% | 217   | 36      |
| 2 (po 5 nowych testach) | 94,47% | 239   | 14      |

Dopisane testy: klawisze strzałek (każdy kierunek i każda krawędź, bez zawijania), klawisze bez zaznaczonego pola, na rozwiązanej planszy i spoza 1–9 / Backspace / Delete, Delete jak Backspace, zgłaszanie pola z cyfrą (`given`) i odznaczanie drugim stuknięciem, rozwiązana plansza nie reaguje na stuknięcia i ma `dirty: false`.

Ocalałe 14, przejrzane pojedynczo, bez asercji (nie dają błędu widocznego dla dziecka):

- `play.ts:30` (`dirty`, `wrong` w `startPlay`): plansza startowa ma puste pola, więc ✓ jest wyłączone niezależnie od `dirty`; zmieniony `wrong` nie trafia w żaden indeks pola.
- `play.ts:36` (karta z cyframi): `card.shapes` jest wtedy puste, więc sortowanie po kształtach i tak zostawia kolejność rosnącą (mutant równoważny).
- `play.ts:48` (ta sama wartość): nieosiągalne przez UI, bo użyty symbol jest zablokowany, a gumka na pustym polu nie zmienia stanu w sposób widoczny.
- `play.ts:83` (gumka a symbole użyte): `has("eraser")` jest zawsze fałszem (równoważny).
- `play.ts:86` (`tool === null`): kursor i pieczątka nie są włączone naraz (strzałka wyłącza pieczątkę, `tapTool` odznacza pole).
- `play.ts:132` (regex cyfry, trzy mutanty): `Number("a1")` i `Number("10")` dają indeks spoza palety, więc `symbol === undefined` zwraca stan bez zmian.
- `play.ts:148`, `157`: `null` i `"eraser"` nie są liczbami symboli, więc nie trafiają do zbioru użytych symboli.

## „Kto ma więcej” (`src/lib/money/play.ts`)

Powtórzenie: `npm run mutate:on-screen-money` (config `stryker/on-screen-money.config.json`, testy `src/lib/money/play.test.ts`).

| Przebieg                | Wynik  | Ubite | Ocalałe |
| ----------------------- | ------ | ----- | ------- |
| 1 (2026-12-07)          | 96,63% | 172   | 6       |
| 2 (po 3 nowych testach) | 100%   | 178   | 0       |

Dopisane testy: stuknięcie poza ostatnim wierszem, rozwiązana karta ignoruje strzałki i klawisze znaków i ma `dirty: false`, tylko pojedyncze 1, 2, 3 wpisuje znak (`"11"`, `"a1"` wpisałyby `undefined` do wiersza).

## „Który nie pasuje” (`src/lib/odd-one-out/play.ts`)

Powtórzenie: `npm run mutate:on-screen-odd-one-out` (config `stryker/on-screen-odd-one-out.config.json`, testy `src/lib/odd-one-out/play.test.ts`).

| Przebieg                | Wynik  | Ubite | Ocalałe |
| ----------------------- | ------ | ----- | ------- |
| 1 (2026-12-07)          | 89,09% | 147   | 18      |
| 2 (po 5 nowych testach) | 98,79% | 163   | 2       |

Dopisane testy: strzałki (każdy kierunek i krawędź, pierwsza strzałka tylko ustawia kursor), rozwiązana karta ignoruje strzałki i cyfry i ma `dirty: false`, Delete jak Backspace i brak zmiany na pustym wierszu, tylko pojedyncza cyfra 1-9 wybiera obrazek, świeża gra nie ma złych wierszy.

Ocalałe 2, bez asercji:

- `play.ts:59` (`card.rows[0]?.items`): karta zawsze ma wiersze, więc `?.` nie ma obserwowalnego skutku (równoważny).
- `play.ts:86` (regex `/^[1-9]/`): `"10"` daje kolumnę 9, poza wierszem, a tę gałąź zatrzymuje `col > lastCol` (równoważny).

## „Od najmniejszego” (`src/lib/size-order/play.ts`)

Powtórzenie: `npm run mutate:on-screen-size-order` (config `stryker/on-screen-size-order.config.json`, testy `src/lib/size-order/play.test.ts`).

| Przebieg                | Wynik  | Ubite | Ocalałe |
| ----------------------- | ------ | ----- | ------- |
| 1 (2026-12-07)          | 94,39% | 185   | 11      |
| 2 (po 4 nowych testach) | 99,49% | 195   | 1       |

Dopisane testy: świeża gra (`dirty`, `lifted`, `wrong`), podniesiony obrazek przesuwa się z drugiego miejsca na pierwsze i staje na końcach, strzałki w górę i w dół zmieniają wiersz a nieznany klawisz `Arrow…` nic nie robi, rozwiązana karta nie ma kursora ani podniesionego obrazka i ma `dirty: false`.

Ocalały 1, bez asercji: `play.ts:39` (`card.rows[0]?.heights`): karta zawsze ma wiersze, więc `?.` nie ma obserwowalnego skutku (równoważny).

## Sekwencje (`src/lib/sequence/play.ts`)

Powtórzenie: `npm run mutate:on-screen-sequence` (config `stryker/on-screen-sequence.config.json`, testy `src/lib/sequence/play.test.ts`).

| Przebieg                | Wynik  | Ubite | Ocalałe |
| ----------------------- | ------ | ----- | ------- |
| 1 (2026-12-07)          | 95,82% | 252   | 11      |
| 2 (po 3 nowych testach) | 98,48% | 259   | 4       |

Dopisane testy: rozwiązana karta ma `dirty: false` i ignoruje strzałki oraz cyfry, karta bez pustych pól ignoruje strzałki, stuknięcie liczby nic nie zmienia bez zaznaczonego pola, na polu z kształtem (bez paska liczb) i na rozwiązanej karcie.

Ocalałe 4, bez asercji:

- `play.ts:154` (`state.selected === null`): bez zaznaczonego pola `selectedNumberStrip` zwraca `null`, więc dalszy warunek zatrzymuje stuknięcie tak samo (równoważny).
- `play.ts:215` (trzy mutanty regexu cyfry): `"11"`, `"a1"` i `"0"` dają pozycję poza paletą albo paskiem, więc `value === undefined` zwraca stan bez zmian (równoważne).

## „Cienie” (`src/lib/shadows/play.ts`)

Powtórzenie: `npm run mutate:on-screen-shadows` (config `stryker/on-screen-shadows.config.json`, testy `src/lib/shadows/play.test.ts`; ok. 3 min). To zakres logiki gry (`play.ts`), nie generatora z `stryker/shadows.config.json`.

| Przebieg                | Wynik  | Ubite | Ocalałe |
| ----------------------- | ------ | ----- | ------- |
| 1 (2026-12-10)          | 95,65% | 220   | 10      |
| 2 (po 4 nowych testach) | 98,26% | 226   | 4       |

Dopisane testy: świeża gra (`wrong`, `eraser`), obrazek i cień w tym samym rzędzie to różne kropki (kreska, nie odznaczenie) a inna kropka po tej samej stronie przenosi zaznaczenie, Backspace i Delete zdejmują kreskę kursora a inne klawisze nie, rozwiązana karta ma `dirty: false`, bez zaznaczenia, kursora i gumki.

Ocalałe 4, bez asercji:

- `play.ts:49` (`a !== null` w `sameDot`): `selected` jest tu zawsze niepuste (równoważny).
- `play.ts:73` (kreska do tego samego cienia): niedostępne z gry, bo obrazek z kreską traci ją przy stuknięciu zamiast dostać drugą (równoważny).
- `play.ts:77` (`shadow === null`): przy pełnej planszy, po której jest sprawdzenie, `indexOf(null)` nie znajduje nic (równoważny).
