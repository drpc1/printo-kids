# Karta „Cienie” na ekranie (S-65) — plan wdrożenia

## Overview

Dziecko rozwiązuje kartę „Cienie” na ekranie: stuka obrazek (albo jego kropkę), potem cień (albo odwrotnie), a między kropkami pojawia się kreska; sprawdza ✓, a po dobrym rozwiązaniu chwali je postać (PRD US-48, FR-058). Kreska to pierwsza mechanika M-8, która nie jest wstawieniem symbolu ani wyborem obrazka, więc przed planem rozstrzygnęła ją makieta (`public/mockup-shadows.html`, decyzje w `mockup-decisions.md`, PRD Open Questions 27). Widok gry stoi na gotowej powłoce `PlayShell`; wzorem są S-62 (`context/archive/2026-12-04-odd-one-out-on-screen/`) i S-63.

## Current State Analysis

- Powłoka widoku gry (`PlayShell`, `RoundButton`, `Praise`, `LeaveDialog`) jest wspólna i nie wymaga zmian; `controls` może być `null` (`src/components/OddOneOutPlay.tsx:113`).
- S-64 (Sekwencje) nie dodał ani nie zmienił kodu wspólnego (research, pytanie 1), więc S-65 zależy tylko od S-61.
- Karta: `ShadowsCard { levelId, pictures, shadowOrder }`, odpowiedź `answerOf(card)` (obrazek → rząd jego cienia, `src/lib/shadows/card.ts:29`); jedną odpowiedź gwarantuje generator. 4 / 5 / 6 / 6 par na Poziomach 1–4.
- Rysunek obrazka i cienia (wektorowy albo rastrowy): `PictureInField` (`src/components/ShadowPicture.tsx:69`), ten sam co na kartce. `ShadowsGenerator` dociąga obrazy pokazanej karty z wyprzedzeniem (`ShadowsGenerator.tsx:39–47`).
- `ShadowsGenerator.tsx` nie ma jeszcze `onPlay` ani widoku gry; integrację pokazuje `OddOneOutGenerator.tsx:43`, `:120–145`.
- Zła odpowiedź na innych kartach to ciągła ramka w `--destructive` (`WrongRowMark`, `WrongCellMark`, zmiana „wrong-mark-destructive”).
- Tag „Interaktywna” to cecha `onScreen` w `src/lib/cards.ts` (S-66, na `main`); lista kart z tagiem jest przypięta w `src/lib/cards.test.ts:129–131`, `tests/e2e/catalog.spec.ts:521` i `tests/e2e/how-it-works.spec.ts:224`, a test `cards.test.ts:134` wymaga „Rozwiąż na ekranie” w opisie każdej karty z tagiem.
- AGENTS.md: PRD trzyma obowiązującą regułę, nie historię; daty, warianty makiety i pomiary idą do folderu zmiany.

## Desired End State

Na stronie „Cienie” przy pokazanej karcie jest „Rozwiąż na ekranie”. Widok gry pokazuje rzędy jak na kartce: obrazek w kolorze po lewej, czarny cień po prawej (w kolejności karty), kropka po wewnętrznej stronie każdego. Stuknięcie w obrazek albo jego kropkę (cała połowa rzędu, pole ≥ 56 px) zaznacza kropkę; stuknięcie po drugiej stronie rysuje grubą zieloną kreskę (`--primary`) między kropkami. Stuknięcie połączonej kropki bez zaznaczenia zdejmuje jej kreskę; połączenie z kropką, która ma kreskę, przejmuje ją. ✓ aktywny, gdy każdy obrazek ma kreskę i coś się zmieniło od sprawdzenia. Zły wynik: złe kreski stają się bordowe (`--destructive`), bez dobrej pary; dobry: pochwała i „Nowa karta”. Bez tekstu poza okienkiem wyjścia, bez zapisu, bez przewijania na telefonie (pion i poziom), tablecie i komputerze na każdym poziomie. „Cienie” mają tag „Interaktywna” i zdanie o ekranie w „Jak to działa”; makiety nie ma w `public/`.

### Key Discoveries:

- Odpowiedź do porównania to `answerOf(card)`; solver niepotrzebny.
- Najciaśniejszy układ: 6 par na `phone-360` w poziomie; w makiecie rząd wychodził dokładnie 56 px, więc plansza bierze rzędy bez odstępów i pole stuknięcia na całą wysokość rzędu (research, pytanie 4).
- Makieta rysowała obrazki od nowa przy każdym stuknięciu i przez chwilę znikały; plansza rysuje obrazki niezależnie od kresek (w React wystarczy stabilny klucz i niezmienne propsy obrazków).

## What We're NOT Doing

- Przeciągania kreski, kresek względnych, „Pokaż rozwiązanie”, zapisu gry, tekstu w widoku gry.
- Innego wariantu złego wyniku niż zła kreska w `--destructive` (OQ 23 rozstrzyga test z dzieckiem dla wszystkich kart, S-57).
- Zmian w `PlayShell`, `PlayControls`, `Praise`, w karcie do druku, generatorze i `PictureInField`.
- Strykera (S-59), innych kart na ekranie.

## Implementation Approach

Reguły jako czyste funkcje (jak `src/lib/odd-one-out/play.ts`), widok jako cienka warstwa na `PlayShell`. Plansza to jedno SVG w jednostkach planszy: obrazek i cień w kwadratowych polach, kropki po wewnętrznej stronie, kreski między kropkami pod kropkami, pole stuknięcia na całą połowę rzędu. Pliki wspólne z innymi sesjami (słownik, PRD, roadmapa, `package.json`, `cards.ts`, testy katalogu) dostają tylko dopisane albo pojedyncze zmienione wiersze; przed każdym PR `main` scalony do gałęzi.

## Critical Implementation Details

- **State sequencing**: połączenie lewego `l` z prawym `r` najpierw zdejmuje kreskę, którą `r` miał z innym obrazkiem, potem ustawia `links[l] = r`; oba dotknięte obrazki wypadają z `wrong` i ustawiają `dirty`. Odwrotna kolejność zostawia dwa obrazki z tym samym cieniem.
- **User experience spec**: Spacja i Enter na przycisku z fokusem (strzałka, ✓) wciskają ten przycisk; widok obsługuje je tylko, gdy fokus ma sam widok (jak Enter w `OddOneOutPlay.tsx:76`).

## Phase 1: Reguły gry i dokumenty

### Overview

Stan gry i jego przejścia bez UI; pojęcia i decyzje makiety w słowniku, PRD i roadmapie przed kodem.

### Changes Required:

#### 1. Notatka z decyzjami makiety

**File**: `context/changes/shadows-on-screen/mockup-decisions.md`

**Intent**: Historia decyzji (data 2026-12-06, warianty makiety, pomiar 56 px w poziomie) zostaje w folderze zmiany, nie w PRD (AGENTS.md).

**Contract**: wybrane: stuknięcie połączonej kropki zdejmuje kreskę (wariant A), kreska zielona gruba, zła kreska bordowa jak ramka błędu innych kart, pole stuknięcia obrazek albo kropka, makieta usunięta w fazie 3; odrzucone: wariant B (przeniesienie), ołówek, kredki, cienka kreska, samo trzęsienie planszy, pole tylko przy kropce.

#### 2. Słownik

**File**: `context/domain/glossary.md` (sekcja „Karty na ekranie”)

**Intent**: Terminy tej zmiany przed kodem.

**Contract**: „Kreska” (połączenie kropki obrazka z kropką cienia w widoku gry „Cieni”; kropka ma najwyżej jedną; w kodzie `links`, nie „linia” ani „połączenie pary”), „Zaznaczona kropka” (pierwsze z dwóch stuknięć; obwódka akcentu wokół kropki), „Zła kreska” (kreska, której cień nie jest cieniem obrazka po sprawdzeniu; bordowa `--destructive`, bez dobrej pary). Wpis „Zły rząd” bez zmian.

#### 3. PRD

**File**: `context/foundation/prd.md`

**Intent**: Reguła z makiety zamiast odesłania do makiety; bez dat i wariantów poza krótkim odnośnikiem.

**Contract**: US-48 AC: pierwsze dwa punkty przepisane na regułę (stuknięcie obrazka albo jego kropki, potem cienia albo jego kropki, albo odwrotnie; stuknięcie połączonej kropki bez zaznaczenia zdejmuje kreskę; zaznaczenie i stuknięcie innej kropki po tej samej stronie przenosi zaznaczenie; połączenie z kropką, która ma kreskę, przejmuje ją; kreska gruba w kolorze akcentu; zła kreska po sprawdzeniu bordowa, bez dobrej pary; pole stuknięcia to cała połowa rzędu, co najmniej 56 px) z odnośnikiem „(decyzja 2026-12-06, Open Questions 27)”. Business Logic „Karty na ekranie”: zdanie o złym sprawdzeniu dopowiada, że w „Cieniach” bordowa jest sama zła kreska. Open Questions 27: jednoliniowy wpis „Zamknięte 2026-12-06”, pełna treść w `context/archive/prd-closed-open-questions.md` (pytanie 27), jak pytanie 28. `context/foundation/prd-index.md` bez zmian (US-48 już ma wiersz; sprawdzić).

#### 4. Roadmapa

**File**: `context/foundation/roadmap.md`

**Intent**: Prerequisite zgodny z researchem i zdjęty blocker makiety.

**Contract**: S-65 w „At a glance” i w treści: Prerequisites `S-61` (z dopiskiem „z S-64 nic nie bierze, decyzja 2026-12-04”, jak S-64), Blockers „—”, Unknowns rozstrzygnięte (OQ 27), Status `in-progress`; wiersz Backlog Handoff „Po S-61”.

#### 5. Reguły gry

**File**: `src/lib/shadows/play.ts`, `src/lib/shadows/play.test.ts`, `package.json` (skrypt `test`)

**Intent**: Stan gry i przejścia jako czyste funkcje, jak `odd-one-out/play.ts`.

**Contract**: `ShadowsSide = "picture" | "shadow"`; `ShadowsDot { side; row }`; `ShadowsPlayState { links: (number | null)[] /* obrazek → rząd cienia */; selected: ShadowsDot | null; cursor: ShadowsDot | null; dirty; solved; wrong: number[] /* obrazki ze złą kreską */ }`. `startPlay(card)`; `tapDot(state, dot)`: bez zaznaczenia — kropka z kreską traci kreskę, kropka bez kreski zostaje zaznaczona; ta sama kropka co zaznaczona — zdjęcie zaznaczenia; inna kropka po tej samej stronie — przeniesienie zaznaczenia; kropka po drugiej stronie — kreska (z przejęciem, patrz Critical Implementation Details), zaznaczenie znika. `canCheck` (każdy obrazek ma kreskę, `dirty`, nierozwiązana), `checkPlay(state, card)` (porównanie z `answerOf`; złe → `wrong`, `dirty=false`; dobre → `solved`, bez zaznaczenia i kursora), `playInProgress` (jakaś kreska i nierozwiązana), `pressKey(state, card, key)`: pierwsza strzałka stawia kursor na pierwszym obrazku; ↑/↓ w kolumnie, ←/→ między kolumnami w tym samym rzędzie, bez zawijania; Spacja stuka kropkę kursora; Backspace/Delete zdejmuje kreskę kropki kursora; Enter sprawdza, gdy `canCheck`. Rozwiązana karta nie przyjmuje zmian.

### Success Criteria:

#### Automated Verification:

- Testy reguł (każda gałąź `tapDot`, przejęcie kreski, `dirty` i `wrong` po zmianie, `canCheck`, `checkPlay`, klawiatura, rozwiązana karta bez zmian): `npm test`
- `npm run lint`, `npx astro check`, `npm run depcruise`

#### Manual Verification:

- Słownik, US-48 i Business Logic czytają się spójnie z wpisami S-61–S-64; PRD bez historii makiety.

**Implementation Note**: po zielonych bramkach przerwa na potwierdzenie ręcznego sprawdzenia, potem `/10x-impl-review` i PR fazy.

---

## Phase 2: Widok gry i integracja

### Overview

Plansza, widok na `PlayShell`, przycisk na stronie karty, e2e przepływu.

### Changes Required:

#### 1. Plansza

**File**: `src/components/ShadowsPlayBoard.tsx`

**Intent**: Rzędy obrazków i cieni, kropki, kreski i pola stuknięcia; bez tekstu.

**Contract**: SVG skalowane do przestrzeni powłoki; eksportuje `shadowsBoardAspect(pairCount)`. Jednostki jak w makiecie: pole obrazka 30, kropka 5 od pola, 44 między kropkami, rząd 34, rzędy bez odstępów, mały margines na obwódki. Obrazek i cień przez `PictureInField` (`shadow` false/true, `marked={false}`), w kolejności karty (`pictures`, `shadowOrder`). Kreski pod kropkami: `--primary`, grubość ok. 2,8 jednostki, zaokrąglone końce; zła kreska `--destructive` (ta sama grubość, ciągła). Kropka promień ok. 2,6: `--foreground`, z kreską albo zaznaczona `--primary`; zaznaczona dostaje obwódkę akcentu wokół kropki i obrazka. Pole stuknięcia: cała połowa rzędu (obrazek i kropka), `role="button"` z nazwą „Obrazek {n}” / „Cień {n}”, `aria-pressed` dla zaznaczonej; atrybuty dla e2e: `data-dot="picture-{rząd}"` / `"shadow-{rząd}"`, `data-link` (rząd cienia) i `data-answer` (rząd właściwego cienia) na polu obrazka, `data-wrong` na złej kresce, `data-line` na kresce. Kursor klawiatury: obwódka `ring` jak na innych planszach.

#### 2. Widok

**File**: `src/components/ShadowsPlay.tsx`

**Intent**: Stan z `play.ts` na `PlayShell`, jak `OddOneOutPlay`.

**Contract**: props `card | null`, `characterSrc`, `onNewCard`, `onClose`; `title="Cienie na ekranie"`, `contentProps` `data-shadows-play`, `nextLabel="Nowa karta"`, `controls={null}`, `action` = ✓ (`RoundButton` „Sprawdź”); klucz karty `shadowsCardKey`; nowa karta zaczyna nową grę; `card === null` zamyka widok jak w `OddOneOutPlay`. Klawisze: `GAME_KEYS` i Spacja.

#### 3. Integracja

**File**: `src/components/ShadowsGenerator.tsx`

**Intent**: Przycisk i widok jak w `OddOneOutGenerator`.

**Contract**: stan `playing`; `onPlay`, `playDisabled={view.kind !== "showing" || waitingForChild}` do `CardPage`; `ShadowsPlay` z `view.verified.card` (albo `null`), `characterSrc={bar.characterSrc}`, `onNewCard={handleGenerate}`.

#### 4. E2E przepływu

**File**: `tests/e2e/shadows-on-screen.spec.ts`

**Intent**: Przepływ dziecka jak `odd-one-out-on-screen.spec.ts`.

**Contract**: wejście „Rozwiąż na ekranie”; kreska z obrazka do cienia i z cienia do obrazka; stuknięcie połączonej kropki zdejmuje kreskę; przeniesienie zaznaczenia po tej samej stronie; przejęcie kreski; ✓ nieaktywny przy niepełnych kreskach i aktywny przy pełnych; zły wynik (złe kreski w `--destructive`, dobra para nie jest pokazana) i ✓ nieaktywny do zmiany; dobry (pochwała, „Nowa karta” daje inną kartę); klawiatura (strzałki, Spacja, Enter); wyjście z potwierdzeniem przy trwającej grze; brak tekstu poza okienkiem; Drukuj działa po wyjściu.

### Success Criteria:

#### Automated Verification:

- `npm test`, `npm run lint`, `npx astro check`, `npm run depcruise`, `npm run build`
- E2E `tests/e2e/shadows-on-screen.spec.ts` (z `E2E_PORT`) oraz regresja `odd-one-out-on-screen` i `sudoku-on-screen`

#### Manual Verification:

- Przepływ dziecka na telefonie: dwa stuknięcia, zdjęcie kreski, ✓, bordowa zła kreska, pochwała.

**Implementation Note**: jak w fazie 1.

---

## Phase 3: Układ, tag i domknięcie

### Overview

Układ na urządzeniach, „Cienie” w katalogu kart na ekranie i w „Jak to działa”, usunięcie makiety.

### Changes Required:

#### 1. Układ

**File**: `tests/e2e/shadows-on-screen-layout.spec.ts`, ewentualnie stałe planszy

**Intent**: Bez przewijania i pole stuknięcia ≥ 56 px na `phone-360`, `pixel-7`, `tablet-768` i desktopie, w pionie i w poziomie, na każdym poziomie (najciaśniej 6 par).

**Contract**: wzór `odd-one-out-on-screen-layout.spec.ts`. Gdy rząd w poziomie wychodzi poniżej 56 px, zmniejsza się margines planszy albo pole obrazka, nie wysokość pola stuknięcia.

#### 2. Tag i opis

**File**: `src/lib/cards.ts` (wpis `cienie`), `src/lib/cards.test.ts`, `tests/e2e/catalog.spec.ts`, `tests/e2e/how-it-works.spec.ts`

**Intent**: „Cienie” dostają tag „Interaktywna” i zdanie o ekranie, jak „Od najmniejszego”.

**Contract**: `onScreen: true`; dopisek w `description`: kartę możesz wydrukować albo stuknąć „Rozwiąż na ekranie” i podać dziecku telefon, tablet lub komputer; dziecko stuka obrazek, potem jego cień, między nimi pojawia się kreska, sprawdza kartę przyciskiem ✓, a za dobre rozwiązanie chwali je postać. Listy kart z tagiem w trzech testach dostają „Cienie” w kolejności alfabetycznej (pierwsze).

#### 3. Usunięcie makiety

**File**: `public/mockup-shadows.html`

**Intent**: Strona tymczasowa nie trafia na prod; `mockup.mts` zostaje w folderze zmiany i trafia do archiwum.

**Contract**: plik usunięty; komentarz w `mockup.mts` mówi, że strona jest usunięta i jak ją odtworzyć.

#### 4. Roadmapa

**File**: `context/foundation/roadmap.md`

**Intent**: Status S-65 zgodnie z procesem (in-progress, done przy archiwizacji).

### Success Criteria:

#### Automated Verification:

- E2E układu na projektach Chromium
- `catalog.spec.ts` i `how-it-works.spec.ts` z „Cieniami” na liście kart z tagiem
- Pełne bramki CI lokalnie: lint, depcruise, test, astro check, build

#### Manual Verification:

- Brak przewijania na telefonie w pionie i poziomie przy 6 parach; tag „Interaktywna” na miniaturze „Cieni”; zdanie w „Jak to działa”; `/mockup-shadows.html` nie istnieje.

**Implementation Note**: jak w fazie 1.

---

## Testing Strategy

### Unit Tests:

- Każda gałąź `tapDot` (zaznaczenie, zdjęcie zaznaczenia, przeniesienie zaznaczenia, kreska w obie strony, zdjęcie kreski, przejęcie kreski z obu stron), `dirty` i `wrong` po każdej zmianie, `canCheck`, `checkPlay` dla dobrego i złego wyniku, `playInProgress`, klawiatura, rozwiązana karta bez zmian.

### Integration Tests:

- E2E przepływu i układu; sudoku i „Który nie pasuje” jako regresja; testy katalogu i „Jak to działa” z nową listą kart.

### Manual Testing Steps:

1. Strona „Cienie”, Poziom 4 → „Rozwiąż na ekranie” na telefonie w pionie: obrazki i cienie jak na kartce, nic się nie przewija.
2. Stuknij obrazek, potem cień: zielona gruba kreska; stuknij połączoną kropkę: kreska znika.
3. Połącz wszystko z jednym błędem → ✓: zła kreska bordowa, dobra para nie jest pokazana; popraw → ✓: pochwała, „Nowa karta”.
4. Obróć telefon: 6 par mieści się bez przewijania, stuknięcia trafiają.

## Performance Considerations

Obrazki rastrowe są już w pamięci przeglądarki (dociągnięte przez `ShadowsGenerator`); plansza nie rysuje ich od nowa przy stuknięciu.

## References

- Research: `context/changes/shadows-on-screen/research.md`
- Makieta: `context/changes/shadows-on-screen/mockup.mts`, decyzje `mockup-decisions.md`
- Wzorzec: `src/components/OddOneOutPlay.tsx`, `src/components/OddOneOutPlayBoard.tsx`, `src/lib/odd-one-out/play.ts`, `context/archive/2026-12-04-odd-one-out-on-screen/plan.md`
- PRD: US-48, FR-058, Business Logic „Karty na ekranie”, Open Questions 27

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles.

### Phase 1: Reguły gry i dokumenty

#### Automated

- [x] 1.1 Testy reguł zielone (npm test) — 74b288c2
- [x] 1.2 Lint, astro check i depcruise zielone — 74b288c2

#### Manual

- [x] 1.3 Słownik, US-48 i Business Logic spójne z S-61–S-64; PRD bez historii makiety — 74b288c2

### Phase 2: Widok gry i integracja

#### Automated

- [x] 2.1 Testy, lint, astro check, depcruise i build zielone — 33d99516
- [x] 2.2 E2E shadows-on-screen oraz regresja odd-one-out i sudoku zielone — 33d99516

#### Manual

- [x] 2.3 Przepływ dziecka na telefonie działa — 0eeb8fe6

### Phase 3: Układ, tag i domknięcie

#### Automated

- [x] 3.1 E2E układu bez przewijania, pole co najmniej 56 px na projektach Chromium — 0eeb8fe6
- [x] 3.2 Testy katalogu i „Jak to działa” z „Cieniami” zielone — 0eeb8fe6
- [x] 3.3 Pełne bramki CI lokalnie zielone — 0eeb8fe6

#### Manual

- [x] 3.4 Brak przewijania na telefonie przy 6 parach; tag, zdanie w „Jak to działa”; makieta usunięta — 0eeb8fe6
