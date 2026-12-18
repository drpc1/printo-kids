# Kodowanie na ekranie (S-68) Implementation Plan

## Overview

Widok gry karty kodowania (PRD US-50, FR-061, GitHub 621). Rodzic stuka „Rozwiąż na ekranie”.

- W trybie Zapisz dziecko wstawia strzałki z palety w pola pod kratką. Na Poziomie 4 wpisuje polecenia „n →” z dwóch palet: liczby 1–9 oraz strzałek z gumką. Po wypełnieniu pola zaznaczenie przechodzi na następne puste pole. Po ✓ postać idzie po strzałkach dziecka.
- W trybie Wykonaj dziecko stuka obrazek, do którego prowadzą podane strzałki.

Za dobre rozwiązanie chwali je postać. Decyzje z makiety są w `mockup-decisions.md`, reguły w US-50, a stan kodu w `research.md`.

## Current State Analysis

- Strona `src/components/CodingGenerator.tsx` nie ma `playing`, `onPlay` ani `playDisabled` (`:111-117`). Wpis `kodowanie` w `src/lib/cards.ts:55-62` nie ma `onScreen`.
- Karta `CodingCard` (`src/lib/coding/card.ts:17-29`) ma `blocked`, `start`, `goal`, `path: Dir[]` (jedyna najkrótsza droga w Zapisz) i `targets` (trzy obrazki w Wykonaj).
- Polecenia pól to `groupSteps(card.path)` na Poziomie 4, a na pozostałych poziomach jeden krok na pole (`src/lib/coding/layout.ts:76`). Pola przykładu to pierwsze `exampleCells` pól w Zapisz (`layout.ts:99`; 1 / 1 / 2 / 2).
- Ruch o pole i sprawdzenie przeszkody: `step`, `isFree` (`src/lib/coding/search.ts:12`, `:21`). `walk` (`card.ts:73`) nie zatrzymuje się przed przeszkodą.
- Dziewięć kart ma już widok gry na `PlayShell`. Wzory:
  - reguły: `src/lib/sudoku/play.ts` (stempel i „pole, potem symbol”, `:60-91`), `src/lib/odd-one-out/play.ts` (wybór obrazka), `src/lib/number-maze/play.ts` (`wrongFrom`);
  - widok: `ShadowsPlay.tsx`;
  - podpięcie strony: `ShadowsGenerator.tsx:35`, `:117-120`, `:139-147`.
- `Arrow`, `Flag`, `Picture` i znacznik startu są lokalne w `src/components/CodingSheet.tsx` (`:50-145`, `:216-233`) i rysują w mm arkusza.
- Animacje gier to dziś tylko klatki CSS. Grep w `src` poza testami nie znalazł timera gry.

## Desired End State

Na stronie `/coding` przy pokazanej karcie jest „Rozwiąż na ekranie”.

**Widok gry:** kratka, przeszkody i postać na starcie (przy „Brak” kółko „Start”), meta albo trzy obrazki i pola jak na papierze.

**Zapisz:**

- Stempel i „pole, potem symbol” działają jak w sudoku. Na Poziomie 4 pole ma dwie części.
- Zaznaczenie przechodzi na następne puste pole.
- Po ✓ postać idzie krok po kroku. Droga za nią jest w kolorze akcentu, a od pierwszego kroku poza drogą karty bordowa.
- Przed przeszkodą albo brzegiem postać staje, trzęsie się, a pole dostaje ramkę.
- Gdy postać przeszła wszystkie pola i nie stoi na mecie albo doszła do niej dłuższą drogą, ramkę dostaje pierwsze pole różne od karty.
- Dobra droga kończy się na mecie pochwałą.

**Wykonaj:** obwódka wybranego obrazka. Zły obrazek dostaje bordową ramkę. Przy dobrym postać idzie do obrazka, potem jest pochwała.

**Ograniczony ruch:** widok od razu pokazuje stan końcowy.

**Klawiatura:** strzałki i cyfry wpisują, Backspace i Delete czyszczą, Enter sprawdza.

**Karta i układ:**

- Karta ma tag „Interaktywna” i zdanie o ekranie na „Jak to działa”.
- Wszystkie poziomy i oba tryby mieszczą się bez przewijania na każdym projekcie e2e, także na `phone-360` w poziomie.
- Na Poziomie 4 przyciski palet mogą mieć mniej niż 56 px, ale co najmniej 44 px.

**Porządki:** makieta zniknęła z `public/`, a S-68 ma w roadmapie status `done`.

### Key Discoveries:

- `PlayShell` szeroko (`play-wide`) ma trzy kolumny: plansza w środku z `aspect-(--board-aspect)`, kontrolki w prawej bez przewijania (`src/components/PlayShell.tsx:181-182`, `:204-217`). Lewa kolumna ma tylko strzałkę wyjścia (absolutnie, `:186-193`).
- `PaletteButton` ma co najmniej 56 px. W pionie rozmiar liczy się z `--tools`, szeroko jest to `clamp(56px,13vh,80px)` (`src/components/PlayControls.tsx:40`). Klasy łączy `cn()`, więc nadpisanie rozmiaru przez `className` jest możliwe.
- `PlayShell` blokuje domyślne działanie tylko dla `GAME_KEYS` (`PlayShell.tsx:11`). Cyfry obsługuje widok sam, jak `MathCrosswordPlay.tsx:84-99`.
- Ramka złego pola to `WrongCellMark` (`src/components/WrongCellMark.tsx`). Dwukolorowa droga jest w `NumberMazePlayBoard.tsx:268-307`, obwódka obrazka w `OddOneOutPlayBoard.tsx:102-116` (`data-ring`).
- Zasada animacji: stan spoczynkowy elementu jest stanem końcowym, a każda klatka ma parę `motion-reduce` (`src/styles/global.css:224-225`).
- Lista kart na ekranie jest przypięta w `src/lib/cards.test.ts:127-141`, `tests/e2e/catalog.spec.ts:523` i `tests/e2e/how-it-works.spec.ts:226`. „Kodowanie” wchodzi po „Cienie”.
- Nowy plik testu musi wejść do skryptu `test` w `package.json:12`; inaczej `src/lib/test-script.test.ts:33-37` nie przejdzie.

## What We're NOT Doing

- Stryker dla `coding/play.ts` (osobny kawałek S-71, zakres `on-screen-coding`).
- Aktualizacja `test-plan.md` (S-60).
- Zmiany w karcie do druku, generatorze, poziomach i ich kratce.
- Strzałki klawiatury jako kursor między polami (decyzja planu 2026-12-16: strzałki wpisują).
- Chodzenie po złym wyborze w trybie Wykonaj, bo zdradziłoby odpowiedź. Postać nie idzie też w Zapisz przed ✓.
- Podpowiedzi w trakcie gry i zapis gry.
- Mniejsze przyciski poza Poziomem 4.

## Implementation Approach

Podział jak w innych kartach:

- czyste reguły w `src/lib/coding/play.ts` z testami jednostkowymi;
- widok `CodingPlay` na `PlayShell`;
- plansza `CodingPlayBoard`, która rysuje stan.

`checkPlay` liczy od razu cały wynik sprawdzenia (`CodingCheck`): kratki, które przejdzie postać, pole każdego kroku, powód zatrzymania, pierwszy zły krok i pole z ramką. Reguły nie znają czasu, więc testy i przyszły Stryker nie zależą od zegara.

Faza 2 pokazuje ten wynik od razu, tak jak przy ograniczonym ruchu. Faza 3 dokłada odtwarzanie w czasie (hook w `src/hooks/`). Faza 4 ustawia rozmiary i układ według progów i mierzy je testem układu.

Każda faza kończy się `/10x-impl-review` i własnym PR do `main`.

## Critical Implementation Details

- **Dobre rozwiązanie w Zapisz.** Pola dziecka równe poleceniom karty pole po polu to to samo, co ta sama droga krok po kroku. Liczba pól jest równa liczbie maksymalnych biegów drogi karty. Dziecko, które podzieli bieg na dwa pola, nie ma już pola na inny bieg. Sprawdzenie porównuje więc pola z `groupSteps(card.path)` (Poziomy 1–3: kroki). Samo stanie na mecie nie wystarcza: Poziom 4 dopuszcza dłuższą drogę tą samą liczbą pól (US-50, decyzja 2026-12-16).
- **Pole z ramką.** Gdy postać się zatrzymała, ramkę dostaje pole kroku, który nie dał się wykonać. Inaczej ramkę dostaje pierwsze pole różne od polecenia karty. Takie pole zawsze istnieje, gdy rozwiązanie jest złe. Pierwszy zły krok to pierwszy indeks kroku, którego kierunek różni się od `card.path` pod tym samym indeksem, albo pierwszy indeks poza długością `card.path`.
- **Pochwała a przejście.** `checkPlay` ustawia `solved: true` od razu. Od fazy 3 widok podaje `PlayShell` `praise` dopiero po końcu przejścia. Inaczej postać pochwały wskoczyłaby na planszę, zanim postać na kratce dojdzie do mety.

## Phase 1: Reguły gry

### Overview

Czyste reguły obu trybów z testami jednostkowymi.

### Changes Required:

#### 1. Reguły

**File**: `src/lib/coding/play.ts` (nowy)

**Intent**: Stan gry i akcje według US-50, bez DOM, czasu i zapisu.

**Contract**:

- **Stan.** `CodingField` (`count: number | null`, `dir: Dir | null`); na Poziomach 1–3 `count` jest zawsze `1` i nie jest pokazywany. `CodingTool` to strzałka, liczba albo gumka. `CodingPlayState` (readonly) ma:
  - `fields` (pola przykładu wypełnione poleceniami karty);
  - `selected: number | null`, `tool: CodingTool | null`;
  - `pick: number | null` (Wykonaj: indeks w `card.targets`);
  - `dirty`, `solved`;
  - `check: CodingCheck | null`.
- **Wynik sprawdzenia.** `CodingCheck`:
  - Zapisz: `cells` (kratki od startu po każdym wykonanym kroku), `stepField` (pole każdego kroku), `stop` (`"blocked"` z polem albo `"end"`), `wrongFromStep: number | null`, `framedField: number | null`;
  - Wykonaj: `wrongPick: number | null`, a przy dobrym `cells` drogi karty do obrazka.
- **Start.** `startPlay(card)`. `isGivenField(card, i)` (Zapisz: `i < exampleCells`; w Wykonaj wszystkie pola są podane).
- **`tapField(state, card, i)`.** Jak sudoku `tapCell`:
  - pole podane nic nie zmienia;
  - bez narzędzia pole przełącza `selected`;
  - gumka czyści całe pole;
  - strzałka albo liczba wstawia swoją część, a ta sama wartość czyści tylko tę część.
- **`tapTool(state, card, tool)`.** Jak sudoku `tapTool`:
  - przy zaznaczonym polu i bez stempla wstawia raz;
  - gdy pole jest po tym pełne (Poziom 4: liczba i strzałka), `selected` przechodzi na `nextEmptyField`, a gdy pustego nie ma, na `null`;
  - gdy pole pełne nie jest, zaznaczenie zostaje;
  - bez zaznaczenia przełącza stempel.
- **`nextEmptyField(state, card, from)`.** Następne pole dziecka (nie podane), które nie jest pełne, po `from`, z zawinięciem od początku; `null`, gdy nie ma takiego pola.
- **`tapPicture(state, i)`.** Wykonaj: jak „Który nie pasuje”: ten sam obrazek zdejmuje wybór, inny go przenosi.
- **Wspólne dla akcji.** Każda zmiana pola albo wyboru ustawia `dirty: true` i `check: null`, więc postać wraca na start, a droga i ramka znikają. Po `solved` nic się nie zmienia.
- **`pressKey(state, card, key)`, Zapisz:**
  - strzałka wstawia kierunek w zaznaczone pole, a bez zaznaczenia w `nextEmptyField` od początku; potem przejście jak w `tapTool`;
  - `1`–`9` na Poziomie 4 wstawia liczbę tak samo;
  - Backspace i Delete czyszczą zaznaczone pole, a bez zaznaczenia ostatnie wypełnione pole dziecka, które potem zostaje zaznaczone;
  - Enter sprawdza, gdy `canCheck`.
- **`pressKey`, Wykonaj:** strzałki przenoszą wybór między obrazkami w kolejności `card.targets` (bez wyboru biorą pierwszy), a Enter sprawdza. Inne klawisze nie zmieniają stanu.
- **`canCheck(state, card)`.** `!solved && dirty` oraz każde pole pełne (Zapisz) albo `pick !== null` (Wykonaj).
- **`checkPlay(state, card)`.** Gdy sprawdzenie nie jest gotowe, zwraca ten sam stan. W pozostałych przypadkach ustawia `dirty: false` i `check`:
  - Zapisz: rozwija pola w kroki i idzie `step`, dopóki `isFree`; pola równe poleceniom karty dają `solved: true`;
  - Wykonaj: obrazek z `isGoal` daje `solved: true` i `cells` drogi karty, inny daje `wrongPick`.
- **`playInProgress(state)`.** `!solved` oraz którekolwiek pole dziecka ma którąkolwiek część albo `pick !== null`.
- **`codingAnswer(card): string`.** Polecenia karty dla atrybutu `data-answer` (np. `3R,2D`, Poziomy 1–3 `1R,1R,…`).

#### 2. Testy

**File**: `src/lib/coding/play.test.ts` (nowy), `package.json` (skrypt `test`)

**Intent**: Przypiąć reguły na małych ręcznych kartach i na kartach z silnika z ziarnem.

**Contract**: Testy w stylu `src/lib/number-maze/play.test.ts` i `src/lib/sudoku/play.test.ts` (`node:test`, `assert/strict`, nagłówek „Provenance”, `mulberry32`). Plik dopisany do skryptu `test`. Przypadki:

- start z polami przykładu, które się nie zmieniają;
- stempel strzałki i liczby: wstawia, ta sama wartość czyści część, gumka czyści całe pole;
- „pole, potem symbol” z przejściem na następne puste pole: pomija pola przykładu i pełne pola, zawija od początku, kończy na `null`;
- Poziom 4: sama liczba albo sama strzałka zostawia zaznaczenie;
- klawiatura obu trybów: strzałka bez zaznaczenia, cyfry na Poziomach 1–3 nic, Backspace bez zaznaczenia, Enter;
- `canCheck` przed pełnym, przy pełnym i po sprawdzeniu do zmiany;
- złe sprawdzenia, każde z `cells`, `stepField`, `wrongFromStep` i `framedField`:
  - zatrzymanie przed przeszkodą;
  - zatrzymanie przed brzegiem, także w środku polecenia „n →”;
  - koniec poza metą;
  - Poziom 4: dojście do mety dłuższą drogą;
- zmiana pola po sprawdzeniu zeruje `check`;
- Wykonaj: wybór, przeniesienie, zdjęcie; zły i dobry obrazek;
- dobra odpowiedź z silnika (`codingEngine`) rozwiązuje kartę na każdym poziomie w obu trybach;
- `playInProgress`.

### Success Criteria:

#### Automated Verification:

- Testy reguł przechodzą: `npm test`
- Lint przechodzi: `npm run lint`
- Typy przechodzą: `npx astro check`
- Reguły zależności przechodzą: `npm run depcruise`
- PR fazy: `ci`, `smoke` i `e2e` zielone

#### Manual Verification:

- `/10x-impl-review` fazy 1 bez otwartych uwag przed PR

**Implementation Note**: Po fazie PR do `main`; dalej po zielonym `ci`, `smoke`, `e2e`.

---

## Phase 2: Widok gry i strona

### Overview

Wspólne rysunki karty, plansza, palety, widok gry, przycisk na stronie, znacznik `onScreen` i e2e przepływu. Wynik sprawdzenia widać od razu, bez przejścia w czasie.

### Changes Required:

#### 1. Wspólne rysunki karty

**Files**: `src/components/CodingDrawings.tsx` (nowy), `src/components/CodingSheet.tsx`

**Intent**: Plansza gry i druk rysują tę samą strzałkę, flagę, obrazki i znacznik startu.

**Contract**:

- `Arrow`, `Flag`, `Picture` i `StartMarker` (postać albo kółko „Start”) są eksportowane z `CodingDrawings.tsx`. Grubość kreski jest parametrem zamiast `CODING_SHEET.arrowStroke`, a kolory zostają tokenami druku.
- `CodingSheet` używa ich bez zmiany wyglądu. Istniejące testy i e2e karty przechodzą bez zmian (`data-arrow`, `data-flag`, `data-picture`, `data-start`).

#### 2. Plansza

**File**: `src/components/CodingPlayBoard.tsx` (nowy)

**Intent**: Jeden SVG w polu `[container-type:size]` powłoki. Rysuje:

- kratkę z szarymi przeszkodami;
- postać albo kółko „Start”, flagę (Zapisz) albo trzy obrazki (Wykonaj);
- pola pod kratką jak na papierze. Pola przykładu są szare, puste części mają przerywaną ramkę, a zaznaczone pole ma obwódkę akcentu;
- wynik sprawdzenia:
  - drogę akcentu przez `cells`, od `wrongFromStep` bordową;
  - postać na ostatniej kratce `cells`;
  - `WrongCellMark` na `framedField` albo na złym obrazku.

Wartości kreski i pól bierze z makiety (`mockup.mts`).

**Contract**:

- `codingBoardAspect(card): number` dla `boardAspect` (kratka i rzędy pól).
- Props: `card`, `state`, `characterSrc`, `onField(i)`, `onPicture(i)`.
- Atrybuty dla e2e i dostępności:
  - SVG: `data-card-key` (`codingKey`), `data-answer` (`codingAnswer`);
  - pole: `data-field={i}`, `data-given`, `data-selected`, `data-count`, `data-dir`, `data-wrong`, `role="button"`, `aria-label` bez tekstu do czytania dla dziecka (np. „Pole 3”);
  - obrazek: `data-target={i}`, `data-picked`, `data-wrong`;
  - postać: `data-walker` z `data-cell="kolumna,wiersz"`;
  - droga: `data-walk` i `data-wrong-tail`.

#### 3. Widok gry

**File**: `src/components/CodingPlay.tsx` (nowy)

**Intent**: Jak `ShadowsPlay.tsx`:

- stan gry; nowa karta to nowa gra;
- `PlayShell` z tytułem „Kodowanie na ekranie” i `contentProps={{ "data-coding-play": "" }}`;
- panel `controls` z paletą strzałek i gumki (`PaletteButton`), a na Poziomie 4 dodatkowo z rzędem liczb 1–9;
- ✓ (`RoundButton`) przez `checkPlay`;
- klawisze przez `pressKey`: strzałki, Backspace, Delete i Enter z `GAME_KEYS`, a cyfry 1–9 filtruje sam widok, jak `MathCrosswordPlay`; Enter po pochwale to nowa karta;
- w Wykonaj bez palety.

**Contract**: Props jak `ShadowsPlay`: `card: CodingCard | null`, `characterSrc`, `onNewCard`, `onClose`. Poziom karty z `codingLevelById(card.level)`.

#### 4. Strona i rejestr

**Files**: `src/components/CodingGenerator.tsx`, `src/lib/cards.ts`, `src/lib/cards.test.ts`, `tests/e2e/catalog.spec.ts`, `tests/e2e/how-it-works.spec.ts`

**Intent**: Wpiąć grę jak w `ShadowsGenerator.tsx:117-147`: `playing`, `onPlay`, `playDisabled={view.kind !== "showing" || waitingForChild}` i montaż `CodingPlay` z kartą tylko przy `showing`. W `cards.ts` dla `kodowanie` dodać `onScreen: true` i zdanie w `description` z „Rozwiąż na ekranie”: dziecko wstawia strzałki drogi albo stuka obrazek, sprawdza ✓, a postać idzie i chwali. „Kodowanie” dopisać po „Cienie” w listach `cards.test.ts:131`, `catalog.spec.ts:523` i `how-it-works.spec.ts:226`.

**Contract**: `cardsOnScreen()` zwraca dziesięć kart. Komentarz nad komponentem strony mówi o „Rozwiąż na ekranie”.

#### 5. E2E przepływu

**File**: `tests/e2e/coding-on-screen.spec.ts` (nowy)

**Intent**: Na projekcie `chromium`, wzór `number-maze-on-screen.spec.ts`. Sprawdza:

- przycisk dopiero przy karcie;
- widok bez paska, profilu i stopki, z tym samym `data-card-key`;
- Zapisz, Poziom 1:
  - pola przykładu nie reagują;
  - stempel strzałki;
  - pole, potem strzałka z przejściem zaznaczenia;
  - gumka;
- Zapisz, Poziom 4: stempel liczby i strzałki, pole pełne dopiero z obiema częściami;
- ✓ wyłączony przed pełnymi polami;
- złe sprawdzenie (odpowiedź z `data-answer` z jednym zmienionym polem): `data-wrong` na polu, bez pochwały; zmiana pola zdejmuje ramkę i drogę;
- dobre sprawdzenie: pochwała i „Nowa karta” z inną kartą;
- Wykonaj: zły obrazek z `data-wrong`, dobry z pochwałą;
- klawiatura obu trybów;
- wyjście strzałką od razu przy pustych polach i z „Gra trwa. Wyjść?” w trakcie;
- widok gry się nie drukuje.

**Contract**: Odpowiedź karty z `data-answer`, postać z `data-walker`.

### Success Criteria:

#### Automated Verification:

- Testy przechodzą: `npm test`
- Lint, typy i zależności: `npm run lint`, `npx astro check`, `npm run depcruise`
- Build: `npm run build`
- E2E przepływu, karty, katalogu i „Jak to działa” przechodzą (lokalnie z `E2E_PORT` na wolnym porcie albo w CI): `npx playwright test tests/e2e/coding-on-screen.spec.ts tests/e2e/coding.spec.ts tests/e2e/catalog.spec.ts tests/e2e/how-it-works.spec.ts --project=chromium`
- PR fazy: `ci`, `smoke` i `e2e` zielone

#### Manual Verification:

- `/10x-impl-review` fazy 2 bez otwartych uwag przed PR
- Zrzut widoku gry w przeglądarce: Zapisz Poziom 4 ze złym sprawdzeniem (droga, ramka), Wykonaj z pochwałą

**Implementation Note**: Po fazie PR do `main`; dalej po zielonym `ci`, `smoke`, `e2e`.

---

## Phase 3: Przejście postaci

### Overview

Wynik sprawdzenia odtwarza się w czasie: postać idzie krok po kroku, a pochwała przychodzi po dojściu.

### Changes Required:

#### 1. Odtwarzanie

**File**: `src/hooks/useWalkReplay.ts` (nowy)

**Intent**: Z `CodingCheck` liczy, ile kroków już widać. Zaczyna od zera i co 320 ms (tempo z makiety) dokłada jeden krok, aż pokaże wszystkie `cells`.

**Contract**:

- Zwraca `{ shown: number; walking: boolean; done: boolean }`.
- Przy `prefers-reduced-motion: reduce` od razu zwraca `done`.
- Nowy `check` (inna referencja) zaczyna od nowa, a `null` zeruje.
- Timer jest sprzątany przy odmontowaniu i nowej karcie.

#### 2. Plansza i widok w czasie

**Files**: `src/components/CodingPlayBoard.tsx`, `src/components/CodingPlay.tsx`, `src/styles/global.css`

**Intent**: Plansza rysuje drogę i postać do kroku `shown`. Podświetla pole, które postać właśnie wykonuje (`stepField`). Ramka i zły obrazek pojawiają się dopiero przy `done`. Przy `stop: "blocked"` postać na końcu trzęsie się (nowa klatka `play-shake` w `global.css` z parą `motion-reduce`).

Widok w trakcie `walking`:

- wyłącza pola, paletę, ✓ i klawisze wpisu;
- strzałka wyjścia działa, a „Gra trwa. Wyjść?” obowiązuje jak w trakcie gry.

`PlayShell` dostaje `praise` dopiero przy `solved && done`. W Wykonaj ten sam hook prowadzi postać drogą karty do obrazka po dobrym sprawdzeniu.

**Contract**: Atrybuty dla e2e: `data-walking` na widoku w trakcie, `data-walk-done` po końcu, a `data-current` na podświetlonym polu.

#### 3. E2E przejścia

**File**: `tests/e2e/coding-on-screen.spec.ts`

**Intent**: Na `chromium`:

- po ✓ widok ma `data-walking`, `data-cell` postaci się zmienia, a pola i ✓ nie reagują;
- po `data-walk-done` jest ramka albo pochwała, a pochwały nie ma przed końcem;
- z `page.emulateMedia({ reducedMotion: "reduce" })` wynik jest od razu (`data-walk-done` bez `data-walking`);
- Wykonaj: postać idzie do obrazka, potem pochwała.

**Contract**: Testy fazy 2, które oczekują wyniku od razu, czekają na `data-walk-done` albo ustawiają ograniczony ruch.

### Success Criteria:

#### Automated Verification:

- Testy przechodzą: `npm test`
- Lint, typy i zależności: `npm run lint`, `npx astro check`, `npm run depcruise`
- E2E przepływu przechodzi: `npx playwright test tests/e2e/coding-on-screen.spec.ts --project=chromium`
- PR fazy: `ci`, `smoke` i `e2e` zielone

#### Manual Verification:

- `/10x-impl-review` fazy 3 bez otwartych uwag przed PR
- W przeglądarce: przejście po złej drodze (trzęsienie przed przeszkodą, bordowa droga, ramka), po dobrej (pochwała po dojściu) i z ograniczonym ruchem (stan końcowy od razu)

**Implementation Note**: Po fazie PR do `main`; dalej po zielonym `ci`, `smoke`, `e2e`.

---

## Phase 4: Układ i porządki

### Overview

Rozmiary i układ na telefonach i tablecie, test układu, usunięcie makiety, słownik, indeks PRD i roadmapa.

### Changes Required:

#### 1. Układ

**Files**: `src/components/CodingPlay.tsx`, `src/components/CodingPlayBoard.tsx`, `src/components/PlayControls.tsx`

**Intent**: Wszystko mieści się bez przewijania w progach z decyzji planu (2026-12-16):

| Element                                 | Próg               |
| --------------------------------------- | ------------------ |
| przycisk palety Poziomów 1–3            | 56 px jak wszędzie |
| przycisk palety Poziomu 4               | co najmniej 44 px  |
| pole                                    | co najmniej 44 px  |
| kratka (dziecko jej w Zapisz nie stuka) | co najmniej 24 px  |

Szeroko na Poziomie 4 liczby 1–9 stoją jako siatka 3 × 3, a strzałki z gumką obok, w kolumnach bocznych `PlayShell`, jak `DigitKeypad` (`play-wide:grid-cols-3`). Pola w rzędach szerszych niż w pionie. Ostateczne ułożenie rozstrzyga test układu. W pionie liczby mogą iść w dwóch rzędach.

**Contract**: `PaletteButton` przyjmuje opcjonalne `className` łączone przez `cn()`, którym Poziom 4 zmniejsza rozmiar. Inne karty się nie zmieniają.

#### 2. E2E układu

**File**: `tests/e2e/coding-on-screen-layout.spec.ts` (nowy)

**Intent**: Wzór `number-maze-on-screen-layout.spec.ts`.

- Na każdym projekcie CI oraz na `phone-360` także w poziomie (780×360) Poziomy 1–4 w obu trybach mieszczą się bez przewijania.
- Każde pole, przycisk palety, ✓ i strzałka wyjścia są w oknie i nie nachodzą na kratkę.
- Progi z tabeli wyżej są spełnione.
- Na Poziomie 4 Zapisz test generuje karty, aż trafi na co najmniej 9 pól (w ograniczonej liczbie prób), bo przy tylu polach makieta wychodziła poza ekran.

**Contract**: Pola `[data-field]`, przyciski palety `[data-coding-play] button[aria-pressed]`, widok `[data-coding-play]`.

#### 3. Porządki

**Files**: `public/mockup-coding.html` (usunięty), `context/domain/glossary.md`, `context/foundation/prd-index.md`, `context/foundation/roadmap.md`

**Intent**: Nic tymczasowego na prod. W słowniku sekcja „Karty na ekranie” dostaje nazwy zgodne z kodem:

- pole kodowania z dwiema częściami;
- przejście zaznaczenia (`nextEmptyField`);
- przejście postaci (`CodingCheck`, `useWalkReplay`);
- `CodingPlayBoard`.

W `prd-index.md` wiersz „Karty na ekranie” ma Kodowanie i Labirynt liczbowy wśród wdrożonych. S-68 dostaje `done` w tabeli „At a glance”, w bloku slice’a i w Backlog Handoff.

**Contract**: `mockup.mts` zostaje w folderze zmiany.

### Success Criteria:

#### Automated Verification:

- E2E układu przechodzi na projektach CI: `npx playwright test tests/e2e/coding-on-screen-layout.spec.ts`
- Pełne `ci`, `smoke` i `e2e` zielone na PR do `main`

#### Manual Verification:

- `/10x-impl-review` fazy 4 bez otwartych uwag przed PR
- Użytkowniczka sprawdza grę na stagingu na telefonie (Poziomy 3 i 4, oba tryby, pion i poziom)

**Implementation Note**: Po zielonym PR fazy 4 S-68 ma status `done`; archiwizacja zmiany następuje po sprawdzeniu na stagingu.

**Addendum (2026-12-17, przegląd fazy 4, F1)**: Karta Poziomu 4 z 15 lub więcej polami (`maxAnswers` 18) nie mieści pól 44 px na telefonie 360 px, w pionie ani w poziomie. Dla takich kart próg pola wynosi co najmniej 40 px; nic się nie przewija, a kratka zostaje ≥ 24 px. Zmierzono 40,5 px przy 780×360 i 41 px w pionie przy 18 polach. Takie karty są rzadkie: w 80 losowaniach przy 780×360 było od 5 do 13 pól. Generator i druk zostają bez zmian. Test układu stosuje ten próg (`CROWDED_FIELDS`, `MIN_CROWDED_FIELD`).

**Addendum (2026-12-18, uwagi ze stagingu)**: Dwie poprawki zgłoszone po sprawdzeniu stagingu.

1. Na starcie gry w trybie Zapisz zaznaczone jest pierwsze puste pole dziecka (`startPlay`), a wcześniej nic nie było zaznaczone. Stuknięcie tego pola zdejmuje zaznaczenie, a paleta działa wtedy jak stempel.
2. Wyróżnienie po złym sprawdzeniu. Zostaje jedna ramka (decyzja C z `mockup-decisions.md`; wariant A, czyli ramka na każdym złym polu, był odrzucony). Ramka miała wadę: każde następne pole trzeba było poprawiać ręcznie. Wybrano „pisanie od ramki”:
   - `checkPlay` zaznacza pole z ramką;
   - strzałka wpisana w pole, które było już pełne, przenosi zaznaczenie na następne pole dziecka (`nextChildField`), także pełne, a za ostatnim na pierwsze puste;
   - liczba na Poziomie 4 i gumka zostawiają zaznaczenie na miejscu;
   - w czasie przejścia zaznaczenie jest ukryte, także dla czytników ekranu (`CodingPlayBoard`), żeby nie zdradzało pola przed ramką.

---

## Testing Strategy

### Unit Tests:

- `src/lib/coding/play.test.ts` obejmuje:
  - stempel i „pole, potem symbol” z dwiema częściami pola;
  - przejście zaznaczenia z pominięciem pól przykładu i zawinięciem;
  - klawiaturę;
  - `canCheck`;
  - złe sprawdzenia (przeszkoda, brzeg w środku „n →”, koniec poza metą, meta dłuższą drogą);
  - Wykonaj;
  - dobrą odpowiedź z silnika na każdym poziomie i w obu trybach.

### Integration Tests:

- `coding-on-screen.spec.ts` (chromium): przepływ obu trybów, klawiatura, wyjście, przejście w czasie i z ograniczonym ruchem.
- `coding-on-screen-layout.spec.ts` (wszystkie projekty CI i `phone-360` w poziomie): układ bez przewijania i progi rozmiarów.
- `catalog.spec.ts`, `how-it-works.spec.ts`, `cards.test.ts`: dziesięć kart na ekranie.

### Manual Testing Steps:

1. Staging, telefon: Poziom 4 Zapisz w pionie i w poziomie, z kartą o wielu polach. Sprawdzić stempel liczby i strzałki oraz przejście zaznaczenia.
2. Złe sprawdzenie (strzałka w przeszkodę): postać staje i się trzęsie, pole ma ramkę, a zmiana pola cofa postać.
3. Poziom 4: dojście do mety dłuższą drogą daje ramkę na pierwszym innym polu i brak pochwały.
4. Wykonaj: zły obrazek dostaje ramkę, przy dobrym postać idzie, potem jest pochwała.

## Performance Considerations

Kratka i przeszkody rysują się raz na kartę (`useMemo`). Droga i postać przerysowują się co krok przejścia (co 320 ms). Poziom 4 ma 100 kratek i najwyżej 18 pól, więc nie trzeba dalszej optymalizacji.

## References

- Research: `context/changes/coding-on-screen/research.md`
- Decyzje z makiety: `context/changes/coding-on-screen/mockup-decisions.md`, makieta `context/changes/coding-on-screen/mockup.mts`
- PRD: US-50, FR-061, Business Logic „Karty na ekranie”
- Stryker (zakres `on-screen-coding`, PR 654): 85,39% → 89,09% po 6 nowych testach; wyniki w `context/changes/coding-on-screen/reviews/stryker-results.md`
- Wzór: `context/archive/2026-12-14-number-maze-on-screen/plan.md`, `src/lib/sudoku/play.ts:60-91`, `src/components/ShadowsPlay.tsx`, `src/components/ShadowsGenerator.tsx:117-147`, `src/components/DigitKeypad.tsx:14-27`, `tests/e2e/number-maze-on-screen*.spec.ts`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Reguły gry

#### Automated

- [x] 1.1 Testy reguł przechodzą: `npm test` — 992fae83
- [x] 1.2 Lint przechodzi: `npm run lint` — 992fae83
- [x] 1.3 Typy przechodzą: `npx astro check` — 992fae83
- [x] 1.4 Reguły zależności przechodzą: `npm run depcruise` — 992fae83
- [x] 1.5 PR fazy: `ci`, `smoke` i `e2e` zielone — b27d2d19

#### Manual

- [x] 1.6 `/10x-impl-review` fazy 1 bez otwartych uwag przed PR — 992fae83

### Phase 2: Widok gry i strona

#### Automated

- [x] 2.1 Testy przechodzą: `npm test` — 6da6565e
- [x] 2.2 Lint, typy i zależności: `npm run lint`, `npx astro check`, `npm run depcruise` — 6da6565e
- [x] 2.3 Build: `npm run build` — 6da6565e
- [x] 2.4 E2E przepływu, karty, katalogu i „Jak to działa” przechodzą — 6da6565e
- [x] 2.5 PR fazy: `ci`, `smoke` i `e2e` zielone — 8b4e854d

#### Manual

- [x] 2.6 `/10x-impl-review` fazy 2 bez otwartych uwag przed PR — 6da6565e
- [x] 2.7 Zrzut widoku gry w przeglądarce: Zapisz Poziom 4 ze złym sprawdzeniem (droga, ramka), Wykonaj z pochwałą — 6da6565e

### Phase 3: Przejście postaci

#### Automated

- [x] 3.1 Testy przechodzą: `npm test` — 7a027e40
- [x] 3.2 Lint, typy i zależności: `npm run lint`, `npx astro check`, `npm run depcruise` — 7a027e40
- [x] 3.3 E2E przepływu przechodzi — 7a027e40
- [x] 3.4 PR fazy: `ci`, `smoke` i `e2e` zielone — 67e9665d

#### Manual

- [x] 3.5 `/10x-impl-review` fazy 3 bez otwartych uwag przed PR — 7a027e40
- [x] 3.6 W przeglądarce: przejście po złej drodze, po dobrej i z ograniczonym ruchem — 7a027e40

### Phase 4: Układ i porządki

#### Automated

- [x] 4.1 E2E układu przechodzi na projektach CI — 8d0fcefd
- [x] 4.2 Pełne `ci`, `smoke` i `e2e` zielone na PR do `main` — 09cc6260

#### Manual

- [x] 4.3 `/10x-impl-review` fazy 4 bez otwartych uwag przed PR — 8d0fcefd
- [ ] 4.4 Użytkowniczka sprawdza grę na stagingu na telefonie (Poziomy 3 i 4, oba tryby, pion i poziom)
