# Sekwencje na ekranie (S-64) — plan wdrożenia

## Overview

Rodzic stuka „Rozwiąż na ekranie” na stronie Sekwencji, a dziecko wstawia stuknięciem kształty i liczby w puste pola ciągów, sprawdza ✓ i dostaje pochwałę postaci (PRD US-47, FR-057, Business Logic „Karty na ekranie”). Widok gry stoi na gotowej powłoce `PlayShell` z S-61; powłoka się nie zmienia.

## Current State Analysis

Pełny research: `context/changes/sequences-on-screen/research.md`.

- Powłoka widoku gry jest w `main` od S-61: `PlayShell` (historia, wyjście z „Gra trwa. Wyjść?”, pochwała, „Nowa …”, układ `play-wide`), `PaletteButton`, `RoundButton` (`src/components/PlayControls.tsx`), `WrongCellMark`. Wzorzec karty: `MoneyPlay.tsx` + `src/lib/money/play.ts` + integracja w `MoneyGenerator.tsx:50,159,184`.
- Karta Sekwencji niesie odpowiedź: `SequenceRow.values` to cały ciąg, `gaps` to indeksy pustych pól (`src/lib/sequence/generate.ts:17-34`). Generator gwarantuje jedną odpowiedź każdego ciągu, więc sprawdzenie to porównanie wartości.
- Liczby (1–20) występują tylko na Poziomie 4 (`mixed`, `down1`); w pustych polach jednej karty do 11 różnych liczb (pomiar 300 kart). Kształtów na karcie zwykle 5–7 z 7.
- Rysunek kształtu siedzi w `SequenceSheet` (`SequenceGenerator.tsx:234-266`), prywatnie.
- S-63 nie istnieje; S-64 nic z niego nie potrzebuje. S-62 (PR 542) nie zmienia powłoki, ale edytuje słownik, roadmapę, skrypt `test` w `package.json` i `src/lib/cards.ts` — te same pliki, w które S-64 dopisuje swoje wiersze.

## Desired End State

Na stronie Sekwencji obok Drukuj jest „Rozwiąż na ekranie”. Widok gry pokazuje ciągi karty (te same co na stronie, z kolorami z paska), pola podane jak na papierze, puste pola w przerywanej ramce bez „?”. Paleta to kształty tej karty w kolejności katalogu i gumka; gdy zaznaczone jest pole z liczbą, pod paletą stoi pasek 5 kolejnych liczb. ✓ jest aktywny, gdy wszystkie puste pola mają element; zły wynik wskazuje złe pola bez dobrej odpowiedzi; dobry daje pochwałę i „Nowa karta”. Nic się nie zapisuje. Układ mieści się bez przewijania na `phone-360`, `pixel-7`, `tablet-768` w pionie i w poziomie. PRD, słownik i roadmapa opisują decyzje tej zmiany.

### Key Discoveries:

- Odpowiedź pustego pola to `row.values[gap]`; brakujący kształt zawsze widać wcześniej w tym samym rzędzie (`SHOWN_BEFORE`, `src/lib/sequence/rules.ts:24-34`), więc paleta z kształtami karty niczego nie zdradza.
- `SequenceShapeColors` ma kredkę tylko dla kształtów obecnych na karcie (`src/lib/sequence/colors.ts:31-39`) — paleta z kształtami karty ma zawsze swoją kredkę.
- `PaletteButton.used` jest dla Sekwencji zawsze `false`: elementy się nie wyczerpują (US-47).
- Paleta sudoku 9×9 ma 10 narzędzi i zawija się w dwa rzędy (`SudokuPlay.tsx:133-175`) — ten sam wzór dla 8 narzędzi Sekwencji.
- `phone-360` to 360 × 780 (`playwright.config.ts:44-45`); przy 8 polach w rzędzie pole ma ok. 40 px.

## What We're NOT Doing

- Zmian w `PlayShell`, `PlayControls` i zachowaniu sudoku, „Kto ma więcej”, „Który nie pasuje”.
- Przeciągania symboli (PRD Non-Goals M-8; decyzja 2026-12-04: pozycja w roadmapie „Po tym kamieniu”, po teście z dzieckiem).
- Pełnej palety 1–20, klawiatury cyfr 0–9 i liczb z zakresu karty (odrzucone 2026-12-04 na rzecz paska 5 kolejnych liczb).
- Stempla dla liczb (każde pole z liczbą ma inną odpowiedź; liczby wstawia się tylko „pole, potem liczba”).
- Wpisywania liczb z klawiatury wprost (np. „14”).
- Tagu „Interaktywna” / `onScreen` i wiersza „Karty na ekranie” (S-66), Strykera (S-59), innego wariantu złego wyniku niż startowy (S-57, Open Questions 23).
- Zawijania długich rzędów i trybu „tylko w poziomie”.

## Implementation Approach

Reguły w czystym module (jak `money/play.ts`), widok jako cienka warstwa na `PlayShell`. Rysunek kształtu wydzielony z druku, żeby plansza i paleta nie kopiowały `switch` z `SequenceSheet`. Pliki wspólne z S-62/S-66 (słownik, roadmapa, `package.json`, `cards.ts`) dostają tylko dopisane albo pojedyncze zmienione wiersze, żeby scalanie było proste; przed każdym PR `main` scalony do gałęzi.

## Critical Implementation Details

- **Pasek liczb jest stały w grze.** Okno 5 kolejnych liczb dla każdego pustego pola z liczbą losuje się raz w `startPlay` (dobra liczba w losowym miejscu okna, okno w granicach 1–20) i zapisuje w stanie; ponowne zaznaczenie pola pokazuje ten sam pasek. `startPlay` przyjmuje `random`, żeby testy były deterministyczne.
- **Stempel kształtu wstawia w każde puste pole**, także tam, gdzie odpowiedzią jest liczba (jak pomyłka na papierze). Stuknięcie pola przy aktywnym stemplu nie zaznacza pola, więc pasek liczb pojawia się tylko przy „pole, potem symbol” (bez stempla). Wybór liczby z paska wstawia ją w zaznaczone pole raz i odznacza pole.
- **Obszar stuknięcia pustego pola** jest większy niż ramka: na wysokość rzędu i nad sąsiednie pola podane (połowa odstępu z każdej strony przy sąsiedniej luce). Pola podane nie są stukalne.

## Phase 1: Słownik, PRD, roadmapa i reguły

### Overview

Pojęcia i decyzje zapisane przed kodem, prerequisite S-64 poprawiony, czyste reguły gry z testami.

### Changes Required:

#### 1. Słownik

**File**: `context/domain/glossary.md`

**Intent**: Dopisać w „Karty na ekranie” pojęcia tej karty, zanim powstanie kod.

**Contract**: nowe wiersze: „Pole ciągu” (pole rzędu w widoku gry; podane albo puste, `SequencePlayState`), „Pasek liczb” (5 kolejnych liczb z dobrą w losowym miejscu, pokazywany przy zaznaczonym polu z liczbą; `SequencePlayState.numberChoices`; nie nazywaj „klawiaturą”); dopisek do „Paleta”, że w Sekwencjach to kształty karty i nic się nie wyczerpuje. Tylko dopisane wiersze (S-62 zmienia „Zły rząd” w tej samej tabeli).

#### 2. PRD

**File**: `context/foundation/prd.md`

**Intent**: Zapisać decyzje 2026-12-04, bo zmieniają US-47 i NFR.

**Contract**: US-47 kryterium palety: kształty karty w kolejności katalogu i gumka; liczby nie w palecie, tylko pasek 5 kolejnych liczb po zaznaczeniu pola z liczbą (dobra w losowym miejscu, 1–20), liczby bez stempla. Business Logic „Karty na ekranie”, wiersz Sekwencje w tabeli: to samo skrótem. NFR o 56 px: dla Sekwencji 56 px dotyczy palety, paska i ✓; pole ciągu ma obszar stuknięcia na wysokość rzędu, a dwa sąsiednie puste pola dzielą szerokość (ok. 40 px na 8 polach w pionie), jak pola sudoku 9×9. Open Questions 28 przekreślone z rozstrzygnięciem. Non-Goals M-8 bez zmian (przeciąganie zostaje poza M-8).

#### 3. Roadmapa

**File**: `context/foundation/roadmap.md`

**Intent**: Poprawić zależność i zapisać przeciąganie.

**Contract**: S-64 Prerequisites „S-56, S-63” → „S-61” (tabela i blok), Unknowns: OQ 28 rozstrzygnięte; Backlog Handoff S-64: „Po S-61”. Parked: z wiersza „Głos postaci, podpowiedzi…, przeciąganie symboli” usunąć przeciąganie; „Po tym kamieniu”: nowa pozycja „Przeciąganie symboli we wszystkich kartach na ekranie” (drugi sposób obok stuknięć, po teście z dzieckiem, decyzja 2026-12-04). Status S-64 ustawia `/10x-implement` (`in-progress`).

#### 4. Reguły

**File**: `src/lib/sequence/play.ts`, `src/lib/sequence/play.test.ts`, `package.json` (skrypt `test`)

**Intent**: Stan i przejścia gry, bez Reacta.

**Contract**: pole identyfikowane `{ row, gap }` (indeks rzędu i indeks pola w rzędzie). `SequencePlayState { entries (wartość dziecka na każde puste pole albo null), selected, tool (kształt | "eraser" | null), numberChoices (okno 5 liczb dla każdego pustego pola z liczbą), dirty, solved, wrong (lista pól) }`. Funkcje: `startPlay(card, random)`, `sequencePalette(card)` (kształty karty w kolejności `SEQUENCE_SHAPES`), `tapField(state, field)` (stempel wstawia / ten sam kształt czyści / gumka czyści; bez stempla zaznacza albo odznacza), `tapTool(state, tool)` (z zaznaczonym polem i bez stempla wstawia raz i odznacza; inaczej włącza/wyłącza stempel), `tapNumber(state, value)` (tylko przy zaznaczonym polu z paskiem), `pressKey(state, card, key)` (strzałki: następne/poprzednie puste pole w kolejności czytania, góra/dół: najbliższe puste pole w rzędzie wyżej/niżej; `1`–`9`: N-ta liczba paska, gdy zaznaczone pole ma pasek, inaczej N-ty kształt palety; Backspace/Delete czyści; Enter sprawdza), `canCheck` (wszystkie puste pola wypełnione i `dirty`), `checkPlay(state, card)` (porównanie z `row.values[gap]`, `wrong` = złe pola, `solved` przy zgodności), `playInProgress`. Testy: oba sposoby wstawiania, czyszczenie, gumka, stempel w pole z liczbą, pasek stały i zawiera dobrą liczbę w granicach 1–20 (także na brzegach 1 i 20), dobra liczba w różnych miejscach okna przy różnych `random`, ✓ nieaktywny/aktywny/po sprawdzeniu, zły i dobry wynik, klawiatura. Dopisać plik testu do skryptu `test`.

### Success Criteria:

#### Automated Verification:

- Testy reguł i reszty: `npm test`
- `npm run lint`, `npx astro check`, `npm run depcruise`

#### Manual Verification:

- PRD, słownik i roadmapa czytają się spójnie z decyzjami 2026-12-04 (pasek liczb, 56 px, przeciąganie, prerequisite S-61)

**Implementation Note**: Po zielonych bramkach i `/10x-impl-review` PR fazy do `main`; poczekać na potwierdzenie ręczne przed fazą 2.

---

## Phase 2: Widok gry

### Overview

Plansza, paleta z paskiem liczb, integracja na stronie i e2e przebiegu.

### Changes Required:

#### 1. Rysunek kształtu

**File**: `src/components/SequenceShapeGlyph.tsx`; `SequenceGenerator.tsx` go używa

**Intent**: Wydzielić z `SequenceSheet` przełożenie `sequenceShapeOutline` na `circle`/`polygon`/`path` z wypełnieniem i konturem; wygląd druku bez zmian.

**Contract**: `SequenceShapeGlyph({ shape, cx, cy, size, ink, filled, strokeWidth })`.

#### 2. Plansza

**File**: `src/components/SequencePlayBoard.tsx`

**Intent**: Jeden skalowany SVG z rzędami: pola podane jak na papierze (kształt w kolorze z paska, liczba), puste pola w przerywanej ramce bez „?” z wartością dziecka, zaznaczone pole, `WrongCellMark` na złych polach. Każde puste pole jest przyciskiem (nazwa dostępna, `data-*` dla e2e) z powiększonym obszarem stuknięcia.

**Contract**: `SequencePlayBoard({ card, state, colors, onField })`, `sequenceBoardAspect(fieldsPerRow, rowCount)` dla `PlayShell.boardAspect`.

#### 3. Widok

**File**: `src/components/SequencePlay.tsx`

**Intent**: Złożyć `PlayShell`: plansza, paleta (`PaletteButton` dla kształtów i gumki, `--tools` = liczba narzędzi), pasek liczb pod paletą tylko przy zaznaczonym polu z liczbą (pięć `PaletteButton` z liczbą), ✓ (`RoundButton`), klawisze. Stan jak w `MoneyPlay` (nowa karta = nowa gra, `closed` przy `card === null`).

**Contract**: `SequencePlay({ card, colors, characterSrc, onNewCard, onClose })`; `data-sequence-play` na treści; tytuł „Sekwencje na ekranie”, „Nowa karta”.

#### 4. Integracja

**File**: `src/components/SequenceGenerator.tsx`

**Intent**: Stan `playing`, `onPlay`/`playDisabled` do `CardPage`, `SequencePlay` z `view.verified.card`, `colors`, `bar.characterSrc`, `handleGenerate`, jak `MoneyGenerator`.

### Success Criteria:

#### Automated Verification:

- `npm test`, `npm run lint`, `npx astro check`, `npm run depcruise`, `npm run build`
- E2E `tests/e2e/sequences-on-screen.spec.ts` (projekt `chromium`, z `E2E_PORT`): wejście, stempel, pole potem kształt, pasek liczb na Poziomie 4 (pięć kolejnych liczb, wstawienie), gumka, ✓ nieaktywny i aktywny, zły wynik ze wskazanymi polami, dobry wynik z pochwałą i „Nowa karta”, wyjście z potwierdzeniem, brak tekstu poza okienkiem, druk strony bez zmian
- E2E sudoku i „Kto ma więcej” na ekranie bez zmian zielone

#### Manual Verification:

- Przepływ dziecka na telefonie na Poziomach 1 i 4; kolory jak na pasku; pasek liczb zrozumiały

**Implementation Note**: Po zielonych bramkach i `/10x-impl-review` PR fazy do `main`; poczekać na potwierdzenie ręczne przed fazą 3.

---

## Phase 3: Układ, „Jak to działa”, domknięcie

### Overview

Pomiar układu na urządzeniach, zdanie w opisie karty, bramki CI.

### Changes Required:

#### 1. Układ

**File**: `tests/e2e/sequences-on-screen-layout.spec.ts`; poprawki w `SequencePlay*` w razie potrzeby

**Intent**: Na `phone-360`, `pixel-7`, `tablet-768` w pionie i w poziomie, na Poziomie 4 (8 pól, 7 rzędów, pasek liczb widoczny): brak przewijania, plansza, paleta, pasek i ✓ w oknie, przyciski palety i paska ≥ 56 px, obszar stuknięcia pustego pola co najmniej na wysokość rzędu.

**Contract**: wzór `money-on-screen-layout.spec.ts`.

#### 2. Opis karty

**File**: `src/lib/cards.ts`

**Intent**: Jedno zdanie o rozwiązaniu na ekranie w `description` karty `sekwencje`, jak sudoku i „Kto ma więcej” (US-47; wiersz „Karty na ekranie” zostaje dla S-66).

#### 3. Roadmapa

**File**: `context/foundation/roadmap.md`

**Intent**: Stan S-64 zgodny z rzeczywistością przed archiwizacją (status ustawia implement / archive).

### Success Criteria:

#### Automated Verification:

- E2E układu na projektach Chromium zielone: `npx playwright test sequences-on-screen-layout` (z `E2E_PORT`)
- Pełne bramki CI lokalnie: `npm run lint`, `npm run depcruise`, `npm test`, `npx astro check`, `npm run build`, e2e Chromium

#### Manual Verification:

- Brak przewijania na prawdziwym telefonie w pionie i poziomie (Safari i Chrome iOS); zdanie w „Jak to działa” przy Sekwencjach

---

## Testing Strategy

### Unit Tests:

- `src/lib/sequence/play.test.ts`: przejścia stanu, pasek liczb (stały, zawiera dobrą, granice 1–20, losowe miejsce), sprawdzenie, klawiatura.

### Integration Tests:

- `tests/e2e/sequences-on-screen.spec.ts` (przebieg), `sequences-on-screen-layout.spec.ts` (układ); istniejące e2e widoków gry jako regresja.

### Manual Testing Steps:

1. Strona Sekwencji, Poziom 4, kolory włączone → „Rozwiąż na ekranie”: kształty w kolorach karty, paleta bez kształtów spoza karty.
2. Zaznaczyć pole z liczbą → pasek 5 liczb; wybrać liczbę → wstawiona, pole odznaczone; ponownie zaznaczyć → ten sam pasek.
3. Stempel kształtu w kilka pól, także w pole z liczbą; ✓ → złe pola wskazane bez dobrej odpowiedzi.
4. Poprawić i ✓ → pochwała, „Nowa karta”; wyjście w trakcie gry pyta.

## Performance Considerations

Brak: karta ma najwyżej 7 × 8 pól; generator już mieści się w 5 s.

## References

- Research: `context/changes/sequences-on-screen/research.md`
- Wzorzec: `context/archive/2026-12-02-compare-on-screen/plan.md`, `src/components/MoneyPlay.tsx`, `src/lib/money/play.ts`
- PRD: US-47, FR-057, Business Logic „Karty na ekranie”, Open Questions 28

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Słownik, PRD, roadmapa i reguły

#### Automated

- [x] 1.1 Testy reguł i reszty zielone — f7807cb6
- [x] 1.2 Lint, astro check i depcruise zielone — f7807cb6

#### Manual

- [x] 1.3 PRD, słownik i roadmapa spójne z decyzjami 2026-12-04 — f7807cb6

### Phase 2: Widok gry

#### Automated

- [x] 2.1 Testy, lint, astro check, depcruise i build zielone — 35b4dd2b
- [x] 2.2 E2E sequences-on-screen zielone — 35b4dd2b
- [x] 2.3 E2E sudoku i „Kto ma więcej” na ekranie bez zmian zielone — 35b4dd2b

#### Manual

- [ ] 2.4 Przepływ dziecka na telefonie na Poziomach 1 i 4

### Phase 3: Układ, „Jak to działa”, domknięcie

#### Automated

- [x] 3.1 E2E układu na projektach Chromium zielone — db53be87
- [x] 3.2 Pełne bramki CI lokalnie zielone — db53be87

#### Manual

- [ ] 3.3 Brak przewijania na prawdziwym telefonie; zdanie w „Jak to działa”
