# Plan: „Który nie pasuje” - rysunki z katalogu „Cienie” w regule kategorii (GitHub 498)

## Overview

Reguła „kategoria obiektu” bierze dziś 25 czarnych ikon w 5 kategoriach, więc rzędy się powtarzają. Dokładamy drugie źródło: rysunki z katalogu karty „Cienie” (kolorowe z kolorami, czarne cienie bez), w 9 rozłącznych kategoriach. Ikony zostają; wiersz kategorii bierze same ikony albo same rysunki.

## Decyzje (autorka, 2026-11-28, makiety mockup-a..d.png)

- Kolor: kolorowe rysunki tylko po włączeniu Kolorów, bez kolorów czarne cienie (maska katalogu). Przełącznik Kolorów układa nową kartę jak dziś.
- Ikony zostają; rząd nigdy nie miesza ikon i rysunków (inny styl byłby drugą, niezamierzoną odpowiedzią).
- Kategorie rysunków (rozłączne): Zwierzęta, Ptaki i owady, Morze, Pojazdy, Ubrania, Jedzenie, Rośliny, Domy i budowle, Naczynia; rodziny jak w `mockup.mts`. Pozostałe rodziny poza regułą.
- Odstająca jest zawsze z innej kategorii niż reszta rzędu, nigdy z tej samej rodziny.

## Current State

- `src/lib/odd-one-out/rules.ts`: `OddItem` ma `shape` albo `icon`; `itemFeature("category")` czyta kategorię ikony; `oddOneOutRowProblems` sprawdza jednoznaczność względem wszystkich cech.
- `generate.ts` `categoryRow` losuje n-1 ikon z jednej kategorii i jedną z innej; reguła kategorii tylko na poziomie trudnym (6 obrazków).
- Katalog: `src/lib/shadows/families.ts` (`SHADOW_FAMILIES`, `shadowPictureById`), obrazki wektorowe (`shapes`) albo rastrowe (`raster.image`, `raster.shadow`, `raster.mask`); `shadowDifference` w `src/lib/shadows/raster.ts`.
- Rysowanie: `src/components/OddOneOutPicture.tsx` (ikony), `ShadowsSheet.tsx` `PictureInField` (rysunki katalogu).

## What We're NOT Doing

- Nie zmieniamy zachowania karty „Cienie” ani plików karty „Od najmniejszego” (osobna sesja, #499).
- Nie dodajemy reguły kategorii na poziomach łatwy i średni, kategorii „Kształty”, kategorii dla rodzin nieprzypisanych (zabawki, klucze, parasole, roboty, rakiety, bałwanki, stracharze, kwiaty w doniczkach).
- Nie mieszamy ikon i rysunków w jednym rzędzie; nie zmieniamy reguł kształt, rozmiar, liczba, kolor.

## Phase 1: Dane, reguły i generator (bez UI)

### Changes Required:

1. `src/lib/odd-one-out/pictures.ts` (nowy)
   **Intent**: kategorie rysunków i ich rodziny z katalogu „Cienie”; lista rysunków kategorii.
   **Contract**: `PICTURE_CATEGORIES` (id, nazwa, `familyIds`), `picturesOfCategory(id): readonly ShadowPicture[]`, `pictureCategoryOf(pictureId)`.
2. `src/lib/odd-one-out/rules.ts`
   **Intent**: trzeci rodzaj obrazka obok kształtu i ikony.
   **Contract**: `OddItem.picture: string | null`; dokładnie jedno z `shape`/`icon`/`picture`; rysunek ma `count` 1 i `crayon` null; `itemFeature("category")` dla rysunku to `pic:<kategoria>`; `itemKey` uwzględnia `picture`; wiersz kategorii ma wszystkie obrazki z jednego źródła (ikony albo rysunki), n-1 różnych z jednej kategorii i jeden z innej; nowy kod problemu `mixed-sources`; w wierszu rysunków każde dwa cienie różnią się co najmniej o `MIN_PICTURE_SHADOW_DIFFERENCE` (kod `similar-shadows`), żeby czarne cienie nie zlewały się (czajnik, konewka, kubek).
3. `src/lib/odd-one-out/generate.ts`
   **Intent**: wiersz kategorii losuje źródło (ikony albo rysunki) i buduje wiersz z puli; próg podobieństwa cieni jest warunkiem losowania (ponawianie), nie tylko walidacji.
   **Contract**: sygnatura `generateOddOneOutCard` bez zmian; dystraktor rozmiaru zostaje.
4. Testy: `rules.test.ts` (znane złe: mieszane źródła, dwa podobne cienie, odstająca z tej samej kategorii, rysunek z `count` ≠ 1), `generate.test.ts` (sto kart trudnych: każda przechodzi walidator; w próbie pojawiają się oba źródła; każda kategoria ma co najmniej 5 rysunków), `pictures.test.ts` (rodziny istnieją, każda w najwyżej jednej kategorii). Niezależna wyrocznia w teście: w każdym wierszu kategorii dokładnie jedna kategoria występuje raz.

### Success Criteria:

#### Automated Verification:

- `npm test` przechodzi, w tym nowe testy jednoznaczności i podobieństwa cieni.
- `npm run lint`, `npx astro check` i `npm run depcruise` przechodzą.

#### Manual Verification:

- Generator nie zwraca `CardExhausted` w 200 losowaniach kart trudnych z kolorami i bez.

## Phase 2: Rysowanie na karcie i miniatury

### Changes Required:

1. `src/components/OddOneOutPicture.tsx` (+ ewentualnie mały wspólny komponent rysunku katalogu wyciągnięty z `ShadowsSheet.tsx` bez zmiany jego wyniku)
   **Intent**: rysunek w polu obrazka: z kolorami kolorowy (wektor albo `image`), bez kolorów cień (wektor w czerni albo `shadow`); rozmiar mały/duży jak ikony.
   **Contract**: wybór po `item.picture`; wynik SVG, bez nowych kolorów poza tokenami `--picture-*`.
2. `scripts/build-thumbnails.mjs`: sprawdzić, czy miniatura zależy od ikon; dopasować tylko gdy to konieczne.
3. Testy układu i e2e: karta trudna z kolorami i bez mieści się na A4, rzędy z rysunkami nie wychodzą poza margines 10 mm.

### Success Criteria:

#### Automated Verification:

- `npm test`, `npm run lint`, `npm run build` przechodzą; e2e karty „Który nie pasuje” zielone (z `E2E_PORT`).

#### Manual Verification:

- Podgląd w przeglądarce: kolorowe rysunki z Kolorami, czarne cienie bez; druk na jednej stronie A4 (Safari, Chrome iOS, Brave iOS potwierdza autorka na wydruku).

## Phase 3: Dokumentacja

### Changes Required:

1. `context/foundation/prd.md`: US-25/US-26, Business Logic „Karta „Który nie pasuje””, Open Questions 14 (czytelność rysunków w rzędzie i cieni na wydruku).
2. `context/domain/glossary.md`: „Rysunek kategorii” (rysunek katalogu „Cienie” użyty w regule kategorii), `OddItem.picture`, odróżnienie od „Obrazek rastrowy”; opis rodzaju w `src/lib/cards.ts` i strona „Jak to działa”, jeśli wspominają ikony.

### Success Criteria:

#### Automated Verification:

- `npm test` (testy opisów rodzajów i strony „Jak to działa”) przechodzi.

#### Manual Verification:

- PRD i glosariusz zgodne z kodem (nazwy kategorii, próg cieni).

## Progress

### Phase 1: Dane, reguły i generator (bez UI)

#### Automated

- [x] 1.1 `npm test` przechodzi, w tym nowe testy jednoznaczności i podobieństwa cieni
- [x] 1.2 `npm run lint`, `npx astro check` i `npm run depcruise` przechodzą

#### Manual

- [x] 1.3 Generator nie zwraca `CardExhausted` w 200 losowaniach kart trudnych z kolorami i bez

### Phase 2: Rysowanie na karcie i miniatury

#### Automated

- [x] 2.1 `npm test`, `npm run lint`, `npm run build` przechodzą; e2e karty zielone

#### Manual

- [ ] 2.2 Podgląd: kolorowe rysunki z Kolorami, czarne cienie bez; jedna strona A4 przy druku

### Phase 3: Dokumentacja

#### Automated

- [x] 3.1 `npm test` przechodzi

#### Manual

- [x] 3.2 PRD i glosariusz zgodne z kodem
