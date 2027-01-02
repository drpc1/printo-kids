# Kształty na karcie labiryntu: plan wdrożenia

## Overview

Karta „Labirynt” dostaje na pasku wybór „Kształt”: Kwadraty (jak dziś, domyślnie), Plaster miodu, Koło, Serce, Sześciany i Duży sześcian. Rodzic zmienia wygląd karty bez zmiany reguł: nadal jest jedna droga od startu do mety, jedna strona A4 i sześć poziomów.

## Current State Analysis

- Labirynt to siatka kwadratów: `Maze` z `cells[row][col]` i czterema ścianami na pole (`src/lib/maze/generate.ts:3-16`). Losowanie, punktacja, kontrola i rysowanie znają tylko wiersze i kolumny.
- Reguły legalnej karty są w `mazeProblems` (`src/lib/maze/engine.ts:31-89`), a tożsamość treści to sam poziom (`contentKey`, `src/lib/maze/engine.ts:120`).
- `LabiryntSettings` ma jedno pole `level` (`src/lib/card-settings.ts:65`). `parseCard` czyta tylko pola z `DEFAULTS`, a nieznaną wartość zamienia na domyślną, więc nowe pole nie wymaga migracji.
- Stare profile mają `level` na najwyższym poziomie zapisu. `parseStoredCards` składa wtedy `{ level: legacy }` od zera (`src/lib/card-settings.ts:309`) i zgubiłby kształt.
- Strona przekazuje do silnika samo `{ level }` (`src/components/WorksheetGenerator.tsx:63`), a nie całe ustawienia.
- `layoutSheet` i `collectWalls` liczą kartkę z kolumn i wierszy (`src/lib/sheet/layout.ts:77`, `src/lib/sheet/walls.ts:11`).
- PRD mówi: „Obrys zostaje pionowym prostokątem na kartce A4” (`context/foundation/prd.md`, początek „Business Logic”). Zmiana tej reguły jest częścią planu.

Pomiar z makiety (`makieta/mockup.mjs stats`, 100 kart na wariant, mediana liczby pól na drodze; każda karta miała jedną drogę i żadnych odciętych pól):

| Kształt         | P1  | P2  | P3  | P4  | P5  | P6  |
| --------------- | --- | --- | --- | --- | --- | --- |
| Kwadraty (dziś) | 21  | 52  | 79  | 105 | 164 | 396 |
| Plaster miodu   | 18  | 53  | 79  | 117 | 187 | 413 |
| Koło            | 8   | 25  | 39  | 53  | 101 | 204 |
| Serce           | 11  | 27  | 41  | 58  | 102 | 248 |
| Sześciany       | 13  | 30  | 39  | 62  | 113 | 280 |
| Duży sześcian   | 18  | 33  | 50  | 72  | 121 | 270 |

## Desired End State

Na `/pl/maze` i w pozostałych językach rodzic wybiera „Kształt”, dostaje kartę w tym kształcie, drukuje ją na jednej stronie A4, a wybór zostaje w profilu albo na urządzeniu. Kto niczego nie zmieni, widzi dokładnie to, co dziś.

Sprawdzenie: `npm test`, `npm run lint`, `npm run depcruise`, `npx astro check`, `npm run build`, e2e na projektach Chromium, próbny wydruk i próba z dzieckiem.

### Key Discoveries:

- Wszystkie kształty losuje jeden algorytm na grafie: pole ma listę boków, a dwa pola z tym samym bokiem są sąsiadami. Dowód: `makieta/mockup.mjs`.
- `CodingModeChoice` i `ClockModeChoice` to gotowy wzór cienkiej nakładki na `LevelChoice` (`src/components/ClockModeChoice.tsx`).
- Sudoku ma już regułę „ustawienie ukryte na pasku zostaje zapamiętane” (`normalizeSudoku`, `src/lib/card-settings.ts`).
- Karty mają już stałe szarości na druku (`--symmetry-gray` w `src/styles/global.css`, szare pola w Kodowaniu), więc cienie sześcianów nie są nowym rodzajem wyjątku.
- `src/lib/test-script.test.ts` wymaga dopisania każdego nowego pliku testu do skryptu `test` w `package.json`.
- Ustawienia labiryntu są w testach wielu modułów (około 40 porównań w `card-settings`, `child-profiles` i `last-used`), więc faza 1 dotyka ich mechanicznie.

## What We're NOT Doing

- Trójkątów i domu z makiety. Mogą dojść później jako kolejne kształty.
- Osobnych wyborów „pole” i „obrys”. Jest jedna lista gotowych kształtów.
- Zwężania alejek, żeby wyrównać długość drogi. Koło, Serce i oba sześciany są na tym samym poziomie łatwiejsze niż Kwadraty.
- Przebudowy dzisiejszego labiryntu z kwadratów na graf. Jego kod, losowanie i ściany zostają takie same.
- Kształtów sezonowych, kolorów labiryntu i labiryntu na ekranie.
- Zmian w „Labiryncie liczbowym”.
- Nowej miniatury w katalogu.

## Implementation Approach

Karta labiryntu staje się sumą dwóch typów: dzisiejszego `Maze` i nowego `ShapedMaze`. Nowy typ ma pole `shape`, po którym się je rozróżnia. `ShapedMaze` nie przechowuje geometrii: zapisuje kształt, poziom, numery otwartych boków oraz pola startu i mety. Geometria wynika z `cellGrid(level, shape)`, funkcji czystej z pamięcią podręczną. Dzięki temu karta jest mała, a kontrola porównuje ją z siatką, której generator nie może zepsuć.

Szerokość alejki poziomu to 190 mm podzielone przez liczbę jego kolumn. W nowych kształtach jest to średnica koła wpisanego w pole. Koło i Duży sześcian biorą najbliższą całkowitą liczbę pierścieni albo pól, więc ich alejka różni się od poziomu najwyżej o 10%. Wyjątek od Fazy 5: Koło od Poziomu 3 ma jeden pierścień więcej.

Koło, Serce, Sześciany i Duży sześcian są od Poziomu 2. Na Poziomie 1 pasek pokazuje Kwadraty i Plaster miodu. Zapamiętany kształt spoza listy zostaje w ustawieniach, a karta i pasek używają wtedy Kwadratów. Tę regułę zna jedna funkcja, `effectiveMazeShape(level, shape)`, używana przez silnik, `contentKey`, pasek i podsumowanie profilu.

Gałąź: `claude/maze-shapes` od `main`, po scaleniu „Sklepiku”, bo obie zmiany dotykają `card-settings.ts`, `card-engines.test.ts`, słowników i PRD. Każda faza to osobny PR, a przed każdym PR jest `/10x-impl-review`.

## Sesje, modele i rozumowanie

Każda faza idzie w osobnej sesji i w osobnym worktree od świeżego `main`, po kolei: następna rusza po scaleniu PR poprzedniej i po jej próbach ręcznych. Sesja wczytuje tylko swoją fazę (AGENTS.md, „Reading files”), kończy kryteria automatyczne, robi `/10x-impl-review` i dopiero wtedy otwiera PR.

| Faza                      | Model      | Rozumowanie | Dlaczego tyle wystarczy                                                                               |
| ------------------------- | ---------- | ----------- | ----------------------------------------------------------------------------------------------------- |
| 1. Reguły i losowanie     | Opus 5.6   | high        | Geometria pięciu kształtów i kontrola jednej drogi. Błąd tutaj przechodzi do wszystkich dalszych faz. |
| 2. Kartka A4              | Opus 5.6   | medium      | Układ w milimetrach i ocena obrazu, ale wzory i wygląd są gotowe w makiecie.                          |
| 3. Pasek i zapamiętywanie | Sonnet 5.6 | medium      | Praca według gotowych wzorów: `ClockModeChoice`, słowniki, e2e innych kart.                           |
| 4. Próby i domknięcie     | Sonnet 5.6 | medium      | Uruchomienie Strykera, ocena mutantów pojedynczo i dokumenty; próby robi człowiek.                    |

Gdy sesja na Sonnet utknie na tym samym błędzie po dwóch próbach, przejdź na Opus 5.6 z tym samym poziomem rozumowania zamiast podnosić sam poziom.

## Critical Implementation Details

- **Wspólny bok:** boki sąsiadów wychodzą z różnych obliczeń i różnią się na dalekich miejscach po przecinku. Klucz z samego zaokrąglenia czasem rozdziela jeden bok na dwa, a wtedy między polami staje podwójna ściana. Trzeba porównywać z tolerancją (makieta sprawdza też sąsiednie kratki klucza). W kole, gdy liczba pól w pierścieniu się podwaja, zewnętrzny łuk pola to dwa osobne boki.
- **Start i meta:** w Plastrze miodu, Sercu i Sześcianach pole brzegowe ma dwa skośne boki u góry albo u dołu. Otwarcie jednego wygląda jak błąd rysunku, więc otwierają się wszystkie zewnętrzne boki pola po tej stronie.
- **Koło:** środek jest metą. Losowanie omija go i na końcu otwiera jedno przejście. Promień środka to co najmniej 10 mm, bo inaczej napis „Meta” na Poziomie 6 nachodzi na ściany.
- **Serce:** wcięcie u góry ma co najmniej 36 mm szerokości, żeby zmieścił się znak 30 mm. Pole startu i czubek leżą dokładnie na osi; wiersze, które na osi mają dwa pola zamiast jednego, wypadają.

## Phase 1: Reguły i losowanie

### Overview

Nowe kształty istnieją w logice, są losowane i sprawdzane, a ustawienia umieją je zapamiętać. Strona wygląda i działa jak dotąd, bo nic jeszcze nie ustawia innego kształtu niż Kwadraty.

### Changes Required:

#### 1. Zasady w PRD i słowniku

**File**: `context/foundation/prd.md`, `context/foundation/prd-index.md`, `context/domain/glossary/` (plik z terminami kart)

**Intent**: Zapisać regułę, zanim powstanie kod. Zdanie o pionowym prostokącie zostaje zastąpione, a nie uzupełnione dopiskiem.

**Contract**: Nowe US i FR z pierwszymi wolnymi numerami (na gałęzi „Sklepiku” ostatnie to US-58 i FR-071, więc dziś US-59 i FR-072). W „Business Logic”: sześć kształtów, reguła Poziomu 1, start i meta każdego kształtu, tabela dróg, informacja o łatwiejszych kształtach. W tabeli „Profil i zapamiętane ustawienia” wiersz Labirynt: „poziom, kształt”. US-01: kryterium o mecie w dolnej krawędzi dotyczy Kwadratów. Jasne cienie obu sześcianów są zapisane jako stały element rysunku. Słownik: kształt labiryntu (`MazeShapeId`), pole, bok.

#### 2. Lista kształtów

**File**: `src/lib/maze/shapes.ts`

**Intent**: Jedno miejsce z identyfikatorami, nazwami i regułą poziomów.

**Contract**: `MazeShapeId = "kwadraty" | "plaster" | "kolo" | "serce" | "szesciany" | "duzyszescian"`, `MAZE_SHAPES` z `labelKey` i `descriptionKey`, `DEFAULT_MAZE_SHAPE_ID = "kwadraty"`, `mazeShapesOf(levelId)`, `effectiveMazeShape(levelId, shape)`.

#### 3. Siatka pól

**File**: `src/lib/maze/cell-grid.ts`

**Intent**: Zbudować dla poziomu i kształtu listę pól i boków w milimetrach oraz wskazać pole startu i dozwolone pola mety. Wymiary i wzory bierze z makiety.

**Contract**: `cellGrid(levelId, shape): CellGrid`, zapamiętywana dla każdej pary. Bok: odcinek albo łuk, z jednym albo dwoma polami. Pole: środek, numery boków, opcjonalna ściana sześcianu (`top`, `left`, `right`). Siatka podaje też swój obrys, pole startu z bokami do otwarcia i listę pól mety z bokami do otwarcia (w kole pusta). Start leży najbliżej osi pionowej. Meta: w Plastrze miodu i Sześcianach losowe pole dolnej krawędzi co najmniej 15% szerokości od osi, w Sercu czubek, w Dużym sześcianie jedno z dwóch dolnych pól, w Kole środek.

#### 4. Losowanie i punktacja

**File**: `src/lib/maze/shaped.ts`

**Intent**: Wylosować kartę tak jak dziś: Poziom 1 metodą `kruskal`, pozostałe `backtracker`, 20 kandydatów i wybór tego, który ma najwięcej głębokich odnóg (co najmniej 5 pól) przy drodze.

**Contract**: `ShapedMaze { shape, level, open, entrance, exit }`, gdzie `open` to posortowane numery otwartych boków, także zewnętrznych. `generateShapedMaze(levelId, shape, random): ShapedMaze`. Bez `Math.random` w środku. Kara za środek kartki z `scoreMaze` tu nie obowiązuje, bo w Sercu, Kole i Dużym sześcianie start i meta leżą na osi.

#### 5. Silnik i kontrola karty

**File**: `src/lib/maze/engine.ts`, `src/lib/maze/known-bad.ts`

**Intent**: Jeden silnik `labirynt` obsługuje oba typy kart. Karta w innym kształcie niż w ustawieniach nie może się pokazać.

**Contract**: `MazeCard = Maze | ShapedMaze`; `mazeSpec` i `mazeEngine` na `MazeCard`; `src/lib/card-engines.ts` z nowym typem. `contentKey` to poziom i efektywny kształt. Nowy kod `shape` stoi na początku `ORDER` i zatrzymuje resztę kontroli. Dla `ShapedMaze` obowiązują te same kody co dziś tam, gdzie mają sens: `entrance-position`, `entrance-sealed`, `exit-position`, `exit-sealed`, `outer-wall-open`, `no-route`, `several-routes`, `unreachable-cells`; numer boku spoza siatki to `grid-size`. Każdy z tych kodów ma przykład w `knownBad`. Ścieżka Kwadratów zostaje bez zmian.

#### 6. Zapamiętany kształt

**File**: `src/lib/card-settings.ts`, `src/components/WorksheetGenerator.tsx`, `scripts/build-thumbnails.mjs`

**Intent**: Ustawienia labiryntu mają kształt, a stare zapisy czytają się jako Kwadraty.

**Contract**: `LabiryntSettings { level; shape: MazeShapeId }`, domyślnie `kwadraty`, gałąź `shape` w `fieldValue`. `parseStoredCards` przy starym `level` zachowuje poprawny kształt z `cards.labirynt`. `handleGenerate` przekazuje całe `memory.settings`. `MazeSheet` rysuje na tym etapie tylko `Maze`; typ zawęża się w jednym miejscu, które zastąpi faza 2.

### Success Criteria:

#### Automated Verification:

- Testy siatki: każdy kształt i dozwolony poziom ma wspólny bok w najwyżej dwóch polach, spójny graf, start na osi albo najbliżej niej i co najmniej jedno pole mety
- Testy alejki: szerokość w każdym kształcie różni się od szerokości poziomu najwyżej o 10% i maleje z poziomem
- Testy kart: każdy kształt i dozwolony poziom przez 5 ziaren ma jedną drogę i wszystkie pola osiągalne, a środek Koła ma jedno wejście
- Testy trudności: mediana drogi rośnie z poziomem w każdym kształcie, a od Poziomu 2 wynosi co najmniej 20 pól
- Testy czasu: karta Poziomu 6 w każdym kształcie powstaje w średnio mniej niż 500 ms czasu procesora
- Każdy zły przykład z `knownBad` jest odrzucony swoim kodem, a karta w innym kształcie niż ustawienia kodem `shape`
- Dzisiejsze testy Kwadratów w `generate.test.ts`, `layout.test.ts` i `walls.test.ts` przechodzą bez zmiany oczekiwanych wartości
- Testy ustawień: brak kształtu i nieznany kształt czytają się jako `kwadraty`, a stary `level` nie kasuje zapisanego kształtu
- Kształt niedostępny na Poziomie 1 zostaje w ustawieniach, a `effectiveMazeShape` zwraca wtedy `kwadraty`
- `npm test`, `npm run lint`, `npm run depcruise`, `npx astro check` i `npm run build` są zielone

#### Manual Verification:

- Makieta wydrukowana 1:1 (Koło, Serce, Sześciany i Duży sześcian na Poziomach 2 i 3) jest czytelna, a jasne cienie nie zlewają się ze ścianami na drukarce czarno-białej
- Zapis reguł w PRD zgadza się z decyzjami w `plan-brief.md`

**Decyzja 2026-12-31**: wydruk z punktu 1.11 przechodzi na koniec fazy 2 i dotyczy prawdziwych kart z generatora (`wydruk-faza-2.pdf`), a nie makiety. Punkt czeka na ocenę użytkowniczki.

**Implementation Note**: Po tej fazie zatrzymaj się na potwierdzenie prób ręcznych. Jeśli wydruk pokaże, że któryś kształt jest nieczytelny, usuń go z listy przed fazą 2.

---

## Phase 2: Kartka A4

### Overview

Każdy kształt ma gotowy rysunek kartki: ściany, cienie, start, metę i postać w marginesach strony.

### Changes Required:

#### 1. Układ kartki

**File**: `src/lib/maze/shaped-layout.ts`

**Intent**: Ustawić blok (znak postaci, labirynt, „Meta”) na stronie z tą samą zasadą co dziś: biały pas nad znakiem równa się pasowi pod „Meta”. Wybór postaci nie przesuwa labiryntu.

**Contract**: `layoutShapedSheet(input): ShapedSheetLayout` z przesunięciem siatki, prostokątem znaku 30 × 30 mm nad startem, napisem „Start”, gdy postaci nie ma, i napisem „Meta”. „Meta” stoi pod otwarciem, a w Kole w środku. Napisy używają `estimatedTextWidth` i nie wychodzą poza margines 10 mm w żadnym języku.

#### 2. Rysunek

**File**: `src/components/ShapedMazeSheet.tsx`, `src/components/WorksheetGenerator.tsx`, `src/styles/global.css`

**Intent**: Narysować ściany jako odcinki i łuki, a pod nimi jasne cienie ścian sześcianów. Strona wybiera rysunek po typie karty.

**Contract**: Linia 0,65 mm z zaokrąglonym końcem; w Sześcianach 1,3 mm, a na Poziomie 6 0,9 mm, bo cienka ginie na cieniach. Dwa nowe tokeny koloru dla lewej i prawej ściany sześcianu; górna jest biała. Dostępna nazwa rysunku i klasy druku takie jak w `MazeSheet`. Pokazana karta pasuje do paska, więc komponent dostaje poziom z karty.

### Success Criteria:

#### Automated Verification:

- Testy układu: ściany i napisy każdego kształtu, poziomu i języka mieszczą się w marginesach 10 mm
- Testy układu: prostokąt znaku nie przecina żadnej ściany, a labirynt stoi w tym samym miejscu z postacią i bez niej
- Testy układu: pas nad znakiem równa się pasowi pod „Meta”, a w Kole pasowi pod labiryntem
- Test napisu: „Meta” w środku Koła mieści się w kole na każdym poziomie i w każdym języku
- `npm test`, `npm run lint`, `npm run depcruise`, `npx astro check` i `npm run build` są zielone

#### Manual Verification:

- Podgląd wszystkich kształtów na Poziomach 2, 3 i 6 wygląda jak w makiecie
- Kwadraty na stronie wyglądają tak jak przed zmianą

**Implementation Note**: Po tej fazie zatrzymaj się na potwierdzenie prób ręcznych.

---

## Phase 3: Pasek i zapamiętywanie

### Overview

Rodzic widzi „Kształt” na pasku, a wybór działa z profilem, bez profilu, na telefonie i we wszystkich językach.

### Changes Required:

#### 1. Wybór „Kształt”

**File**: `src/components/MazeShapeChoice.tsx`, `src/components/WorksheetGenerator.tsx`

**Intent**: Dodać przycisk „Kształt: …” za „Poziom: …”. Zmiana kształtu z kartą na ekranie losuje nową kartę, jak zmiana poziomu.

**Contract**: Cienka nakładka na `LevelChoice`, jak `ClockModeChoice`. Lista to `mazeShapesOf(level)`, a zaznaczony jest `effectiveMazeShape`. Wybór idzie przez `memory.remember({ shape })` i `applySettings`.

#### 2. Teksty

**File**: `src/i18n/messages/*/card-page.ts`, `src/i18n/messages/*/levels.ts`, `src/i18n/messages/*/pages.ts`, `src/components/LevelChoiceRows.tsx`

**Intent**: Dodać nazwy i krótkie opisy kształtów w sześciu językach oraz poprawić dwa zdania, które przestają być prawdziwe.

**Contract**: Klucze `bar.shape`, `bar.chooseShape`, `mazeShape.<id>.label` i `mazeShape.<id>.description`. Opis Poziomu 6 „najwęższe alejki, start i meta w rogach” zostaje przy Kwadratach; przy innych kształtach lista poziomów pokazuje nowy opis bez rogów, więc `LevelChoiceRows` dostaje kształt. Opis karty przestaje mówić, że meta jest zawsze na dole, i wspomina o kształtach. Tłumaczenia powstają według zasad i plików przeglądu z `context/changes/*-version/translation-review.md`.

#### 3. Okno profilu

**File**: `src/lib/card-summary.ts`

**Intent**: Pokazać w profilu kształt, którego karta naprawdę użyje.

**Contract**: `extras` wiersza Labirynt zawiera nazwę efektywnego kształtu, gdy nie są to Kwadraty.

#### 4. Testy w przeglądarce

**File**: `tests/e2e/maze-shapes.spec.ts`, `tests/e2e/phone-settings-rows.spec.ts`

**Intent**: Sprawdzić to, czego nie widzą testy jednostkowe: pasek, zapis, przełączanie profilu i druk.

**Contract**: Nowy plik według wzoru `maze-reprint.spec.ts`. Na stronie `/maze` w `phone-settings-rows` dochodzi kontrolka `/^Kształt:/`.

### Success Criteria:

#### Automated Verification:

- Test kompletności słowników przechodzi dla sześciu języków
- E2E: wybór każdego kształtu pokazuje nową kartę w tym kształcie i zostaje po odświeżeniu, z profilem i bez profilu
- E2E: na Poziomie 1 lista ma tylko Kwadraty i Plaster miodu, a Serce wraca po powrocie na Poziom 2
- E2E: przełączenie profilu z kartą na ekranie rysuje kształt i poziom nowego profilu
- E2E: zmiana postaci nie zmienia ścian, a drugi Drukuj pyta o ponowny druk także w nowym kształcie
- E2E: układ paska na telefonie z trzema kontrolkami spełnia dzisiejsze reguły
- `npm test`, `npm run lint`, `npm run depcruise`, `npx astro check`, `npm run build`, `npm run smoke` i pełne e2e na projektach Chromium są zielone
- `node scripts/build-thumbnails.mjs` nie zmienia miniatury labiryntu

#### Manual Verification:

- Pasek, lista kształtów i karta są wygodne na telefonie i na komputerze
- Nazwy i opisy kształtów brzmią naturalnie po polsku i angielsku

**Implementation Note**: Po tej fazie zatrzymaj się na potwierdzenie prób ręcznych.

---

## Phase 4: Próby i domknięcie

### Overview

Karty są sprawdzone na papierze i z dzieckiem, testy przeszły próbę mutacyjną, a dokumenty zgadzają się z tym, co powstało.

### Changes Required:

#### 1. Testy mutacyjne

**File**: `stryker/maze.config.json`, `context/archive/2026-12-31-maze-shapes/reviews/stryker-results.md`

**Intent**: Sprawdzić, czy testy łapią błędy w regułach nowych kształtów. Asercję dodać tylko tam, gdzie mutant oznacza błąd widoczny dla rodzica albo dziecka.

**Contract**: Do zakresu `maze` dochodzą `shapes.ts`, `cell-grid.ts`, `shaped.ts` i `shaped-layout.ts` z ich testami. Uruchomienie zawężone przez `--mutate` do nowych plików i zmienionych linii `engine.ts`.

#### 2. Wynik prób i dokumenty

**File**: `context/archive/2026-12-31-maze-shapes/change.md`, `context/foundation/prd.md`, `context/foundation/test-plan.md`, `AGENTS.md`

**Intent**: Zapisać wynik prób, wprowadzić poprawki z wydruku i dopisać miejsce wyników mutacji.

**Contract**: W PRD zostaje obowiązująca reguła, a przebieg prób w folderze zmiany.

### Success Criteria:

#### Automated Verification:

- `npm run mutate:maze` zawężone do nowych plików kończy się, a każdy ocalały mutant ma decyzję w `reviews/stryker-results.md`
- `npm test`, `npm run lint`, `npm run depcruise`, `npx astro check`, `npm run build` i pełne e2e na projektach Chromium są zielone po poprawkach

#### Manual Verification:

- Wydruk ze strony: każdy kształt na Poziomach 2, 3 i 6 to jedna strona A4 z marginesem 10 mm i czytelnymi ścianami, także na drukarce czarno-białej
- Druk z telefonu (Safari, Chrome i Brave na iOS) daje jedną stronę dla Koła i Dużego sześcianu
- Dziecko rozwiązuje kartę w co najmniej dwóch nowych kształtach i rozumie, gdzie jest start i meta, a w sześcianach, że droga przechodzi przez krawędź

---

## Phase 5: Trudniejsze kształty

### Overview

Dopisana 2027-01-01, po obejrzeniu kart na stronie: „koło poziom 3 jest zdecydowanie zbyt łatwy, duży sześcian chyba też”. Zmiana wprowadza się niezależnie od Fazy 4, a testy mutacyjne zmienionych miejsc trzeba powtórzyć po jej scaleniu.

Na Poziomie 3 droga miała zwykle 34 pola w Kole, 54 w Dużym sześcianie, 39 w Sercu i 36 w Sześcianach, a w Kwadratach 78. Wybór karty patrzył tylko na liczbę głębokich odnóg, więc często wygrywała krótka droga.

### Changes Required:

- `src/lib/maze/shaped.ts`: w Kole, Sercu i obu sześcianach 60 kandydatów, z nich 10 z najdłuższą drogą, a z tych ten z największą liczbą głębokich odnóg. Plaster miodu bez zmian, bo jego droga jest jak w Kwadratach.
- `src/lib/maze/cell-grid.ts`: Koło od Poziomu 3 ma jeden pierścień więcej. Alejka na Poziomie 3 ma 11,9 mm zamiast 13,6 mm.

Mediana drogi po zmianie (pola, 80 kart, Poziomy 2–6):

| Kształt       | Poziom 2 | Poziom 3 | Poziom 4 | Poziom 5 | Poziom 6 |
| ------------- | -------- | -------- | -------- | -------- | -------- |
| Kwadraty      | 49       | 78       | 101      | 174      | 379      |
| Koło          | 45       | 75       | 99       | 138      | 282      |
| Serce         | 42       | 61       | 88       | 135      | 277      |
| Sześciany     | 46       | 57       | 83       | 150      | 332      |
| Duży sześcian | 58       | 76       | 96       | 150      | 304      |

Odrzucone: karta z najdłuższą drogą bez warunku o odnogach, bo zostają w niej tylko dwie lub trzy głębokie odnogi; węższa alejka w Dużym sześcianie, bo sam dobór zrównuje go z Kwadratami.

### Success Criteria:

Lista jest w `## Progress`, Phase 5. Porównanie na Poziomie 3: `makieta/trudnosc-poziom-3.png` (wariant B w Dużym sześcianie odrzucony).

---

## Testing Strategy

### Unit Tests:

- `src/lib/maze/shapes.test.ts`, `cell-grid.test.ts`, `shaped.test.ts` i `shaped-layout.test.ts`, dopisane do skryptu `test` w `package.json`.
- `engine.test.ts`: nowe kody i kod `shape`; `card-engines.test.ts`: lista ustawień to iloczyn poziomów i ich kształtów, a zmiana kształtu jest zmianą treści.
- `card-settings.test.ts`, `child-profiles.test.ts` i `last-used.test.ts`: wartość domyślna, stare zapisy i kształt spoza listy poziomu.
- Czas mierzy `cpuClock()`, a próg poniżej 200 ms wymaga wielu powtórzeń.

### Integration Tests:

- `tests/e2e/maze-shapes.spec.ts` oraz dzisiejsze testy strony labiryntu.
- Lokalnie ustaw `E2E_PORT` na wolny port, żeby nie testować serwera z innego katalogu.

### Manual Testing Steps:

1. Otwórz `/pl/maze` bez profilu, wybierz Poziom 3 i kolejno każdy kształt, wydrukuj po jednej karcie.
2. Ustaw Serce, przejdź na Poziom 1 i z powrotem na Poziom 2. Serce powinno wrócić.
3. Przełącz dwa profile z różnymi kształtami, gdy karta jest na ekranie.
4. Powtórz wydruk Koła z telefonu.

## Performance Considerations

Poziom 6 ma do około 1100 pól i 20 kandydatów. Siatkę trzeba policzyć raz na parę poziom i kształt, a pola startu i mety razem z nią. Liczenie ich dla każdego kandydata wielokrotnie spowolniło makietę.

## Migration Notes

Nie ma migracji. Zapis bez `shape` czyta się jako Kwadraty. Po wycofaniu zmiany starsza wersja aplikacji pominie nieznane pole `shape` i odczyta sam poziom.

## References

- Makieta i pomiary: `context/archive/2026-12-31-maze-shapes/makieta/mockup.mjs`
- Podglądy: `makieta/podglad-szesciany.png`, `makieta/podglad-obrysy.png`, `makieta/podglad-pola.png`, `makieta/podglad-poziomy.png`
- Wzór wyboru na pasku: `src/components/ClockModeChoice.tsx`
- Wcześniejsza zmiana trudności labiryntu: `context/archive/2026-10-30-gh114-maze-too-easy/`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Reguły i losowanie

#### Automated

- [x] 1.1 Testy siatki: każdy kształt i dozwolony poziom ma wspólny bok w najwyżej dwóch polach, spójny graf, start na osi albo najbliżej niej i co najmniej jedno pole mety — d12ef0b6
- [x] 1.2 Testy alejki: szerokość w każdym kształcie różni się od szerokości poziomu najwyżej o 10% i maleje z poziomem — d12ef0b6
- [x] 1.3 Testy kart: każdy kształt i dozwolony poziom przez 5 ziaren ma jedną drogę i wszystkie pola osiągalne, a środek Koła ma jedno wejście — d12ef0b6
- [x] 1.4 Testy trudności: mediana drogi rośnie z poziomem w każdym kształcie, a od Poziomu 2 wynosi co najmniej 20 pól — d12ef0b6
- [x] 1.5 Testy czasu: karta Poziomu 6 w każdym kształcie powstaje w średnio mniej niż 500 ms czasu procesora — d12ef0b6
- [x] 1.6 Każdy zły przykład z `knownBad` jest odrzucony swoim kodem, a karta w innym kształcie niż ustawienia kodem `shape` — d12ef0b6
- [x] 1.7 Dzisiejsze testy Kwadratów w `generate.test.ts`, `layout.test.ts` i `walls.test.ts` przechodzą bez zmiany oczekiwanych wartości — d12ef0b6
- [x] 1.8 Testy ustawień: brak kształtu i nieznany kształt czytają się jako `kwadraty`, a stary `level` nie kasuje zapisanego kształtu — d12ef0b6
- [x] 1.9 Kształt niedostępny na Poziomie 1 zostaje w ustawieniach, a `effectiveMazeShape` zwraca wtedy `kwadraty` — d12ef0b6
- [x] 1.10 `npm test`, `npm run lint`, `npm run depcruise`, `npx astro check` i `npm run build` są zielone — d12ef0b6

#### Manual

- [ ] 1.11 Makieta wydrukowana 1:1 (Koło, Serce, Sześciany i Duży sześcian na Poziomach 2 i 3) jest czytelna, a jasne cienie nie zlewają się ze ścianami na drukarce czarno-białej
- [ ] 1.12 Zapis reguł w PRD zgadza się z decyzjami w `plan-brief.md`

### Phase 2: Kartka A4

#### Automated

- [x] 2.1 Testy układu: ściany i napisy każdego kształtu, poziomu i języka mieszczą się w marginesach 10 mm — f24dc398
- [x] 2.2 Testy układu: prostokąt znaku nie przecina żadnej ściany, a labirynt stoi w tym samym miejscu z postacią i bez niej — f24dc398
- [x] 2.3 Testy układu: pas nad znakiem równa się pasowi pod „Meta”, a w Kole pasowi pod labiryntem — f24dc398
- [x] 2.4 Test napisu: „Meta” w środku Koła mieści się w kole na każdym poziomie i w każdym języku — f24dc398
- [x] 2.5 `npm test`, `npm run lint`, `npm run depcruise`, `npx astro check` i `npm run build` są zielone — f24dc398

#### Manual

- [ ] 2.6 Podgląd wszystkich kształtów na Poziomach 2, 3 i 6 wygląda jak w makiecie
- [ ] 2.7 Kwadraty na stronie wyglądają tak jak przed zmianą

### Phase 3: Pasek i zapamiętywanie

#### Automated

- [x] 3.1 Test kompletności słowników przechodzi dla sześciu języków — 9642d971
- [x] 3.2 E2E: wybór każdego kształtu pokazuje nową kartę w tym kształcie i zostaje po odświeżeniu, z profilem i bez profilu — 9642d971
- [x] 3.3 E2E: na Poziomie 1 lista ma tylko Kwadraty i Plaster miodu, a Serce wraca po powrocie na Poziom 2 — 9642d971
- [x] 3.4 E2E: przełączenie profilu z kartą na ekranie rysuje kształt i poziom nowego profilu — 9642d971
- [x] 3.5 E2E: zmiana postaci nie zmienia ścian, a drugi Drukuj pyta o ponowny druk także w nowym kształcie — 9642d971
- [x] 3.6 E2E: układ paska na telefonie z trzema kontrolkami spełnia dzisiejsze reguły — 9642d971
- [x] 3.7 `npm test`, `npm run lint`, `npm run depcruise`, `npx astro check`, `npm run build`, `npm run smoke` i pełne e2e na projektach Chromium są zielone — 9642d971
- [x] 3.8 `node scripts/build-thumbnails.mjs` nie zmienia miniatury labiryntu — 9642d971

#### Manual

- [ ] 3.9 Pasek, lista kształtów i karta są wygodne na telefonie i na komputerze
- [ ] 3.10 Nazwy i opisy kształtów brzmią naturalnie po polsku i angielsku

### Phase 4: Próby i domknięcie

#### Automated

- [x] 4.1 `npm run mutate:maze` zawężone do nowych plików kończy się, a każdy ocalały mutant ma decyzję w `reviews/stryker-results.md` — fa0a8014
- [x] 4.2 `npm test`, `npm run lint`, `npm run depcruise`, `npx astro check`, `npm run build` i pełne e2e na projektach Chromium są zielone po poprawkach — fa0a8014

#### Manual

- [ ] 4.3 Wydruk ze strony: każdy kształt na Poziomach 2, 3 i 6 to jedna strona A4 z marginesem 10 mm i czytelnymi ścianami, także na drukarce czarno-białej
- [ ] 4.4 Druk z telefonu (Safari, Chrome i Brave na iOS) daje jedną stronę dla Koła i Dużego sześcianu
- [ ] 4.5 Dziecko rozwiązuje kartę w co najmniej dwóch nowych kształtach i rozumie, gdzie jest start i meta, a w sześcianach, że droga przechodzi przez krawędź

### Phase 5: Trudniejsze kształty

#### Automated

- [x] 5.1 Testy trudności: mediana drogi w każdym nowym kształcie od Poziomu 2 to co najmniej około 65% drogi w Kwadratach i rośnie z poziomem — 049412bd
- [x] 5.2 Test doboru: w Plastrze miodu najlepsza z 20 kart, w pozostałych kształtach najlepsza z 10 kart o najdłuższej drodze z 60 — 049412bd
- [x] 5.3 Testy alejki: Koło od Poziomu 3 ma o jeden pierścień więcej i alejkę węższą najwyżej o około 20%, reszta różni się najwyżej o 10% — 049412bd
- [x] 5.4 `npm test`, `npm run lint`, `npm run depcruise`, `npx astro check`, `npm run build` i e2e kształtów labiryntu są zielone — 049412bd

#### Manual

- [ ] 5.5 Koło i Duży sześcian na Poziomie 3 są odpowiednio trudne
- [x] 5.6 Testy mutacyjne zmienionych linii `shaped.ts` i `cell-grid.ts` powtórzone po scaleniu — fa0a8014
