# Sudoku na ekranie (S-56) — plan implementacji

## Overview

Na `/sudoku` dochodzi przycisk „Rozwiąż na ekranie”. Otwiera on pełnoekranowy widok gry z pokazaną kartą: przedszkolak wstawia symbole stuknięciem, sprawdza planszę przyciskiem ✓, a po dobrym rozwiązaniu chwali go postać. Druk się nie zmienia, a gra niczego nie zapisuje. Kontrakt: PRD v7 — US-43, FR-053, Business Logic „Karty na ekranie”, NFR o sudoku na ekranie; roadmapa S-56.

## Current State Analysis

Za `context/changes/sudoku-on-screen/research.md` i `context/changes/interactive-cards-sudoku/frame.md`:

- Strona sudoku (`src/components/SudokuGenerator.tsx:50-170`) ma już wszystko, czego gra potrzebuje: pokazaną kartę `view.verified.card` (`SudokuCard` z `givens`, `solution`, `shapes`, `symbols`, `size`; `src/lib/sudoku/generate.ts:18-29`), kolory `memory.settings.colors` i postać `bar.character` / `bar.characterSrc` (`null` przy „Brak”; `src/hooks/useBarCharacter.ts:21,37`). Nowa karta z tymi samymi ustawieniami to `generateSheet(sheet, sudokuEngine, memory.settings, Math.random)` (`SudokuGenerator.tsx:58-60`), które nie powtarza poprzedniej karty (`src/lib/sheet-state.ts:30-32`).
- Wiersz Generuj / Drukuj rysuje wspólna powłoka `CardPage` (`src/components/CardPage.tsx:174-190`), w bloku `print:hidden` (`:171`).
- Reguły druku dotyczą każdego `svg` w `#worksheet-home` (`src/components/GeneratorShell.astro:107-130`). Test druku czyta pierwszy `<svg className={cn(...)}>` z `SudokuGenerator.tsx` (`src/lib/sheet/print-contract.test.ts:258-267,741`) i pinuje listy klas `print:hidden` w `CardPage.tsx` i `SudokuGenerator.tsx` (`:128-131,144-149,276-279`).
- Radix `Dialog` (`src/components/ui/dialog.tsx:17-36`) daje portal do `body`, pułapkę fokusu i overlay z `print:hidden`.
- W `src/` nie ma `history.pushState`/`popstate`, Fullscreen API, `createPortal` ani własnych `@keyframes`; animacje to dziś `tw-animate-css` (`src/styles/global.css:1-2`).
- Testy: `node --experimental-strip-types --test` na jawnej liście w `package.json:12`, pilnowanej przez `src/lib/test-script.test.ts:28-37`. Testów komponentów React nie ma, a komponenty sprawdza Playwright. E2E w CI: `chromium`, `phone-360`, `pixel-7`, `tablet-768` (`playwright.config.ts:37-55`).
- Zachowanie wzorcowe to makieta `context/changes/interactive-cards-sudoku/mockup.mts:270-688`. Makieta nie jest kodem produktu, a strona `/mockup-sudoku.html` zostaje.

## Desired End State

- Rodzic generuje kartę na `/sudoku`; przycisk „Rozwiąż na ekranie” jest aktywny przy pokazanej karcie, także po wydruku. Inne strony kart go nie mają.
- Widok gry zakrywa cały ekran (bez paska, rogu profilu i stopki), nie ma tekstu do czytania, nie drukuje się. Pokazuje planszę z tej karty (pola podane na szarym tle, nieedytowalne), paletę (symbole w kolejności ramki „Użyj:” + gumka) i ✓.
- Wstawianie: stempel albo „pole, potem symbol”, gumka tak samo, szarzenie wykorzystanych symboli, klawiatura na komputerze. ✓ aktywny przy pełnej planszy, po sprawdzeniu dopiero po zmianie planszy.
- Złe sprawdzenie: przerywana ramka w kolorze tekstu na złych polach; ramka znika z pola, gdy dziecko je zmieni; dobra odpowiedź nigdy nie jest pokazana. Wariant siedzi w jednym komponencie, który S-57 może podmienić.
- Dobre rozwiązanie: postać (albo nic przy „Brak”) wskakuje na planszę, podskakuje i zostaje na niej do nowej planszy albo wyjścia; lecą gwiazdki; ✓ zamienia się w przycisk nowej planszy, który układa nową kartę z tymi samymi ustawieniami i zastępuje nią kartę strony.
- Wyjście: strzałka do tyłu w lewym górnym rogu (jedno stuknięcie) albo Wstecz przeglądarki. Gdy gra trwa (co najmniej jedno pole dziecka wypełnione, plansza nierozwiązana), oba wyjścia pokazują okienko „Gra trwa. Wyjść?” z dużym „Zostań” i mniejszym „Wyjdź”; przy pustej albo rozwiązanej planszy wychodzą od razu (decyzja użytkowniczki 2026-11-30, zamiast przytrzymania). Esc nie zamyka. Po wyjściu strona pokazuje kartę, którą dziecko ostatnio miało, a Drukuj działa jak dotąd. Gra nie zapisuje nic w profilu ani w `localStorage`.
- Mieści się bez przewijania na telefonie w pionie i w poziomie, tablecie i komputerze; pole 9×9 ≥ 38 px przy szerokości 360 px, pole 4×4 ≥ 85 px, przycisk palety ≥ 56 px. Przy „ogranicz ruch” bez animacji.
- „Jak to działa” wspomina w opisie sudoku (trzy zdania), że kartę można rozwiązać na ekranie.

### Key Discoveries:

- Kolejność palety = kształty karty posortowane po `SUDOKU_SHAPES` (`src/lib/sudoku/shape-list.ts:62-63`), a nie po indeksie symbolu (`card.shapes[i]` to kształt symbolu `i`, `generate.ts:22-23`); cyfry rosnąco. Klawisze 1–N idą tą kolejnością (`mockup.mts:396-399,663-688`).
- Sprawdzenie porównuje pola niepodane z `solution` (`mockup.mts:504`); generator gwarantuje jedno rozwiązanie (`generate.ts:31-40`).
- Komponenty nie mogą importować `generate.ts` w czasie działania (`.dependency-cruiser.cjs:130-143`); typy wolno. Moduły `src/lib` importują się ścieżką względną z `.ts` (`src/lib/sudoku/engine.ts:5-8`).
- Rysunki i kredki są gotowe: `sudokuShapePath` (`src/lib/sudoku/shapes.ts`), `sudokuShapeInk` (`src/lib/sudoku/colors.ts:20-22`), `sudokuBlock` (`src/lib/sudoku/block.ts`).
- Przy 360 px i marginesach jak w makiecie (padding 10 px, margines viewBoxa 12/912) pole 9×9 ma ok. 37 px (research, Open Question 4) — marginesy trzeba zmniejszyć.

## What We're NOT Doing

- Wariant po złym sprawdzeniu inny niż ramka (S-57) ani trzęsienie planszy z makiety.
- „Jak poszło”, liczniki, czasy, historia, zapis trwającej gry, `localStorage` (S-58); gra nie przetrwa przeładowania strony.
- Inne karty na ekranie, tryb na stronie głównej, głos postaci, podpowiedzi w trakcie poza szarzeniem, przeciąganie.
- Postać w trakcie gry (tylko przy pochwale).
- Fullscreen API przeglądarki (iPhone go nie obsługuje dla elementów); widok przykrywa okno.
- Zmiana `<meta viewport>` w `src/layouts/Layout.astro` (dotknęłaby wszystkich stron).
- Spacja jako klawisz gry (US-43 jej nie wymienia).
- Ukrywanie przycisku przy 4×4 (PRD OQ 24; startowo jest na każdym rozmiarze).
- Usuwanie `/mockup-sudoku.html` i `mockup.mts`.
- Stryker dla gry (S-59) i aktualizacja `test-plan.md` (S-60).

## Implementation Approach

Trzy warstwy, jak w innych kartach (AGENTS.md: reguły w module, React tylko do interakcji):

1. **Zasady gry** jako czysta funkcja w `src/lib/sudoku/play.ts`: stan gry i przejścia (stuknięcie w pole, w paletę, klawisz, sprawdzenie), szarzenie, kolejność palety. Bez DOM, testowane `node --test`.
2. **Widok gry** `src/components/SudokuPlay.tsx` (z drobnymi komponentami obok) w portalu radix `Dialog` na pełnym ekranie, z `print:hidden`, poza `#worksheet-home`. Trzyma stan z `play.ts`, rysuje planszę jednym skalowanym SVG (jak makieta), paletę, ✓, ramki błędu, pochwałę i przycisk wyjścia; obsługuje Wstecz (`pushState` / `popstate`) i pytanie przy wyjściu z trwającej gry.
3. **Wejście**: opcjonalny prop w `CardPage` dla trzeciego przycisku i stan „gra otwarta” w `SudokuGenerator`, który przekazuje kartę, kolory, postać i „nowa plansza” (= Generuj strony).

Fazy to osobne PR-y do `main`; przed każdym `/10x-impl-review`.

## Critical Implementation Details

- **Wstecz i wyjście**: otwarcie gry robi `history.pushState`; `popstate` zamyka widok. Każde zamknięcie gry, które nie przyszło z `popstate` (strzałka, „Wyjdź” w okienku, nieudana nowa plansza, karta strony przestała być pokazana z innego powodu, np. zmiana profilu z drugiej karty przeglądarki), idzie przez `history.back()`, żeby wpis historii nie został i pierwszy Wstecz nie był „martwy”. `SudokuGenerator` nie odmontowuje gry po cichu: gdy widok przestaje być `showing`, zamyka ją tą samą drogą. Zamknięcie z `popstate` nie może znowu wołać `back()`. Wstecz w trwającej grze: `popstate` już zdjął wpis, więc widok od razu wpisuje go ponownie (`pushState`) i pokazuje okienko; „Wyjdź” woła wtedy `history.back()`, a „Zostań” tylko zamyka okienko.
- **Druk w trakcie gry**: Ctrl+P przy otwartej grze drukuje kartę strony (widok gry ma `print:hidden`, a `beforeprint` w `CardPage.tsx:103-109` oznacza kartę jako wydrukowaną). Nie dodawać klas `print:hidden` w `CardPage.tsx` ani `SudokuGenerator.tsx` (pinowane listy) i nie stawiać nowego `<svg className={cn(...)}>` w `SudokuGenerator.tsx` przed `SudokuSheet`.
- **Nowa plansza**: wywołuje generowanie strony; jeśli wynik nie jest `showing` (np. brak kolejnej karty), gra się zamyka (przez `history.back()`), a strona pokazuje przyczynę jak po nieudanym Generuj.
- **Gra startuje od nowa przy każdej nowej karcie** (`card.key`), więc stan nie przecieka między planszami.

## Faza 1: Słownik i zasady gry

### Overview

Nazwy nowych pojęć w słowniku i czysty moduł zasad gry z testami. Ekran się nie zmienia.

### Changes Required:

#### 1. Słownik

**File**: `context/domain/glossary.md`

**Intent**: Dopisać pojęcia gry na ekranie przed kodem (AGENTS.md), żeby kod, testy i opisy używały tych samych nazw.

**Contract**: Nowa sekcja „## Karty na ekranie” w tym samym formacie tabeli (`Termin | Znaczy | W kodzie | Nie nazywaj`), m.in.: Widok gry (`SudokuPlay`; nie „tryb gry”, „modal”), Pole podane (`givens`; nie „podpowiedź”), Pole dziecka (`PlayState.cells`), Paleta (`sudokuPaletteOrder`; nie „legenda”, „ramka »Użyj:«” — to druk), Stempel (`PlayState.tool`; nie „pędzel”), Gumka (`"eraser"`), Wykorzystany symbol / szarzenie (`sudokuUsedSymbols`; nie „zablokowany”), Sprawdzenie ✓ (`checkPlay`, `canCheck`; nie „walidacja”), Złe pole (`PlayState.wrong`), Pochwała, Nowa plansza, Wyjście (pierwotnie „Wyjście przytrzymaniem”; zmienione 2026-11-30 w fazie 2). Wpis w „Czego jeszcze nie ma w kodzie” dla „Jak poszło” (S-58).

#### 2. Moduł zasad gry

**File**: `src/lib/sudoku/play.ts` (nowy)

**Intent**: Jedno miejsce z regułami gry z US-43, niezależne od widoku, żeby S-57 i kolejne karty na ekranie mogły je czytać i żeby dało się je testować bez przeglądarki.

**Contract**: Niezmienny stan i funkcje czyste; importy względne z `.ts`, z `generate.ts` tylko typ `SudokuCard`.

- `PlayState { cells: (number | null)[] /* płasko, n*n */; selected: number | null; tool: number | "eraser" | null; dirty: boolean; solved: boolean; wrong: readonly number[] }`.
- `startPlay(card)`: `cells` z `givens`, `dirty: true`, reszta pusta.
- `sudokuPaletteOrder(card): number[]` — indeksy symboli w kolejności palety (kształty wg `SUDOKU_SHAPES`, cyfry rosnąco).
- `tapCell(state, card, i): { state; given: boolean }` — po rozwiązaniu bez zmian; pole podane → `given: true`, bez zmiany stanu (widok błyska); bez narzędzia zaznacza / odznacza pole; gumka czyści; stempel wstawia, ten sam symbol w polu → czyści.
- `tapTool(state, value: number | "eraser")` — przy zaznaczonym polu i bez narzędzia wstawia raz i odznacza pole; inaczej włącza / wyłącza stempel (zdejmując zaznaczenie).
- `pressKey(state, card, key: string)` — strzałki przesuwają `selected` (pierwsza strzałka bez zaznaczenia → pole 0; lewo/prawo bez zawijania między wierszami); `"1"`…`String(n)` wstawiają symbol z palety w zaznaczone pole niepodane; `Backspace`/`Delete` czyszczą; `Enter` sprawdza, gdy `canCheck`. Zwraca stan bez zmian dla innych klawiszy.
- Każda zmiana wartości pola: `dirty = true` i to pole znika z `wrong`.
- `sudokuUsedSymbols(state, card): Set<number>` — symbole, których na planszy (podane + dziecka) jest ≥ n.
- `canCheck(state)` — plansza pełna, `dirty`, nie `solved`.
- `checkPlay(state, card)` — `dirty = false`; `wrong` = pola niepodane różne od `solution`; pusta lista → `solved = true`, `selected = null`, `tool = null`.

#### 3. Testy

**File**: `src/lib/sudoku/play.test.ts` (nowy), `package.json` (skrypt `test`)

**Intent**: Przypiąć każde zachowanie z US-43 na prawdziwych kartach z `generateSudokuCard` (4×4 kształty, 6×6 cyfry, 9×9), łącznie z przypadkami brzegowymi.

**Contract**: Dopisany do listy w `package.json:12` (test `test-script.test.ts` tego wymaga). Przypadki: kolejność palety ≠ kolejność symboli; stempel wstawia i czyści tym samym symbolem; drugi tap w aktywny symbol wyłącza stempel; „pole, potem symbol” wstawia raz i nie włącza stempla; gumka jako stempel i po polu; pola podane nie zmieniają się ani przez tap, ani przez klawiaturę; szarzenie liczy podane + dziecka i zostaje używalne; ✓ dopiero przy pełnej planszy i znowu dopiero po zmianie; złe pola tylko spośród niepodanych, bez ujawniania rozwiązania w stanie; ramka znika tylko z poprawionego pola; rozwiązana plansza ignoruje dalsze stuknięcia; strzałki nie wychodzą poza planszę i nie zawijają wiersza.

### Success Criteria:

#### Automated Verification:

- Testy jednostkowe przechodzą: `npm test`
- Lint bez błędów: `npm run lint`
- Zależności bez błędów: `npm run depcruise`
- Typy: `npx astro check`

#### Manual Verification:

- Hasła w słowniku czytelne i zgodne z nazwami w `play.ts`

**Implementation Note**: Po fazie `/10x-impl-review`, potem PR do `main`; przed kolejną fazą czekamy na potwierdzenie.

---

## Faza 2: Widok gry i wejście do niego

### Overview

Przycisk na stronie sudoku i cały widok gry z pochwałą, nową planszą i wyjściem; zdanie na „Jak to działa”; e2e podstawowego przebiegu na `chromium`.

### Changes Required:

#### 1. Trzeci przycisk w powłoce stron kart

**File**: `src/components/CardPage.tsx`

**Intent**: Miejsce na „Rozwiąż na ekranie” obok Drukuj tylko dla stron, które go podają.

**Contract**: Opcjonalne propsy `onPlay?: () => void` i `playDisabled?: boolean`. Bez `onPlay` nic się nie zmienia. Z `onPlay` (tylko po pokazaniu karty): na telefonie przycisk w osobnym wierszu pod Generuj i Drukuj, na pełną szerokość; od `sm` w tym samym wierszu, między Generuj a Drukuj albo za Drukuj. Ten sam `ACTION_BUTTON_CLASS`, wariant `outline`, ikona z `lucide-react`, tekst „Rozwiąż na ekranie”. Żadnej nowej klasy z `print:hidden` (blok już jest `print:hidden`).

#### 2. Strona sudoku

**File**: `src/components/SudokuGenerator.tsx`

**Intent**: Otwierać grę z pokazaną kartą i podłączyć „nowa plansza” do Generuj strony.

**Contract**: Stan `playing`. `onPlay` otwiera grę; `playDisabled` = `view.kind !== "showing" || waitingForChild`. Gdy `playing && view.verified !== null`, renderuje `<SudokuPlay card colors={colors && card.symbols === "shapes"} characterId characterSrc onNewBoard={handleGenerate} onClose={() => setPlaying(false)} />`. Gdy widok przestaje być `showing` przy otwartej grze (nieudana nowa plansza albo inna przyczyna), gra zamyka się przez `history.back()` (Critical Implementation Details), a nie przez odmontowanie. Bez klas `print:hidden` i bez nowego `<svg className={cn(...)}>` w tym pliku.

#### 3. Widok gry

**File**: `src/components/SudokuPlay.tsx` (nowy; mniejsze części obok, np. `SudokuPlayBoard.tsx`, `SudokuPlayPraise.tsx`, `PlayExitButton.tsx`)

**Intent**: Pełnoekranowy widok z US-43, bez tekstu do czytania, z zachowaniem z makiety (`mockup.mts:150-688` bez części S-58).

**Contract**:

- Radix `Dialog` otwarty, treść `DialogPrimitive.Content` na `fixed inset-0`, tło `bg-background`, `z-50`, `print:hidden`, `touch-action: manipulation`, `select-none`, bez przewijania, safe-area. `onEscapeKeyDown` → `preventDefault`. Dostępna nazwa (np. `aria-label="Sudoku na ekranie"`) i `DialogTitle` tylko dla czytników.
- Układ: siatka jak w makiecie — plansza zajmuje resztę miejsca (jedno SVG, kwadratowe, skalowane), pod nią paleta i ✓; w poziomie (`orientation: landscape` i szerokość/wysokość ≥ 5/4) plansza po lewej, paleta i ✓ po prawej. Marginesy dobrane tak, żeby pole 9×9 przy 360 px miało ≥ 38 px.
- Plansza: pola podane tło `var(--muted)`, pola dziecka `var(--card)`; linie cienkie `var(--muted-foreground)`, bloków i ramka `var(--foreground)` wg `sudokuBlock`; kształty `sudokuShapePath` + `sudokuShapeInk` (kontur bez kolorów, wypełnienie z kolorami), cyfry w `var(--foreground)`. Zaznaczone pole obramowane `var(--primary)`. Każde pole to przycisk / `role="button"` z `aria-label` i atrybutami `data-cell`, `data-given`, `data-symbol` (dla e2e). Plansza gry to `role="group"` o nazwie „Plansza”, nie `role="img"` „Sudoku” (tę nazwę ma karta A4, której szukają istniejące testy).
- Paleta: przyciski w kolejności `sudokuPaletteOrder`, potem gumka; `aria-label` = nazwa kształtu (`SUDOKU_SHAPE_NAMES`) albo cyfra, „Gumka”; aktywny stempel wyróżniony (`ring`), wykorzystany przygaszony, ale klikalny (`aria-pressed` dla stempla). Bok ≥ 56 px.
- ✓: okrągły przycisk z ikoną (`aria-label="Sprawdź"`), `disabled` gdy `!canCheck`. Po rozwiązaniu w tym miejscu przycisk nowej planszy (ikona strzałki, `aria-label="Nowa plansza"`), który woła `onNewBoard`; stan gry resetuje się przy zmianie `card.key`.
- Złe sprawdzenie: komponent `WrongCellMark` (jedyne miejsce wariantu, do podmiany w S-57) — przerywana zaokrąglona ramka `var(--foreground)` na każdym polu z `wrong` i lekkie poruszenie kształtu.
- Stuknięcie w pole podane: krótki błysk tego pola.
- Pochwała: gdy `characterSrc !== null`, `<img>` postaci wskakuje na środek planszy (ok. 55% boku), podskakuje i zostaje, aż przyjdzie nowa plansza albo wyjście; gwiazdki (16, kształt `star`, kredki `--symmetry-*`) wylatują ze środka i znikają; przy „Brak” same gwiazdki. Wszystko `pointer-events: none`.
- Wyjście (decyzja 2026-11-30, zamiast przytrzymania): strzałka do tyłu (ikona `ArrowLeft`) w lewym górnym rogu z safe-area, `aria-label="Wyjdź"`. Stuknięcie: przy pustej albo rozwiązanej planszy wyjście od razu; gdy gra trwa (`playInProgress` w `play.ts`: jakiekolwiek pole dziecka wypełnione i nie `solved`), okienko dla rodzica (radix `Dialog` nad widokiem gry) „Gra trwa. Wyjść?” z jednym zdaniem „Plansza nie zostanie zapisana.”, dużym wyróżnionym „Zostań” (fokus domyślny) i mniejszym „Wyjdź”. To jedyny tekst widoku gry. `contextmenu` zablokowane w widoku.
- Historia: przy otwarciu `history.pushState`; `popstate` bez trwającej gry → `onClose`; `popstate` w trwającej grze → ponowny `pushState` i to samo okienko; wyjście strzałką albo „Wyjdź” → `history.back()`.
- Klawiatura: `keydown` na treści widoku → `pressKey` to jedyna droga dla strzałek, cyfr, Backspace/Delete i Enter; blokuje domyślne zachowanie (`preventDefault`), więc Enter na polu albo palecie z fokusem nie robi dodatkowo „kliku”. Strzałka wyjścia obsługuje swoje klawisze sama i zatrzymuje je (`stopPropagation`), żeby Enter na niej nie sprawdzał planszy.
- Gra nie woła `localStorage`, profilu ani `useCardSettings`.

#### 4. Animacje i „ogranicz ruch”

**File**: `src/styles/global.css` (albo blok stylów komponentu)

**Intent**: Animacje wstawienia, błysku, ramki, wskoku postaci i gwiazdek, wyłączone przy `prefers-reduced-motion: reduce` (postać wtedy po prostu stoi na planszy, gwiazdki się nie pokazują albo stoją bez ruchu).

**Contract**: Nowe `@keyframes` bez kolorów w hex i bez `--pk-*`; kolory tylko z tokenów. Czasy jak w makiecie: wstawienie 0,25 s, błysk ok. 0,3 s, wskok 2,2 s (bez zniknięcia na końcu), gwiazdki 1,1 s z opóźnieniem do 0,25 s.

#### 5. „Jak to działa”

**File**: `src/lib/cards.ts:137-145`

**Intent**: Opis sudoku mówi, że kartę można rozwiązać na ekranie, i zostaje w trzech zdaniach (zasada pola `description`).

**Contract**: Pole `description` wpisu `sudoku` przeredagowane do trzech zdań, z jednym zdaniem o „Rozwiąż na ekranie”.

#### 6. Testy

**Files**: `src/lib/sheet/print-contract.test.ts`, `tests/e2e/sudoku-on-screen.spec.ts` (nowy)

**Intent**: Przypiąć, że widok gry nie drukuje się, a przebieg z US-43 działa w przeglądarce.

**Contract**:

- `print-contract.test.ts`: korzeń treści `SudokuPlay.tsx` ma `print:hidden`; istniejące asercje sudoku bez zmian.
- E2E (`// Provenance: sudoku-on-screen (S-56)`, projekt `chromium`): przycisk wyłączony przed kartą i widoczny tylko na `/sudoku` (sprawdzić jedną inną stronę karty); otwarcie pokazuje planszę bez paska, rogu profilu i stopki; pola podane nieedytowalne; rozwiązanie 4×4 stemplem (rozwiązanie liczone w teście z `data-given`), złe sprawdzenie zostawia ramki tylko na złych polach i ✓ wyłączony do zmiany; dobre rozwiązanie pokazuje pochwałę i „Nowa plansza”, która zmienia `data-card-key` karty strony; „pole, potem symbol” i klawiatura (strzałki, cyfra, Backspace, Enter); Esc nie zamyka; strzałka przy pustej planszy wychodzi od razu, a po wyjściu kolejny Wstecz opuszcza `/sudoku` (bez martwego wpisu); w trwającej grze strzałka i Wstecz pokazują okienko, „Zostań” zostawia planszę bez zmian, „Wyjdź” wraca do strony z tym samym `data-card-key`; po rozwiązaniu strzałka wychodzi bez okienka; `emulateMedia({ media: "print" })` przy otwartej grze — widok gry niewidoczny; `localStorage` bez nowych kluczy po grze.

### Success Criteria:

#### Automated Verification:

- Testy jednostkowe przechodzą: `npm test`
- Lint bez błędów: `npm run lint`
- Zależności bez błędów: `npm run depcruise`
- Typy: `npx astro check`
- Build: `npm run build`
- E2E nowego specu i istniejących specy sudoku: `npx playwright test tests/e2e/sudoku-on-screen.spec.ts tests/e2e/sudoku-*.spec.ts --project=chromium`

#### Manual Verification:

- W przeglądarce w aplikacji (komputer): przebieg gry od otwarcia do nowej planszy, pochwała z postacią, z własnym obrazkiem i przy „Brak”, kolory włączone i wyłączone, cyfry 6×6
- Drukuj po wyjściu z gry drukuje tę samą kartę A4 co przed grą (podgląd druku)

**Implementation Note**: Po fazie `/10x-impl-review`, potem PR do `main`; przed kolejną fazą czekamy na potwierdzenie.

---

## Faza 3: Układ na telefonach i tabletach

### Overview

Dowód, że gra mieści się i daje się obsłużyć palcem na każdym ekranie z CI, poprawki układu, które to wykaże, i ręczne sprawdzenie na prawdziwych urządzeniach.

### Changes Required:

#### 1. E2E układu

**File**: `tests/e2e/sudoku-on-screen-layout.spec.ts` (nowy), `tests/e2e/phone-layout.spec.ts`

**Intent**: Przypiąć wymiary z PRD na projektach `phone-360`, `pixel-7`, `tablet-768`, `chromium` oraz telefonie w poziomie (viewport ustawiony w specu, np. 780×360).

**Contract**: Dla 4×4, 6×6 i 9×9 (kształty) i 9×9 cyfry: plansza, paleta i ✓ w całości w oknie, brak przewijania (`scrollHeight ≤ innerHeight`, brak przewijania w bok); pole 9×9 ≥ 38 px przy 360 px; pole 4×4 ≥ 85 px na telefonie w pionie; przycisk palety ≥ 56 px; strzałka wyjścia nie nachodzi na planszę ani paletę; postać i gwiazdki nie zasłaniają przycisku nowej planszy. `phone-layout.spec.ts`: na stronie sudoku Generuj, Drukuj i „Rozwiąż na ekranie” nie nachodzą na siebie.

Uwaga (2026-11-30): wiersz 3.3 w Progress wspomina przytrzymanie strzałki; po zmianie wyjścia sprawdza się zamiast tego wyjście strzałką i okienko „Gra trwa. Wyjść?” (strzałka i Wstecz), a nie przytrzymanie.

#### 2. Poprawki układu

**File**: `src/components/SudokuPlay.tsx` i części

**Intent**: Usunąć to, co e2e wykaże (marginesy, rozmiar palety w poziomie, zawijanie palety 9×9).

**Contract**: Bez zmian zachowania; tylko klasy / wymiary.

### Success Criteria:

#### Automated Verification:

- E2E układu i całości na projektach CI: `npx playwright test --project=chromium --project=phone-360 --project=pixel-7 --project=tablet-768`
- Testy jednostkowe, lint, zależności, typy: `npm test`, `npm run lint`, `npm run depcruise`, `npx astro check`

#### Manual Verification:

- Użytkowniczka na iPhonie w Safari, Chrome i Brave (staging): gra w pionie i w poziomie bez przewijania, stuknięcia trafiają, przytrzymanie strzałki wychodzi, a krótkie stuknięcie nie, Wstecz wraca do karty, druk po grze to jedna strona A4
- Użytkowniczka na tablecie z Androidem: to samo
- Opcjonalnie ręczne uruchomienie `e2e-phone.yml` (WebKit `iphone-13`)

**Implementation Note**: Po fazie `/10x-impl-review`, potem PR do `main`.

---

## Testing Strategy

### Unit Tests:

- `src/lib/sudoku/play.test.ts`: wszystkie przejścia stanu z fazy 1, na prawdziwych kartach 4×4, 6×6 i 9×9.
- `print-contract.test.ts`: widok gry poza drukiem; dotychczasowe kontrakty sudoku bez zmian.

### Integration Tests:

- `tests/e2e/sudoku-on-screen.spec.ts`: przebieg z US-43 na `chromium` (faza 2).
- `tests/e2e/sudoku-on-screen-layout.spec.ts` i `phone-layout.spec.ts`: wymiary i brak przewijania na telefonach, tablecie i w poziomie (faza 3).

### Manual Testing Steps:

1. Na stagingu wygenerować sudoku 4×4, stuknąć „Rozwiąż na ekranie”, rozwiązać stemplem, celowo raz źle — zobaczyć ramki, poprawić, ✓, pochwała, nowa plansza.
2. Strzałka w rogu przy pustej planszy — wyjście od razu; w trakcie gry strzałka i Wstecz (także gest wstecz) — okienko „Gra trwa. Wyjść?”; „Zostań” wraca do gry bez zmian, „Wyjdź” do tej samej karty.
3. Drukuj po grze — jedna strona A4 z kartą, bez widoku gry.
4. Powtórzyć na iPhonie (Safari, Chrome, Brave) i tablecie z Androidem, w pionie i w poziomie.

## Performance Considerations

Plansza do 81 pól i paleta do 10 przycisków; zmiana stanu to kopia tablicy 81 elementów. Nowa plansza używa tego samego generowania co Generuj (NFR: do 5 s, także 9×9 trudny).

## Migration Notes

Nie dotyczy: gra nie zapisuje danych, profile i ostatnie parametry bez zmian.

## References

- Research: `context/changes/sudoku-on-screen/research.md`
- Framing i makieta: `context/changes/interactive-cards-sudoku/frame.md`, `mockup.mts`, `mockup-notes.md`
- PRD: `context/foundation/prd.md` — US-43, FR-053, Business Logic „Karty na ekranie”
- Roadmapa: `context/foundation/roadmap.md` — S-56
- Wzory: `src/components/SudokuGenerator.tsx:172-347` (rysowanie planszy), `src/components/ui/dialog.tsx:17-119`, `tests/e2e/sudoku-reprint.spec.ts`, `tests/e2e/phone-layout.spec.ts:189-300`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Słownik i zasady gry

#### Automated

- [x] 1.1 Testy jednostkowe przechodzą: `npm test` — 81467ef6
- [x] 1.2 Lint bez błędów: `npm run lint` — 81467ef6
- [x] 1.3 Zależności bez błędów: `npm run depcruise` — 81467ef6
- [x] 1.4 Typy: `npx astro check` — 81467ef6

#### Manual

- [x] 1.5 Hasła w słowniku czytelne i zgodne z nazwami w `play.ts`

### Phase 2: Widok gry i wejście do niego

#### Automated

- [x] 2.1 Testy jednostkowe przechodzą: `npm test` — b01f5155
- [x] 2.2 Lint bez błędów: `npm run lint` — b01f5155
- [x] 2.3 Zależności bez błędów: `npm run depcruise` — b01f5155
- [x] 2.4 Typy: `npx astro check` — b01f5155
- [x] 2.5 Build: `npm run build` — b01f5155
- [x] 2.6 E2E nowego specu i istniejących specy sudoku: `npx playwright test tests/e2e/sudoku-on-screen.spec.ts tests/e2e/sudoku-*.spec.ts --project=chromium` — b01f5155

#### Manual

- [x] 2.7 W przeglądarce w aplikacji (komputer): przebieg gry od otwarcia do nowej planszy, pochwała z postacią, z własnym obrazkiem i przy „Brak”, kolory włączone i wyłączone, cyfry 6×6 — b01f5155
- [x] 2.8 Drukuj po wyjściu z gry drukuje tę samą kartę A4 co przed grą (podgląd druku) — b01f5155

### Phase 3: Układ na telefonach i tabletach

#### Automated

- [x] 3.1 E2E układu i całości na projektach CI: `npx playwright test --project=chromium --project=phone-360 --project=pixel-7 --project=tablet-768` — 9f06cfec
- [x] 3.2 Testy jednostkowe, lint, zależności, typy: `npm test`, `npm run lint`, `npm run depcruise`, `npx astro check` — 9f06cfec

#### Manual

- [x] 3.3 Użytkowniczka na iPhonie w Safari, Chrome i Brave (staging): gra w pionie i w poziomie bez przewijania, stuknięcia trafiają, przytrzymanie strzałki wychodzi, a krótkie stuknięcie nie, Wstecz wraca do karty, druk po grze to jedna strona A4
- [x] 3.4 Użytkowniczka na tablecie z Androidem: to samo
- [x] 3.5 Opcjonalnie ręczne uruchomienie `e2e-phone.yml` (WebKit `iphone-13`)
