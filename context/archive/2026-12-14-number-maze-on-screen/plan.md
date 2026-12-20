# „Labirynt liczbowy” na ekranie (S-69) Implementation Plan

## Overview

Widok gry karty „Labirynt liczbowy” (PRD US-51, FR-062): rodzic stuka „Rozwiąż na ekranie”, dziecko prowadzi drogę od startu stuknięciami kratek obok końca drogi albo palcem, ucina ją stuknięciem wcześniejszej kratki, sprawdza ✓, a za dobrą drogę chwali je postać. Po złym sprawdzeniu pierwsza kratka poza drogą karty ma bordową ramkę, a droga od niej do mety jest bordowa. Decyzje z makiety: `mockup-decisions.md`.

## Current State Analysis

- Strona `NumberMazeGenerator.tsx` nie ma `onPlay` ani widoku gry; wpis `liczby` w `src/lib/cards.ts:101-109` nie ma `onScreen`.
- Karta (`src/lib/number-maze/card.ts:4-10`) ma `values` (wiersz po wierszu) i `path` (indeksy kratek od startu `0` do mety `cols*rows-1`); `neighbours` (`:27-37`) daje sąsiadów bez skosów. Droga karty jest jedyna z konstrukcji i sprawdzana przez `numberMazeCardProblems`.
- Sześć kart ma już widok gry na wspólnej `PlayShell` (`src/components/PlayShell.tsx`); wzór reguł: `src/lib/shadows/play.ts`, widoku: `ShadowsPlay.tsx`, planszy: `ShadowsPlayBoard.tsx`, przeciągania: `SizeOrderPlayBoard.tsx:107-169`.
- Lista kart na ekranie jest przypięta w `src/lib/cards.test.ts:127-132` i `tests/e2e/catalog.spec.ts:522`.

## Desired End State

Na stronie `/number-maze` przy pokazanej karcie jest „Rozwiąż na ekranie”. Widok gry pokazuje kratkę z liczbami, grubymi ramkami startu i mety oraz napisami „Start”/„Meta”; droga dziecka to półprzezroczysta linia akcentu z bladym tłem kratek i pulsującym kółkiem na końcu. Stuknięcia, stuknięcie z zapasem, prowadzenie palcem i klawiatura działają według US-51. ✓ działa, gdy droga doszła do mety; zła droga ma ramkę i bordowy ogon; dobra daje pochwałę i „Nowa karta”. Karta ma tag „Interaktywna” i zdanie o ekranie na „Jak to działa”. Poziomy 1–6 mieszczą się bez przewijania na każdym projekcie e2e i na telefonie w poziomie. Makieta zniknęła z `public/`, a S-69 w roadmapie ma status `done`.

### Key Discoveries:

- `PlayShell` daje treści `touch-manipulation` (`PlayShell.tsx:177-181`); plansza z prowadzeniem palcem musi mieć `touch-none` i przechwycenie wskaźnika jak `SizeOrderPlayBoard.tsx:116,169`.
- `ShadowsPlayBoard.tsx:47-54` liczy punkt stuknięcia w jednostkach planszy przez `getScreenCTM().inverse()`; tak samo liczymy kratkę i zapas.
- E2E czytają odpowiedź z atrybutów planszy, których widok nie pokazuje (`data-answer`, `ShadowsPlayBoard.tsx:216`).
- `PlayShell` gra klawiszami z `GAME_KEYS` (`PlayShell.tsx:11`): strzałki, Backspace, Delete, Enter.

## What We're NOT Doing

- Stryker dla `play.ts` (osobny kawałek S-71, zakres `on-screen-number-maze`).
- Aktualizacja `test-plan.md` (S-60).
- Zmiany w karcie do druku, generatorze, poziomach i ich kratce.
- Gumka, przycisk cofania, podpowiedzi w trakcie gry, zapis gry.
- Pole stuknięcia 56 px dla kratki (US-51 przyjmuje mniejszą kratkę z zapasem i palcem).
- Kursor klawiatury na planszy (klawiatura prowadzi drogę strzałkami).

## Implementation Approach

Ten sam podział co w innych kartach: czyste reguły w `src/lib/number-maze/play.ts` (testy jednostkowe), widok `NumberMazePlay` na `PlayShell` i plansza `NumberMazePlayBoard`, która tylko rysuje stan i tłumaczy wskaźnik na kratkę. Stuknięcie i prowadzenie palcem to ta sama akcja na kratce (`tapCell`), więc reguły nie znają palca; widok pamięta tylko, czy palec prowadzi. Zapas przy końcu drogi liczy `tapTarget` na punkcie w jednostkach kratki, bez DOM. Każda faza kończy się `/10x-impl-review` i własnym PR do `main`.

## Critical Implementation Details

- **Zła kratka.** Pierwsza kratka drogi dziecka poza drogą karty to pierwszy indeks `i`, dla którego `path[i] !== card.path[i]`. To ta sama kratka co pierwsza, której liczba nie jest następną po poprzedniej, bo z każdej kratki drogi karty dokładnie jedna sąsiednia ma następną liczbę (`numberMazeCardProblems`, `ambiguous-next`). Droga, która doszła do mety bez różnicy na żadnym indeksie, jest drogą karty.
- **Prowadzenie palcem.** Palec prowadzi tylko, jeśli `pointerdown` trafił w kratkę drogi albo przedłużył drogę; w ruchu liczy się kratka pod palcem bez zapasu, a kratka równa końcowi drogi nic nie robi (inaczej drżenie palca na końcu ucinałoby drogę o nic). Cofnięcie palca na poprzednią kratkę ucina ostatnią.

## Phase 1: Reguły gry

### Overview

Czyste reguły drogi dziecka z testami jednostkowymi.

### Changes Required:

#### 1. Reguły

**File**: `src/lib/number-maze/play.ts` (nowy)

**Intent**: Stan gry i akcje drogi dziecka według US-51, bez DOM i bez zapisu.

**Contract**:

- `NumberMazePlayState` (readonly): `path: readonly number[]` (od startu `0`), `dirty: boolean`, `solved: boolean`, `wrongFrom: number | null` (kratka z ramką po ostatnim sprawdzeniu, `null`, gdy jej nie ma albo została ucięta).
- `startPlay(card): NumberMazePlayState` — `path: [0]`, `dirty: true`, `solved: false`, `wrongFrom: null`.
- `pathEnd(state): number`.
- `tapCell(state, card, cell): NumberMazePlayState` — kratka wcześniej na drodze ucina drogę do niej (`cutTo`; `wrongFrom` znika, gdy jej kratka wypadła z drogi); wolna kratka obok końca przedłuża drogę, chyba że koniec jest na mecie; koniec drogi, kratka poza kratką planszy i inna kratka zwracają ten sam obiekt stanu. Każda zmiana ustawia `dirty: true`. Po `solved` nic się nie zmienia.
- `tapTarget(state, card, point: { col: number; row: number }): number | null` — `point` w jednostkach kratki (kolumna i wiersz jako liczby rzeczywiste, środek kratki `c + 0.5`). Kratka pod punktem, gdy jest na drodze albo jest wolną kratką obok końca; inaczej, gdy koniec nie jest na mecie i punkt leży do 1,5 kratki od środka końca, najbliższa wolna kratka obok końca; inaczej kratka pod punktem (albo `null` poza planszą).
- `pressKey(state, card, key)` — strzałka: kratka obok końca w tę stronę; gdy to poprzednia kratka drogi, ucina ostatnią; gdy wolna, przedłuża; inaczej nic. Backspace i Delete ucinają ostatnią kratkę (nie start). Enter sprawdza, gdy `canCheck`. Inne klawisze: ten sam stan.
- `canCheck(state, card)` — `!solved && dirty && pathEnd === meta`.
- `checkPlay(state, card)` — nie gotowe → ten sam stan; zła droga → `dirty: false`, `wrongFrom` = kratka z pierwszego różnego indeksu; dobra → `solved: true`, `wrongFrom: null`.
- `playInProgress(state)` — `!solved && path.length > 1`.
- `wrongTail(state): readonly number[]` — kratki drogi od `wrongFrom` do końca (pusta lista bez `wrongFrom`); widok rysuje je na bordowo. Kratki dołożone za `wrongFrom` po ucięciu za nią należą do ogona aż do następnego sprawdzenia.

#### 2. Testy

**File**: `src/lib/number-maze/play.test.ts` (nowy), `package.json` (skrypt `test`)

**Intent**: Przypiąć reguły na małej ręcznej karcie (np. Poziom 1, 5×5) i na kartach z generatora.

**Contract**: Testy w stylu `src/lib/shadows/play.test.ts` (`node:test`, `assert/strict`, pomocnik stuknięć przez `reduce`); plik dopisany do listy w skrypcie `test`. Przypadki: start; przedłużenie; kratka nie obok końca, po skosie i koniec drogi nic nie zmieniają; ucięcie do wcześniejszej kratki i do startu; brak przedłużenia za metą; wejście na pułapkę bez oceny; zapas (punkt w kratce po skosie od końca, punkt 1,4 kratki od końca, punkt dalej niż 1,5, punkt na kratce drogi ucina dokładnie, zapas wyłączony na mecie); klawiatura (strzałka przedłuża, strzałka na poprzednią ucina, strzałka na wcześniejszą kratkę drogi i poza planszę nic, Backspace na samym starcie nic, Enter sprawdza); `canCheck` przed metą, na mecie, po sprawdzeniu do zmiany; zła droga przez pułapkę i przez skrót po kratkach drogi karty (`wrongFrom` i `wrongTail`); ucięcie za i przed `wrongFrom`, a po ucięciu za nią ponowne dojście do mety z nowymi kratkami w `wrongTail`; dobra droga z generatora na każdym poziomie rozwiązuje kartę; `playInProgress`.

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

Plansza, widok gry, przycisk na stronie, znacznik `onScreen` i e2e przepływu.

### Changes Required:

#### 1. Plansza

**File**: `src/components/NumberMazePlayBoard.tsx` (nowy)

**Intent**: Jeden SVG skalowany do miejsca od `PlayShell`: kratka z liczbami jak na papierze (pogrubione, `FONT` i udziały cyfr jak w `NumberMazeSheet`/`NUMBER_MAZE_SHEET`), grube ramki startu i mety, napisy „Start” nad kratką i „Meta” pod nią, droga dziecka (blade tło akcentu w kratkach drogi, półprzezroczysta gruba linia akcentu pod liczbami, kropka na starcie, pulsujące kółko na końcu, gdy koniec nie jest na mecie i gra nierozwiązana), ramka `--destructive` na `wrongFrom` i bordowa linia `wrongTail`. Wartości z makiety (`mockup.mts`: kratka 10 jednostek, linia 2,6, przezroczystość 0,65, tło 0,16), pas napisów ok. 4,5 jednostki.

**Contract**:

- `numberMazeBoardAspect(level): number` dla `PlayShell` `boardAspect`.
- Props: `card`, `state`, `onCell(cell: number)`. Wskaźnik: `onPointerDown` na SVG liczy punkt w jednostkach kratki, woła `tapTarget` i `onCell`; prowadzenie palcem przez `setPointerCapture`, `onPointerMove` (kratka pod palcem bez zapasu, pomija koniec drogi), `onPointerUp`/`onPointerCancel`; SVG ma `touch-none`. Bez tekstu poza „Start”/„Meta”.
- Atrybuty dla e2e i dostępności: SVG `data-card-key` (`numberMazeCardKey`), `data-path` (droga dziecka, indeksy po przecinku), `data-answer` (droga karty); każda kratka `data-cell={i}`, `data-on-path` na drodze dziecka, `data-wrong` na `wrongFrom`, `role="button"` z `aria-label` = liczba w kratce i `aria-pressed` na drodze.

#### 2. Widok gry

**File**: `src/components/NumberMazePlay.tsx` (nowy)

**Intent**: Jak `ShadowsPlay.tsx`: stan gry, nowa karta = nowa gra, `PlayShell` z tytułem „Labirynt liczbowy na ekranie”, `contentProps={{ "data-number-maze-play": "" }}`, klawisze przez `pressKey` (Enter po pochwale = nowa karta), ✓ przez `checkPlay`. Bez panelu sterowania (bez gumki).

**Contract**: Props jak `ShadowsPlay`: `card: NumberMazeCard | null`, `characterSrc`, `onNewCard`, `onClose`; poziom karty z `numberMazeLevelById(card.levelId)`.

#### 3. Strona i rejestr

**Files**: `src/components/NumberMazeGenerator.tsx`, `src/lib/cards.ts`, `src/lib/cards.test.ts`, `tests/e2e/catalog.spec.ts`

**Intent**: Wpiąć grę jak w `ShadowsGenerator.tsx:117-147` (`playing`, `onPlay`, `playDisabled={view.kind !== "showing" || waitingForChild}`, montaż `NumberMazePlay` z kartą tylko przy `showing`). W `cards.ts` `onScreen: true` dla `liczby` i zdanie w `description` z „Rozwiąż na ekranie” (dziecko stuka albo prowadzi palcem kolejne kratki od startu, sprawdza ✓, postać chwali). „Labirynt liczbowy” dopisany do list kart na ekranie w `cards.test.ts:129-131` i `catalog.spec.ts:522` (kolejność katalogu).

**Contract**: Komentarz nad komponentem strony mówi o „Rozwiąż na ekranie”; `cardsOnScreen()` zwraca siedem kart.

#### 4. E2E przepływu

**File**: `tests/e2e/number-maze-on-screen.spec.ts` (nowy)

**Intent**: Na projekcie `chromium`, wzór `shadows-on-screen.spec.ts`: przycisk dopiero przy karcie; widok bez paska, profilu i stopki, z kratkami karty i tym samym `data-card-key`; stuknięcie obok końca przedłuża, kratka nie obok nic, wcześniejsza ucina; prowadzenie myszą (`page.mouse` down/move/up przez środki kratek) przedłuża i cofnięciem ucina; zapas (klik między kratkami obok końca); ✓ wyłączony przed metą; zła droga (z `data-answer` buduje drogę ze skrótem albo pułapką) daje `data-wrong` na pierwszej złej kratce i bez pochwały, ucięcie przed nią zdejmuje ramkę; dobra droga daje pochwałę i „Nowa karta” z inną kartą; klawiatura (strzałki, Backspace, Enter); wyjście strzałką od razu przy samym starcie, z „Gra trwa. Wyjść?” w trakcie.

**Contract**: Odczyt drogi karty z `data-answer`, drogi dziecka z `data-path`.

### Success Criteria:

#### Automated Verification:

- Testy przechodzą: `npm test`
- Lint, typy i zależności: `npm run lint`, `npx astro check`, `npm run depcruise`
- Build: `npm run build`
- E2E przepływu, katalogu i „Jak to działa” przechodzą (lokalnie z `E2E_PORT` na wolnym porcie albo w CI): `npx playwright test tests/e2e/number-maze-on-screen.spec.ts tests/e2e/catalog.spec.ts tests/e2e/how-it-works.spec.ts --project=chromium`
- PR fazy: `ci`, `smoke` i `e2e` zielone

#### Manual Verification:

- `/10x-impl-review` fazy 2 bez otwartych uwag przed PR
- Zrzut widoku gry w przeglądarce: zła droga z ramką i bordowym ogonem, pochwała po dobrej

**Implementation Note**: Po fazie PR do `main`; dalej po zielonym `ci`, `smoke`, `e2e`.

---

## Phase 3: Układ i porządki

### Overview

Układ na telefonach i tablecie, usunięcie makiety, słownik i roadmapa.

### Changes Required:

#### 1. E2E układu

**File**: `tests/e2e/number-maze-on-screen-layout.spec.ts` (nowy)

**Intent**: Wzór `shadows-on-screen-layout.spec.ts`: na każdym projekcie CI i na `phone-360` także w poziomie (780×360) Poziomy 1–6 mieszczą się bez przewijania; każda kratka, ✓ i strzałka są w oknie, ✓ i strzałka nie nachodzą na kratki; kratka ma co najmniej 32 px (dolna granica przeciw regresji, nie 56 px; US-51). Granica pochodzi z szacunku ok. 34 px przy 780×360 z pasami „Start”/„Meta” ok. 4,5 jednostki (makieta bez pasów: 38 px); jeśli pasy zbiją kratkę poniżej 32 px, zmniejsz pasy, nie granicę.

**Contract**: Kratki z `[data-cell]`, widok z `[data-number-maze-play]`.

#### 2. Porządki

**Files**: `public/mockup-number-maze.html` (usunięty), `context/domain/glossary.md`, `context/foundation/roadmap.md`

**Intent**: Nic tymczasowego na prod; nazwy w słowniku zgodne z kodem (`tapCell`, `tapTarget`, `pathEnd`, `wrongFrom`, `wrongTail`, `NumberMazePlayBoard`; bez `traceCell`, jeśli kod go nie ma); S-69 `done` w tabeli „At a glance”, w bloku slice’a i w Backlog Handoff.

**Contract**: `mockup.mts` zostaje w folderze zmiany.

### Success Criteria:

#### Automated Verification:

- E2E układu przechodzi na projektach CI: `npx playwright test tests/e2e/number-maze-on-screen-layout.spec.ts`
- Pełne `ci`, `smoke` i `e2e` zielone na PR do `main`

#### Manual Verification:

- `/10x-impl-review` fazy 3 bez otwartych uwag przed PR
- Użytkowniczka sprawdza grę na stagingu na telefonie (Poziomy 4 i 6, pion i poziom)

**Implementation Note**: Po zielonym PR fazy 3 S-69 jest `done`; archiwizacja zmiany po sprawdzeniu na stagingu.

---

## Testing Strategy

### Unit Tests:

- `play.test.ts`: przedłużanie, ucinanie, meta jako koniec, zapas, klawiatura, ✓, zła droga przez pułapkę i przez skrót, ucięcie wokół `wrongFrom`, dobra droga z generatora na każdym poziomie.

### Integration Tests:

- `number-maze-on-screen.spec.ts` (chromium): przepływ gry, palec (mysz), zapas, klawiatura, wyjście.
- `number-maze-on-screen-layout.spec.ts` (wszystkie projekty CI + poziomo na phone-360): układ bez przewijania na każdym poziomie.
- `catalog.spec.ts`, `how-it-works.spec.ts`, `cards.test.ts`: siedem kart na ekranie.

### Manual Testing Steps:

1. Staging, telefon: Poziom 6 i 4, w pionie i w poziomie: stuknięcia, zapas przy końcu, prowadzenie palcem bez przewijania strony.
2. Zła droga przez pułapkę: ramka na pierwszej złej kratce, bordowa droga do mety; ucięcie przed nią zdejmuje oznaczenie.
3. Dobra droga: pochwała, „Nowa karta”.

## Performance Considerations

Liczby kratek rysują się raz na kartę (`useMemo`), droga przy każdej zmianie; Poziom 4 ma 72 kratki, więc bez optymalizacji ponad to.

## References

- Research: `context/changes/number-maze-on-screen/research.md`
- Decyzje z makiety: `context/changes/number-maze-on-screen/mockup-decisions.md`, makieta `context/changes/number-maze-on-screen/mockup.mts`
- PRD: US-51, FR-062, Business Logic „Karty na ekranie”
- Wzór: `src/lib/shadows/play.ts`, `src/components/ShadowsPlay.tsx`, `src/components/ShadowsPlayBoard.tsx`, `src/components/SizeOrderPlayBoard.tsx:107-169`, `tests/e2e/shadows-on-screen*.spec.ts`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Reguły gry

#### Automated

- [x] 1.1 Testy reguł przechodzą: `npm test` — 0f058b97
- [x] 1.2 Lint przechodzi: `npm run lint` — 0f058b97
- [x] 1.3 Typy przechodzą: `npx astro check` — 0f058b97
- [x] 1.4 Reguły zależności przechodzą: `npm run depcruise` — 0f058b97
- [x] 1.6 PR fazy: `ci`, `smoke` i `e2e` zielone — 1638de68

#### Manual

- [x] 1.5 `/10x-impl-review` fazy 1 bez otwartych uwag przed PR

### Phase 2: Widok gry i strona

#### Automated

- [x] 2.1 Testy przechodzą: `npm test` — 61f5647f
- [x] 2.2 Lint, typy i zależności: `npm run lint`, `npx astro check`, `npm run depcruise` — 61f5647f
- [x] 2.3 Build: `npm run build` — 61f5647f
- [x] 2.4 E2E przepływu, katalogu i „Jak to działa” przechodzą — 61f5647f
- [x] 2.7 PR fazy: `ci`, `smoke` i `e2e` zielone — 33a769d8

#### Manual

- [x] 2.5 `/10x-impl-review` fazy 2 bez otwartych uwag przed PR — 61f5647f
- [x] 2.6 Zrzut widoku gry w przeglądarce: zła droga z ramką i bordowym ogonem, pochwała po dobrej — 61f5647f

### Phase 3: Układ i porządki

#### Automated

- [x] 3.1 E2E układu przechodzi na projektach CI — f4c0c787
- [x] 3.2 Pełne `ci`, `smoke` i `e2e` zielone na PR do `main` — 091233c9

#### Manual

- [x] 3.3 `/10x-impl-review` fazy 3 bez otwartych uwag przed PR
- [x] 3.4 Użytkowniczka sprawdza grę na stagingu na telefonie (Poziomy 4 i 6, pion i poziom) — 2026-12-15
