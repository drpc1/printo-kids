# Sekwencje Poziom 1: więcej różnych wierszy — plan wdrożenia

## Overview

Poziom 1 karty Sekwencje ma jedną regułę (`AB`), 5 pól i jedno puste pole zawsze na końcu, więc wiersz to uporządkowana para różnych kształtów z 7: dokładnie 42 możliwe wiersze (GitHub 555, punkt D). Dopisujemy trzy kształty (księżyc, kropla, romb, gotowe ścieżki ze Sudoku) do wspólnej listy `SEQUENCE_SHAPES`. Poziom 1 ma wtedy 10 × 9 = 90 różnych wierszy, a Poziomy 2–4 też zyskują wybór. Miejsce luki i reguły się nie zmieniają.

## Current State Analysis

- `src/lib/sequence/levels.ts:36-47`: Poziom 1 (`lat4`): `fieldsPerRow: 5`, `rowCount: 5`, `rules: [{ rule: "AB", minRows: 5 }]`, `gaps: 1`, `gapPlacement: "end"`.
- `src/lib/sequence/rules.ts:116-127` (`rowFromRule`): wiersz `AB` to losowa permutacja `SEQUENCE_SHAPES`, z której bierze się dwa pierwsze kształty. Karta nie pokazuje dwa razy tej samej sekwencji (`valuesKey`, `generate.ts`).
- `src/lib/sequence/shapes.ts:3-14`: `SequenceShape` to 7 wartości (koło, kwadrat, trójkąt, gwiazdka, serce, krzyżyk, strzałka); serce i krzyżyk już korzystają z `sudokuShapePath`. `sequenceShapeOutline` to `switch` po kształcie; te same obrysy czyta komponent strony, widok gry i skrypt miniatur, więc nie rozjeżdżają się.
- `src/lib/sudoku/shapes.ts:9-30`: Sudoku ma już dostrojone `diamond` (romb), `moon` (księżyc), `drop` (kropla) obok pięciu wspólnych.
- `src/lib/sequence/colors.ts:11-33`: 9 kredek, `assignSequenceColors` daje kształtowi o indeksie `i` kredkę `i`. Przy więcej niż 9 kształtach na karcie dziesiąty nie dostałby kredki (`undefined`) i `sequenceShapeInk` pokazałby go tuszem.
- Użycia `SEQUENCE_SHAPES`: `colors.ts`, `generate.ts`, `play.ts` (paleta gry w kolejności katalogu), `rules.ts`, `shapes.ts`; komponenty `SequenceShapeGlyph.tsx`, `SequencePlayBoard.tsx`; skrypt `scripts/build-thumbnails.mjs` generuje miniatury z prawdziwego generatora.
- Testy: `generate.test.ts:373` sprawdza, że poziomy pokazują każdy kształt; `shapes.test.ts` liczy granice obrysów; istnieją e2e `sequence-colors`, `sequence-reprint`, `sequences-on-screen`, `sequences-on-screen-layout`.
- PRD „Karta sekwencji” (`prd.md:1108`) i punkt na liście US (`prd.md:253`) mówią o siedmiu kształtach; glosariusz (`glossary.md:79`) „element ciągu (7 wartości)”.

## Desired End State

`SEQUENCE_SHAPES` ma 10 kształtów. Poziom 1 ma 90 różnych wierszy (było 42), z tego samego mechanizmu losowania. Nowe kształty są czytelne jako czarne kontury i w kolorze, nie wyglądają na większe ani mniejsze od reszty, a widok gry i miniatury pokazują je poprawnie. Karta, która pokazuje więcej niż 9 różnych kształtów, daje dziesiątemu kształtowi kredkę innego kształtu zamiast tuszu. PRD i glosariusz mówią o 10 kształtach.

### Key Discoveries:

- `src/lib/sequence/rules.ts:116-127` — wiersze `AB`, `AAB`, `ABC`, `ABB` biorą kształty z `SEQUENCE_SHAPES`, więc nowe kształty trafiają na wszystkie poziomy bez zmiany generatora.
- `src/lib/sequence/colors.ts:27-33` — przydział kredek zakłada najwyżej 9 kształtów na karcie; z 10 kształtami taka karta jest możliwa (już Poziom 1 ma 5 wierszy po 2 kształty).
- `src/lib/sudoku/shapes.ts:9-30` — romb, księżyc i kropla są gotowe i używane na Sudoku; `shapes.ts` Sekwencji już reużywa ścieżki serca i krzyżyka.
- `scripts/build-thumbnails.mjs` — miniatury katalogu pochodzą z prawdziwych generatorów, więc po zmianie warto je przebudować tylko jeśli zmiana jest widoczna na miniaturze Poziomu 2 (miniatura tej karty rysuje Poziom 2).

## What We're NOT Doing

- Zmiany miejsca luki na Poziomie 1 (zawsze ostatnie pole, decyzja użytkowniczki) ani innych reguł, długości ciągu i liczby wierszy.
- Poziomu specyficznej listy kształtów (nowe pole `shapes` w poziomie): kształty są wspólne dla wszystkich poziomów.
- Nowych kredek ani tokenów kolorów; limitu 9 kształtów na karcie.
- Nowych reguł ciągów i pozostałych punktów #555 (A, B).

## Implementation Approach

Makieta przed kodem: skrypt poza produktem rysuje obrysy trzech kształtów obok siedmiu dotychczasowych na rzędzie Poziomu 1 (czarne i w kredkach), a użytkowniczka akceptuje wygląd. Potem kod: trzy przypadki w `sequenceShapeOutline`, trzy id w `SEQUENCE_SHAPES`, cykliczny przydział kredek w `assignSequenceColors`, a testy przypinają listę, granice obrysów i brak kształtu bez kredki. Na końcu PRD, glosariusz i pełny pakiet z e2e.

## Decyzje w trakcie

- Mechanizm: 3 nowe kształty (księżyc, kropla, romb) zamiast 2 (decyzja użytkowniczki); to 10 kształtów i 90 wierszy.
- Luka Poziomu 1 zostaje zawsze na końcu (decyzja użytkowniczki).
- Zasięg: wspólna lista kształtów dla wszystkich poziomów (decyzja użytkowniczki).
- Kredki: gdy na karcie jest więcej niż 9 różnych kształtów, kredki przydziela się cyklicznie (kształt o indeksie 9 dostaje kredkę 0), żeby żaden kształt nie wypadł z koloru. Kształty różnią się formą, więc wzór zostaje czytelny; reguła „jedna kredka na kształt” ma wyjątek dla dziesiątego kształtu na karcie (decyzja planu 2026-12-07).
- Romb jest podobny do obróconego kwadratu; jeśli użytkowniczka odrzuci go na makiecie, wypada z puli (9 kształtów, 72 wiersze, cykliczny przydział kredek staje się zbędny, ale zostaje jako zabezpieczenie).

## Faza 1: Makieta

### Overview

Podgląd PNG nowych kształtów na rzędzie Poziomu 1 do akceptacji użytkowniczki.

### Changes Required:

#### 1. Skrypt podglądu kształtów

**File**: `context/changes/gh555-sekwencje-poziom1/mockup.mts`, `preview-ksztalty.png`

**Intent**: Narysować siedem dotychczasowych kształtów i trzy nowe (księżyc, kropla, romb) jako obrysy w skali pola Poziomu 1 (5 pól w rzędzie), czarne i w kredkach, plus kilka przykładowych rzędów `AB` z nowymi kształtami i jedną luką na końcu. Pokazać też kartę 10 kształtów w jednym zestawie kredek, żeby było widać cykliczny przydział.

**Contract**: Skrypt dopisuje trzy kształty do obrysów tak jak zrobi to produkt (tymczasowo w skrypcie: `sudokuShapePath("diamond" | "moon" | "drop", ...)` z `src/lib/sudoku/shapes.ts` i `size` jak w `sequenceShapeOutline`), używa `SEQUENCE_CRAYONS` z `colors.ts` i rysuje do PNG przez playwright chromium jak `context/archive/2026-12-05-szablony-przyroda-domy/render-preview.mts`. Podpisy są tylko do rozmowy.

### Success Criteria:

#### Automated Verification:

- Skrypt uruchamia się i zapisuje podgląd PNG bez błędu

#### Manual Verification:

- Użytkowniczka zaakceptowała wygląd księżyca, kropli i rombu (albo wskazała, który wypada)

**Implementation Note**: Po akceptacji podglądu zatrzymaj się; kod produktu zaczyna się dopiero po niej.

---

## Faza 2: Kod

### Overview

Trzy nowe kształty w kodzie, cykliczny przydział kredek i testy.

### Changes Required:

#### 1. Kształty

**File**: `src/lib/sequence/shapes.ts`

**Intent**: Dopisać `romb`, `ksiezyc`, `kropla` do `SequenceShape` i `SEQUENCE_SHAPES` oraz przypadki w `sequenceShapeOutline` korzystające z `sudokuShapePath("diamond" | "moon" | "drop", ...)`, z proporcjami tak dobranymi, by żaden kształt nie wyglądał na większy od innych (jak serce i krzyżyk).

**Contract**: `SEQUENCE_SHAPES.length === 10`; nowe kształty na końcu listy (kolejność katalogu decyduje o palecie gry i przydziale kredek); każdy obrys mieści się w kwadracie o boku `size` wokół środka.

#### 2. Kolory

**File**: `src/lib/sequence/colors.ts`

**Intent**: `assignSequenceColors` przydziela kredki cyklicznie (`index % SEQUENCE_CRAYONS.length`), żeby przy 10 kształtach na karcie żaden nie został bez kredki.

**Contract**: dla kart z najwyżej 9 kształtami wynik taki sam jak dotąd; przy 10 kształtach dziesiąty dzieli kredkę z pierwszym.

#### 3. Widok

**File**: `src/components/SequenceShapeGlyph.tsx`, `src/components/SequencePlayBoard.tsx` (tylko jeśli potrzeba)

**Intent**: Sprawdzić, że glif i paleta gry obsługują nowe kształty (paleta z 10 kształtami i gumką mieści się w szerokości ekranu telefonu); zmieniać tylko jeśli jest konkretna wada.

**Contract**: Bez zmian, jeśli komponenty czytają `sequenceShapeOutline` i `SEQUENCE_SHAPES`.

#### 4. Testy

**File**: `src/lib/sequence/shapes.test.ts`, `colors.test.ts`, `generate.test.ts`

**Intent**: Przypiąć 10 kształtów, granice obrysów nowych kształtów, cykliczny przydział (karta z 10 kształtami: każdy ma kredkę) i to, że Poziom 1 potrafi wylosować nowe kształty (zestaw wierszy `AB` na Poziomie 1 obejmuje wszystkie 90 par w wielu losowaniach albo przynajmniej każdy nowy kształt).

**Contract**: Istniejące testy generatora i reguł przechodzą bez zmian.

### Success Criteria:

#### Automated Verification:

- Testy sekwencji przechodzą: `npm test`
- Lint przechodzi: `npm run lint`
- Typy przechodzą: `npx astro check`

#### Manual Verification:

- Wygenerowane karty Poziomu 1–4 pokazują nowe kształty czytelnie, a karta mieści się na jednej stronie A4
- Widok gry pokazuje paletę z nowymi kształtami bez zasłaniania Generuj

**Implementation Note**: Po automatach zatrzymaj się na potwierdzenie ręczne.

---

## Faza 3: Dokumenty i weryfikacja

### Overview

PRD, glosariusz, pełny pakiet i przegląd.

### Changes Required:

#### 1. PRD i glosariusz

**File**: `context/foundation/prd.md` (sekcja „Karta sekwencji” i punkt o kształtach), `context/domain/glossary.md` (wiersz „Kształt (sekwencje)”)

**Intent**: Zmienić „siedem kształtów” na dziesięć z nazwami (koło, kwadrat, trójkąt, gwiazdka, serce, krzyżyk, ukośna strzałka, romb, księżyc, kropla), dopisać wyjątek kredek (dziesiąty kształt na karcie dzieli kredkę), zaktualizować „7 wartości” w glosariuszu; krótkie odniesienie „(decyzja RRRR-MM-DD, GitHub 555)”, bez historii.

**Contract**: Reguły PRD o kolorach i dwuznaczności bez zmian poza wymienionymi zdaniami.

#### 2. Weryfikacja

**File**: `context/changes/gh555-sekwencje-poziom1/reviews/impl-review.md`

**Intent**: `/10x-impl-review` przed PR-em oraz pełny pakiet CI lokalnie.

**Contract**: `npm run lint`, `npm run depcruise`, `npm test`, `npx astro check`, `npm run build`, e2e Chromium dla sekwencji.

### Success Criteria:

#### Automated Verification:

- Pakiet przechodzi: lint, depcruise, test, astro check, build
- E2E Chromium przechodzi dla sekwencji

#### Manual Verification:

- impl-review ma werdykt APPROVED
- Użytkowniczka potwierdza wydruk próbny Poziomu 1 na stagingu po merge

**Implementation Note**: Push i PR dopiero po zgodzie użytkowniczki; PR nie zamyka #555.

---

## Testing Strategy

### Unit Tests:

- `SEQUENCE_SHAPES` ma 10 kształtów, bez powtórzeń; obrysy nowych kształtów mieszczą się w polu.
- Przydział kredek: do 9 kształtów bez zmian, 10 kształtów: każdy ma kredkę.
- Generator: Poziom 1 losuje wiersze z nowymi kształtami i nadal spełnia reguły (jedna odpowiedź, luka na końcu, brak powtórzeń na karcie).

### Manual Testing Steps:

1. Wygenerować kilka kart Poziomu 1 i obejrzeć nowe kształty w czerni i w kolorze.
2. Włączyć widok gry i sprawdzić paletę z nowymi kształtami i gumką na telefonie.
3. Wydrukować próbną kartę i ocenić, czy czterolatek odróżni księżyc, kroplę i romb od kwadratu i koła.

## Performance Considerations

Brak: wiersze `AB` losują z 10 zamiast 7 kształtów, a sprawdzanie dwuznaczności zależy od długości ciągu, nie od liczby kształtów.

## References

- Issue: GitHub 555, punkt D
- Poziomy i reguły: `src/lib/sequence/levels.ts:36-47`, `src/lib/sequence/rules.ts:116-127`
- Kształty i kolory: `src/lib/sequence/shapes.ts`, `src/lib/sequence/colors.ts`, `src/lib/sudoku/shapes.ts:9-30`
- Poprzednia zmiana w tym obszarze: `context/archive/2026-12-05-szablony-przyroda-domy/` (schemat makiety i podglądu PNG)

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Makieta

#### Automated

- [x] 1.1 Skrypt uruchamia się i zapisuje podgląd PNG bez błędu — 60157c50

#### Manual

- [x] 1.2 Użytkowniczka zaakceptowała wygląd księżyca, kropli i rombu — 60157c50

### Phase 2: Kod

#### Automated

- [x] 2.1 Testy sekwencji przechodzą: `npm test` — 61efe2ec
- [x] 2.2 Lint przechodzi: `npm run lint` — 61efe2ec
- [x] 2.3 Typy przechodzą: `npx astro check` — 61efe2ec

#### Manual

- [x] 2.4 Wygenerowane karty Poziomu 1–4 pokazują nowe kształty czytelnie, a karta mieści się na jednej stronie A4 — 61efe2ec
- [x] 2.5 Widok gry pokazuje paletę z nowymi kształtami bez zasłaniania Generuj — 61efe2ec

### Phase 3: Dokumenty i weryfikacja

#### Automated

- [x] 3.1 Pakiet przechodzi: lint, depcruise, test, astro check, build
- [x] 3.2 E2E Chromium przechodzi dla sekwencji

#### Manual

- [ ] 3.3 impl-review ma werdykt APPROVED
- [ ] 3.4 Użytkowniczka potwierdza wydruk próbny Poziomu 1 na stagingu po merge
