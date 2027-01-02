# Stryker: kształty labiryntu (`maze-shapes`, faza 4)

Powtórzenie: `npm run mutate:maze -- --mutate "src/lib/maze/shaped.ts"` (inny plik albo zakres linii w `--mutate`), po jednym przebiegu naraz i bez usypiania komputera.

Ten zakres uruchamia na każdego mutanta wszystkie testy `maze`, więc jest wolny. Przebiegi poniżej liczyły każdy plik tymczasową konfiguracją tylko z jego testami i z `--concurrency 2`:

| Plik                         | Testy                                  |
| ---------------------------- | -------------------------------------- |
| `shaped.ts`                  | `shaped`, `engine`                     |
| `shaped-layout.ts`           | `shaped-layout`                        |
| `shapes.ts`                  | `shapes`, `cell-grid`, `shaped-layout` |
| `cell-grid.ts`               | `cell-grid`, `shaped`, `shaped-layout` |
| `engine.ts` (linie z fazy 1) | `engine`, `card-contract`              |

Mutant ocalały przy węższym zestawie mógłby paść przy pełnym. Odwrotnie być nie może.

## Wyniki

„Ubite” zawierają mutanty zakończone limitem czasu. W przebiegu 1 było ich 23 w `shaped.ts`, 57 w `cell-grid.ts` i 6 w `engine.ts`, w przebiegu 2 po jednym w każdym zakresie. Nie sprawdzałem ich pojedynczo. Część może być fałszywa (obciążony albo uśpiony komputer), więc te wyniki mogą być zawyżone.

Po przebiegach `timeoutMS` w `stryker/maze.config.json` urosło z 15 s do 120 s. Z nowymi testami i starym limitem próbny przebieg `shapes.ts:20-40` zakończył 13 z 15 mutantów limitem czasu, czyli „ubijał” je bez uruchomienia testów do końca. Z nowym limitem ten sam wycinek dał 15 ubitych i żadnego limitu czasu.

### Przebieg 1 (2027-01-01 i 02, kod sprzed PR 844)

| Plik                         | Mutanty | Ubite | Ocalałe | Wynik  | Po nowych testach    |
| ---------------------------- | ------- | ----- | ------- | ------ | -------------------- |
| `shaped.ts`                  | 179     | 170   | 9       | 94,97% | 7 ocalałych          |
| `shaped-layout.ts`           | 127     | 116   | 11      | 91,34% | 7 ocalałych (94,49%) |
| `shapes.ts`                  | 48      | 48    | 0       | 100%   | bez zmian            |
| `cell-grid.ts`               | 498     | 449   | 49      | 90,16% | 45 ocalałych         |
| `engine.ts` (linie z fazy 1) | 125     | 114   | 11      | 91,20% | bez zmian            |

„Po nowych testach”: `shaped-layout.ts` jest policzony od nowa w całości, `shaped.ts` i `cell-grid.ts` tylko na liniach, dla których powstały testy (`shaped.ts:99`, `cell-grid.ts:160`, `235-236`, `303`).

### Przebieg 2: linie zmienione przez PR 844 (2027-01-02, punkt 5.6)

Wyniki przebiegu 1 dla `generateShapedMaze`, dawnej `deepBranches` i początku `circle()` są nieaktualne i zastępuje je ten przebieg.

| Zakres                       | Mutanty | Ubite | Ocalałe | Wynik  |
| ---------------------------- | ------- | ----- | ------- | ------ |
| `shaped.ts:26-47,161-182`    | 47      | 45    | 2       | 95,74% |
| `cell-grid.ts:93-94,261-272` | 22      | 19    | 3       | 86,36% |

## Dopisane testy

Każdy z nich łapie błąd, który rodzic albo dziecko zobaczy na kartce.

| Test                                                                                             | Błąd, który przechodził                                        |
| ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------- |
| `cell-grid`: „the top face of the cubes is above the left face…” (rozszerzony na małe Sześciany) | małe sześciany widziane od spodu albo z zamienionymi bokami    |
| `cell-grid`: „the heart narrows to a tip at the bottom”                                          | „Serce” bez kształtu serca (cały plaster z wcięciem)           |
| `cell-grid`: „a side of the circle with one cell lies on its outer edge…”                        | w Kole ginie przejście między pierścieniami i powstaje zły łuk |
| `shaped`: „the finish in the middle of the circle has one door…”                                 | dwoje drzwi do mety w Kole, więc dwie drogi                    |
| `shaped-layout`: „the page is an A4 sheet”                                                       | kartka bez rozmiaru, rysunek się nie skaluje                   |
| `shaped-layout`: „without a character the word at the start stands just above the opening”       | „Start” daleko od wejścia                                      |
| `shaped-layout`: „every corner of a shaded face is a corner of the walls”                        | cienie sześcianów narysowane w złym miejscu                    |

Błędów w kodzie produktu Stryker nie odsłonił. Kod się nie zmienił.

## Ocalałe mutanty

Numery linii są z kodu po PR 844. Żaden nie dostał asercji.

### `shaped.ts`

- `:54` (pole mety zawsze traktowane jak pokój): meta staje się ślepym polem z jednym przejściem więcej niż otwory na brzegu. Karta dalej ma jedną drogę.
- `:77` (`last >= 0`): jedna zamiana pola z samym sobą więcej (równoważny).
- `:78` (`last - 1`): tasowanie Kruskala mniej równomierne. Karta dalej poprawna.
- `:100` (`random() / rest.length`): drążenie zaczyna zawsze od tego samego pola. Karty dalej się różnią i są poprawne.
- `:173`, dwa miejsca (`length + 1`, `index >= 0`): pętla liczy też pole spoza listy i start, który nie jest odnogą (równoważne).

Przebieg 1 miał jeszcze jeden mutant w starej pętli doboru (`generateShapedMaze`), której już nie ma.

### `shaped-layout.ts`

- `:60` (`right + left`) i `:64`, dwa miejsca: lewy i górny brzeg siatki to zero albo prawie zero, więc skala i wysokość bloku wychodzą takie same.
- `:66`, trzy miejsca: meta karty zawsze jest na liście met, a wszystkie mety z otworami leżą na tej samej wysokości (równoważne).
- `:70` (`- half`): „Meta” o 0,65 mm wyżej, dalej pod ścianami z odstępem.

### `cell-grid.ts`

Przebieg 2, początek `circle()`:

- `:265` (`columns * 2`) i `:268`, dwa miejsca: Koło zawsze bierze gałąź ze środkiem 10 mm. Różnica to najwyżej mniejsze pole mety na rzadkich poziomach, a „Meta” dalej się w nim mieści (pilnuje test).

Przebieg 1, reszta pliku:

- Równoważne przez symetrię albo kolejność: `:154` (rodzaj „line”), `:283`, `:285`, `:286`, `:300`, `:320` (Koło obrócone albo w odbiciu to ta sama siatka), `:206`, dwa miejsca (kartka i tak środkuje duży sześcian po obrysie).
- Równoważne granice i tolerancje liczb z przecinkiem: `:238`, `:242`, `:246` (dwa), `:252` (dwa), `:337`, `:338` (dwa), `:339` (dwa), `:358`, `:390` (dwa), `:391` (dwa), `:408`, `:410` (pięć), `:419`, `:427`, `:429`, `:430`.
- Tylko wygląd, karta dalej poprawna i mieści się na stronie: `:168`, pięć miejsc (ostatni rząd plastra krótszy albo jeden rząd mniej), `:239`, trzy miejsca (płytsze wcięcie serca), `:244`, dwa miejsca (pola obok czubka serca), `:246`, `alley * 2` (szersze wcięcie serca).

Po dopisaniu testów policzyłem od nowa tylko linie `:160`, `:235-236` i `:303`, więc część pozostałych mogła już paść.

### `engine.ts`

- `:54`, `:59`, `:66`, `:69`, `:72`, `:80`, `:89`, `:91`, `:93`, `:96`: puste teksty opisów problemów. Opis widzi tylko programista, a karta jest odrzucana tak samo.
- `:182` (`join("")`): klucz karty bez przecinków. Dwie różne karty mogłyby mieć ten sam klucz tylko przy bardzo rzadkim zbiegu numerów ścian.
