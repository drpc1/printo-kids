# Karta „Od najmniejszego” na ekranie (S-63) — plan wdrożenia

## Overview

Dziecko rozwiązuje kartę „Od najmniejszego” na ekranie: stuka obrazki w rzędzie po kolei od najmniejszego, każde stuknięcie nadaje obrazkowi następne miejsce pokazane kropkami pod nim (dziecko nie pisze cyfr), ✓ sprawdza kartę, a po dobrym rozwiązaniu chwali je postać (US-46, FR-056). Wzorami są S-61 (`context/archive/2026-12-02-compare-on-screen/`) i S-62 (`context/changes/odd-one-out-on-screen/`); powłoka widoku gry (`PlayShell`) już istnieje, więc plan dokłada reguły, planszę i integrację.

## Current State Analysis

- `PlayShell`, `PlayControls` (`RoundButton`), `PlayPraise`, `PlayLeaveDialog` są wspólne; `controls` może być `null` (`src/components/OddOneOutPlay.tsx`).
- `OddOneOutGenerator.tsx:43,120-146` pokazuje integrację: stan `playing`, `onPlay` i `playDisabled` w `CardPage`, widok po `CardPage`, `onNewCard={handleGenerate}`. `SizeOrderGenerator.tsx` jej nie ma i zwraca samo `<CardPage>`.
- Odpowiedź karty to `answerOf(row)` (`src/lib/size-order/card.ts:14`): miejsce każdego obrazka od najmniejszego (1, 2, 3…). Jedną odpowiedź w rzędzie gwarantuje konstrukcja karty (US-37).
- `SizeOrderCard` nie ma pola `colors`; kolory nie wchodzą do klucza treści (`engine.ts`, `contentKey`), więc przełączenie ich nie układa nowej karty. Widok gry musi dostać `colors` jako prop. Klucz karty to `view.verified.key`.
- Rysowanie ikony, kształtu i rysunku z „Cieni” jest prywatne w `src/components/SizeOrderSheet.tsx` (`Figure`, `IconPicture`, `DrawingPicture`, gałąź kształtu w JSX).
- `rowTallestMm(picture, geometry)` i `pictureAspect` (`src/lib/size-order/layout.ts`) liczą tylko z `slotWidth` i `tallest`, więc działają na własnej geometrii planszy.
- `WrongRowMark.tsx` jest ogólny (x, y, width, height w jednostkach planszy).

## Desired End State

Na stronie „Od najmniejszego” przy pokazanej karcie jest przycisk „Rozwiąż na ekranie”. Widok gry pokazuje rzędy: obrazki w jednej skali na wspólnej linii dolnej, pod każdym pole odpowiedzi. Stuknięcie obrazka bez miejsca nadaje mu następne miejsce (w polu pojawiają się kropki: 1, 2, 3…); stuknięcie obrazka z miejscem zdejmuje jego miejsce i wszystkie wyższe w rzędzie. ✓ jest aktywny, gdy każdy obrazek każdego rzędu ma miejsce i coś zmieniło się od ostatniego sprawdzenia. Zły wynik: przerywany obrys złych rzędów, bez dobrej kolejności; dobry: pochwała i „Nowa karta”. Bez tekstu poza okienkiem wyjścia, bez zapisu. Kolory ze strony działają jak na kartce i niczego nie układają od nowa. Pole stuknięcia (cały slot: obrazek i pole odpowiedzi) ma co najmniej 56 px, bez przewijania na telefonie (pion i poziom), tablecie i komputerze, na każdym poziomie. Sudoku, „Kto ma więcej” i „Który nie pasuje” bez zmian; karta do druku wygląda tak samo jak przed zmianą.

### Key Discoveries:

- Stan rzędu to lista stuknięć w kolejności (`taken[row]`): miejsce obrazka = pozycja w liście + 1, a cofanie to obcięcie listy; osobnych reguł na „zdejmij wyższe” nie trzeba.
- Karta nie ma `colors` (inaczej niż `OddOneOutCard`), więc `colors` idzie propem ze strony w chwili otwarcia gry; paska w widoku nie ma, więc nie zmieni się w trakcie.
- Najciaśniej: poziom trudny (5 × 5). Telefon w poziomie (wysokość widoku ≈ 336 px) daje ≈ 67 px na rząd, więc komórka planszy musi być kwadratowa, żeby i szerokość slotu była ≥ 56 px (w S-61 pole 40 jednostek dało 55,9 px i trzeba było je zmniejszyć, review F1).
- Kropki w jednym rzędzie, nie układ kostki: miejsce 5 w kostce potrzebuje trzech rzędów w polu 13 jednostek wysokości, a rząd kropek jest większy przy tej samej wysokości.

## What We're NOT Doing

- Tagu „Interaktywna”, chipa i cechy `onScreen` oraz wiersza „Karty na ekranie” (S-66); Strykera (S-59); innych kart na ekranie (S-64 Sekwencje, S-65 Cienie).
- Zapisu gry, tekstu w widoku gry, cyfr w polu odpowiedzi, palety, „Pokaż rozwiązanie”, rozstrzygania OQ 23 (wariant zły-rząd jest startowy, do podmiany po teście z dzieckiem).
- Rysowanego kursora klawiatury (jak w S-62), zmian wyglądu karty do druku, generatora kart i układu arkusza.

## Implementation Approach

Reguły jako czyste funkcje na niezmiennym stanie (jak `src/lib/odd-one-out/play.ts`), widok jako cienka warstwa na `PlayShell`. Rysowanie obrazka wydzielamy z arkusza do wspólnego komponentu i używamy go w arkuszu i w planszy (zasada „nie kopiuj”). Plansza to jedno SVG: siatka `rowCount × itemCount` kwadratowych komórek (jednostki planszy, `CELL = 46`); w komórce od dołu: pole odpowiedzi, odstęp, linia dolna obrazków, obrazek najwyżej do `tallest`. Proporcje komórki dobrane z papieru (obrazek ≈ 24, pole odpowiedzi ≈ 13), ale komórka jest kwadratowa, żeby pole stuknięcia mieściło 56 px także na trudnym w poziomie. Geometrię dla `rowTallestMm` podajemy własną (`slotWidth = CELL`, `tallest`), więc szeroka ikona zmniejsza cały rząd jak na kartce. Kolejność prac: słownik i reguły (bez UI), potem wydzielenie rysowania + plansza + integracja, na końcu pomiary układu i opis.

## Phase 1: Reguły gry i słownik

### Overview

Stan gry i jego przejścia bez UI; pojęcia w słowniku przed kodem.

### Changes Required:

#### 1. Słownik

**File**: `context/domain/glossary.md`

**Intent**: Dopisać do „Karty na ekranie” terminy tej zmiany przed kodem.

**Contract**: „Miejsce” (kolejność obrazka w rzędzie od najmniejszego, którą dziecko nadaje stuknięciem; 1 = najmniejszy), „Kropki miejsca” (tyle kropek w polu odpowiedzi pod obrazkiem, ile wynosi jego miejsce; zamiast cyfry, bo dziecko nie pisze). „Zły rząd” już jest; dopisać, że dotyczy też karty „Od najmniejszego”. Wpisy w tej samej tabeli i stylu co „Wybrany obrazek”.

#### 2. Reguły

**File**: `src/lib/size-order/play.ts`, `src/lib/size-order/play.test.ts`, `package.json` (skrypt `test`)

**Intent**: Stan gry: kolejność stuknięć na rząd, kursor klawiatury, `dirty`, `solved`, złe rzędy; plik testów dopisany do skryptu `test`.

**Contract**: `SizeOrderPlayState { taken: readonly (readonly number[])[]; cursor: {row, col}|null; dirty; solved; wrong: readonly number[] }` (`taken[row]` = indeksy obrazków w kolejności stuknięć). `startPlay(card)`; `placeOf(state, row, col)` (0 gdy brak); `tapPicture(state, row, col)`: obrazek bez miejsca dostaje następne (do `itemCount`), obrazek z miejscem obcina listę rzędu od niego w górę, rozwiązana karta nie przyjmuje zmian; `canCheck` (wszystkie rzędy pełne, `dirty`, nierozwiązana); `checkPlay(state, card)` porównuje `placeOf` każdego obrazka z `answerOf(row)[col]`, zły rząd = jakakolwiek różnica; `playInProgress` (jakiekolwiek miejsce i nierozwiązana); `pressKey(state, card, key)`: strzałki ruszają kursor (pierwsza strzałka ustawia 0,0; bez zawijania), spacja stuka obrazek pod kursorem, Backspace/Delete zdejmuje ostatnie miejsce w rzędzie kursora, Enter sprawdza, inne klawisze bez zmian. Zmiana rzędu zdejmuje go z `wrong` i ustawia `dirty`.

### Success Criteria:

#### Automated Verification:

- Testy reguł (nadawanie miejsc, zdejmowanie z obcięciem wyższych, pełny i niepełny rząd, każdy rząd trafiony i nietrafiony, `dirty`, klawiatura, rozwiązana karta bez zmian): `npm test`
- `npm run lint`, `npx astro check`, `npm run depcruise`

#### Manual Verification:

- Wpisy w słowniku czytają się spójnie z wpisami S-61 i S-62.

---

## Phase 2: Widok gry i integracja

### Overview

Wydzielenie rysowania obrazków, plansza z kropkami, widok na `PlayShell`, przycisk na stronie karty, e2e przepływu.

### Changes Required:

#### 1. Wspólne rysowanie obrazków

**File**: `src/components/SizeOrderRowPicture.tsx` (nowy), `src/components/SizeOrderSheet.tsx`

**Intent**: Przenieść bez zmian zachowania rysowanie jednego obrazka rzędu (ikona, kształt sudoku, rysunek z „Cieni”) z arkusza do osobnego komponentu, żeby arkusz i plansza gry rysowały to samo.

**Contract**: komponent przyjmuje `picture` (`SizeOrderPicture`), `cx`, `baseline`, `height`, `ink`, `colors`; zawiera dotychczasowe `Figure`, `IconPicture`, `DrawingPicture` i gałąź kształtu (z `SIZE_ORDER_SHEET.shapeStroke`). `SizeOrderSheet` używa go zamiast własnego kodu; jego wynik SVG jest ten sam (sprawdza istniejące e2e karty i testy układu).

#### 2. Plansza

**File**: `src/components/SizeOrderPlayBoard.tsx`

**Intent**: Rzędy obrazków na wspólnej linii dolnej, pod każdym pole odpowiedzi z kropkami miejsca, `WrongRowMark` na złych rzędach.

**Contract**: SVG skalowane do przestrzeni powłoki; eksportuje `sizeOrderBoardAspect(rowCount, itemCount)`. Komórka `CELL = 46` (kwadrat), układ pionowy od dołu: pole odpowiedzi, odstęp, linia dolna, obrazek; wysokość obrazka = `heights[i] × rowTallestMm(picture, własna geometria)` z własnej geometrii (`slotWidth = CELL`, `tallest` z proporcji komórki). Kolor obrazków jak w arkuszu: `colors` z propa, kredka rzędu `var(--symmetry-<crayon>)`. Pole odpowiedzi: ramka jak na kartce (`var(--foreground)`), po nadaniu miejsca ramka w kolorze akcentu i tyle kropek, ile wynosi miejsce, w jednym rzędzie wyśrodkowanych (średnica dobrana do pola, maks. 5 kropek). Cała komórka to `role="button"` z `aria-label` „Obrazek {rząd}.{kolumna}”, `aria-pressed` gdy ma miejsce, `data-picture-field="{rząd}-{kolumna}"`, `data-place`; rząd ma `data-row`, `data-wrong`, a pole `data-answer` (miejsce z `answerOf`, tylko dla e2e, widok go nie pokazuje). Rzędy w ramce `var(--border)` bez odstępów między rzędami.

#### 3. Widok

**File**: `src/components/SizeOrderPlay.tsx`

**Intent**: Stan z `play.ts` na `PlayShell`, jak `OddOneOutPlay`.

**Contract**: props `card | null`, `cardKey`, `colors`, `characterSrc`, `onNewCard`, `onClose`; `title="Od najmniejszego na ekranie"`, `contentProps` `data-size-order-play`, `nextLabel="Nowa karta"`, `controls={null}`, `action` = ✓ (`RoundButton` „Sprawdź”, `Check`), `boardAspect` z `sizeOrderBoardAspect`. Zmiana `cardKey` zaczyna nową grę; `card === null` zamyka widok (gałąź `closed`). Klawisze: strzałki, Backspace, Delete, Enter z `GAME_KEYS`, plus spacja obsługiwana w widoku (Enter i spacja na sfokusowanym przycisku wciskają ten przycisk). Enter po rozwiązaniu daje nową kartę.

#### 4. Integracja

**File**: `src/components/SizeOrderGenerator.tsx`

**Intent**: Przycisk i widok jak w `OddOneOutGenerator`.

**Contract**: stan `playing`; `onPlay` i `playDisabled={view.kind !== "showing" || waitingForChild}` do `CardPage`; `SizeOrderPlay` z kartą i kluczem z `view.verified` (tylko przy `view.kind === "showing"`), `colors` z ustawień, `characterSrc={bar.characterSrc}`, `onNewCard={handleGenerate}`; zwrot opakowany we fragment. Podgląd obrazków rastrowych (efekt `shownCard`) zostaje i obejmuje widok.

#### 5. E2E przepływu

**File**: `tests/e2e/size-order-on-screen.spec.ts`

**Intent**: Przepływ dziecka jak `odd-one-out-on-screen.spec.ts`.

**Contract**: wejście przyciskiem; nadanie miejsc i kropki w polach; zdjęcie miejsca z obcięciem wyższych; ✓ nieaktywny przy niepełnym rzędzie i aktywny przy pełnych; zły wynik (obrys złych rzędów, bez zdradzenia odpowiedzi, poprawna zmiana zdejmuje obrys) i dobry (pochwała, „Nowa karta” układa nową kartę i nową grę); wyjście strzałką z potwierdzeniem w trakcie gry i bez na pustej planszy; brak tekstu poza okienkiem; zmiana „Kolory” na stronie nie układa nowej karty, a widok pokazuje kolorową kartę po przełączeniu. Odpowiedzi czyta z `data-answer`.

### Success Criteria:

#### Automated Verification:

- `npm test`, `npm run lint`, `npx astro check`, `npm run depcruise`, `npm run build`
- E2E `tests/e2e/size-order-on-screen.spec.ts` (z `E2E_PORT`) oraz regresja `size-order.spec.ts`, `size-order-reprint.spec.ts` (arkusz po wydzieleniu rysowania), sudoku, `money-on-screen` i `odd-one-out-on-screen`

#### Manual Verification:

- Przepływ dziecka na telefonie: stuknięcie nadaje miejsce, ponowne zdejmuje, ✓, pochwała.
- Karta do druku i jej podgląd wyglądają tak samo jak przed wydzieleniem rysowania (ikona, kształt, rysunek z „Cieni”, z kolorami i bez).

---

## Phase 3: Układ i domknięcie

### Overview

Układ na urządzeniach i opis dla rodzica; status w roadmapie.

### Changes Required:

#### 1. Układ

**File**: `tests/e2e/size-order-on-screen-layout.spec.ts`, style i stałe planszy

**Intent**: Bez przewijania i pole stuknięcia ≥ 56 px na `phone-360`, `pixel-7`, `tablet-768`, desktopie, w pionie i poziomie, na każdym poziomie (najciaśniej trudny 5 × 5).

**Contract**: wzór `odd-one-out-on-screen-layout.spec.ts`: widok bez przewijania, ✓, strzałka wyjścia i plansza w oknie i rozłączne; `[data-picture-field]` ≥ 56 px w obu wymiarach; `phone-360` także w poziomie. Gdy 56 px na trudnym w poziomie nie wychodzi, zmniejsza się obrazek i pole odpowiedzi w komórce (komórka zostaje kwadratowa), nie pole stuknięcia. Zrzut ekranu trudnego poziomu na telefonie w poziomie do oceny czytelności najmniejszego obrazka i kropek.

#### 2. Opis

**File**: `src/lib/cards.ts` (wpis `odnajmniejszego`)

**Intent**: Jedno zdanie o ekranie w opisie karty, jak w `pieniadze` i `niepasuje`.

**Contract**: dopisek: kartę można wydrukować albo stuknąć „Rozwiąż na ekranie”; dziecko stuka obrazki od najmniejszego, miejsca pokazują kropki, sprawdza ✓, a za dobre rozwiązanie chwali je postać. Plik jest wspólny z S-66 (`onScreen`) i S-64: krok robimy po rebase na `main` tuż przed PR-em; jeśli S-66 dotyka tych samych linii, zdanie wchodzi dopiero po jego scaleniu jako osobny commit.

#### 3. Roadmapa

**File**: `context/foundation/roadmap.md`

**Intent**: Status S-63 zgodnie z procesem (planning → in-progress → done) oraz odnotowanie, co dokładnie jest zrobione.

**Contract**: tylko wiersz S-63 w tabeli i jego blok; bez dotykania S-62, S-64, S-66.

### Success Criteria:

#### Automated Verification:

- E2E układu na projektach Chromium (`chromium`, `phone-360`, `pixel-7`, `tablet-768`)
- Pełne bramki CI lokalnie: `npm run lint`, `npm run depcruise`, `npm test`, `npx astro check`, `npm run build`

#### Manual Verification:

- Brak przewijania na telefonie w pionie i poziomie; najmniejszy obrazek i kropki czytelne na trudnym; zdanie w „Jak to działa”.

---

## Testing Strategy

### Unit Tests:

- Wszystkie przejścia stanu (nadawanie, zdejmowanie z obcięciem, pełny i niepełny rząd), sprawdzenie na kartach wszystkich poziomów (karta z generatora i jej odwrócenie kolejności), `dirty`, klawiatura, rozwiązana karta bez zmian.

### Integration Tests:

- E2E przepływu i układu; arkusz karty (`size-order.spec.ts`, `size-order-reprint.spec.ts`) i inne widoki gry jako regresja.

### Manual Testing Steps:

1. Telefon w pionie: otwórz grę na każdym poziomie, nadaj miejsca, cofnij środkowe, sprawdź zły i dobry wynik.
2. Telefon w poziomie, poziom trudny: obrazki i kropki czytelne, pola stuknięcia wygodne.
3. Z kolorami i bez: widok gry wygląda jak karta na stronie, w tym rysunki z „Cieni” (kolor / czarny cień).

## Performance Considerations

Plansza to jedno SVG do 25 komórek; stuknięcie zmienia stan bez ponownego układu karty. Rysunki rastrowe są ładowane z wyprzedzeniem przez istniejący efekt w generatorze.

## References

- Research: `context/changes/size-order-on-screen/research.md`
- Wzorce: `src/components/OddOneOutPlay.tsx`, `src/components/OddOneOutPlayBoard.tsx`, `src/lib/odd-one-out/play.ts`, `tests/e2e/odd-one-out-on-screen*.spec.ts`
- Karta: `src/lib/size-order/card.ts` (`answerOf`), `layout.ts` (`rowTallestMm`), `src/components/SizeOrderSheet.tsx`
- PRD: US-46, FR-056, US-37, US-38, Business Logic „Karty na ekranie”

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Reguły gry i słownik

#### Automated

- [x] 1.1 Testy reguł, lint, astro check i depcruise zielone — 7d7d16e1

#### Manual

- [x] 1.2 Słownik spójny z wpisami S-61 i S-62 — 7d7d16e1

### Phase 2: Widok gry i integracja

#### Automated

- [x] 2.1 Testy, lint, astro check, depcruise i build zielone — 02d3705d
- [x] 2.2 E2E size-order-on-screen oraz regresja karty, sudoku, money i odd-one-out zielone — 02d3705d

#### Manual

- [ ] 2.3 Przepływ dziecka na telefonie działa
- [ ] 2.4 Karta do druku wygląda jak przed wydzieleniem rysowania

### Phase 3: Układ i domknięcie

#### Automated

- [x] 3.1 E2E układu bez przewijania, pole co najmniej 56 px na projektach Chromium — c83e75b2
- [x] 3.2 Pełne bramki CI lokalnie zielone — c83e75b2

#### Manual

- [ ] 3.3 Brak przewijania na telefonie w pionie i poziomie; czytelność trudnego poziomu; zdanie w „Jak to działa”
