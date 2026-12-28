# Karta „Policz” z rysunkami z „Cieni” — plan

## Overview

Karta „Policz” (druk i gra na ekranie) bierze obrazki z katalogu karty „Cienie” zamiast z 60 prostych ikon. Kolory wyłączone dają czarny cień, włączone kolorowy rysunek, jak w „Który nie pasuje”.

## Current State Analysis

- Karta trzyma `iconId` i rysuje `IconPicture` (`src/components/CountSheet.tsx`, `CountPlayBoard.tsx`); obrys i wielkość liczy `iconBounds` (`src/lib/count/card.ts`, `layout.ts`).
- Katalog kategorii (9 kategorii, 282 rysunki) siedzi w `src/lib/odd-one-out/pictures.ts`, a obrys rysunku w `src/lib/size-order/drawings.ts`: oba należą do modułów innych kart.
- Rysunki rysuje `PictureInField` (`src/components/ShadowPicture.tsx`). Część to PNG 400×400 (ok. 116 KB), z osobnym plikiem cienia.
- Pula po odrzuceniu 15 słabych sylwetek: 267.

### Key Discoveries

- Próg podobieństwa sylwetek (`MIN_PICTURE_SHADOW_DIFFERENCE` = 0,08) nie wyłapuje rysunków przedstawiających to samo: `zwierzatka-6`/`ptaki-1` 0,64 (z odbiciem 0,36), `zolw`/`morskie-kawaii-3` 0,42 (0,26), `zolw`/`morskie-wydluzone-4` 0,54. Podniesienie progu nie pomaga: przy 0,25 odpada już 420 par z różnych kategorii, a te żółwie nadal przechodzą (`measure.mts`).
- Wszystkie 8 par poniżej 0,08 jest wewnątrz jednej kategorii.
- Na arkuszu 14 mm w różnych kategoriach to samo przedstawiają tylko: trzy żółwie oraz wróbel ze zwierząt obok kategorii ptaków.

## Desired End State

Cztery poziomy na wydruku i w grze pokazują rysunki z „Cieni”, bez 15 odrzuconych. Na jednej karcie każdy rodzaj jest z innej kategorii i nie ma dwóch rysunków tej samej rzeczy. Liczby, odstępy, margines 10 mm i limit 5 s działają jak dotąd. Miniatury i PRD opisują nowy stan.

## What We're NOT Doing

- „Który nie pasuje” i „Od najmniejszego” zachowują proste ikony; 15 rysunków wypada tylko z „Policz”.
- Bez zmian liczb, wielkości obrazków, układu kartki, poleceń, reguł gry i ustawień w profilu.
- Bez zmniejszania i kompresji plików PNG.
- Bez wydania `main` → `prod` (wstrzymane).

## Implementation Approach

Trzy rozstrzygnięcia:

1. **Różne kategorie na wszystkich poziomach**, także w rzędach (Poziomy 1–2), jak na zatwierdzonej makiecie. Wewnątrz kategorii są prawie bliźniaki (korony, lokomotywy, kraby).
2. **Jawna lista „to samo”** zamiast progu: grupa żółwi (`zolw`, `morskie-kawaii-3`, `morskie-wydluzone-4`) i grupa wróbla (`zwierzatka-6` i rysunki `ptaki-*`; motyle i chrząszcze mogą z nim stać). Karta bierze najwyżej jeden rysunek z grupy. Próg 0,08 zostaje jako test katalogu: każda para z różnych kategorii puli różni się co najmniej o niego.
3. **Wspólne dane katalogu do `src/lib/shadows/`** (`categories.ts`, `bounds.ts`), żeby „Policz” nie zależała od modułu innej karty. Lista odrzuconych i grupy „to samo” zostają w `src/lib/count/pictures.ts`.

## Critical Implementation Details

- `data-picture={indeks grupy}` to atrybut karty „Policz”: `PictureInField` wywołać z `marked={false}` i oznaczyć rysunek osobno (`data-drawing={id}`).
- Obrazy rastrowe trzeba dociągnąć przed Drukuj i przed przełączeniem kolorów (oba pliki), jak w `SizeOrderGenerator.tsx`; to samo przed grą, jeśli widok pokazuje rząd, którego kartka nie załadowała.

## Phase 1: Katalog rysunków we wspólnym miejscu

### Overview

Czyste przeniesienie, bez zmiany zachowania.

### Changes Required:

#### 1. Kategorie i obrys

**File**: `src/lib/shadows/categories.ts`, `src/lib/shadows/bounds.ts`; `src/lib/odd-one-out/{pictures,rules,generate}.ts`, `src/lib/size-order/{drawings,card,generate,layout}.ts`
**Intent**: Przenieść `PICTURE_CATEGORIES` z funkcjami kategorii oraz `drawingBounds` do katalogu „Cieni”; obie dotychczasowe karty importują je stamtąd.
**Contract**: Te same nazwy i wyniki; próg i porównanie cieni „Który nie pasuje” zostają u siebie. Istniejące testy przechodzą bez zmian asercji.

### Success Criteria:

#### Automated Verification:

- `npm run lint`, `npm run depcruise`, `npm test`, `npx astro check` przechodzą

## Phase 2: „Policz” z rysunkami

### Overview

Logika, kartka, gra i testy razem, bo zmienia się kształt karty.

### Changes Required:

#### 1. Pula

**File**: `src/lib/count/pictures.ts` (nowy)
**Intent**: Pula = rysunki kategorii minus 15 z `change.md`; grupy „to samo”.
**Contract**: 267 rysunków; test pilnuje liczby, listy odrzuconych, istnienia każdego id i progu 0,08 między kategoriami.

#### 2. Karta, generator, układ, silnik

**File**: `src/lib/count/{card,generate,layout,engine,levels,sheet}.ts`
**Intent**: `pictureId` zamiast `iconId`, wielkość z obrysu rysunku, pole `PictureInField` wyliczone tak, żeby obrys trafił w miejsce z układu. Generator bierze kategorię na rodzaj i pomija rysunki z już użytej grupy.
**Contract**: `CountGroup.pictureId`, `level.pictureMm`; kody `unknown-picture` (także odrzucony), `duplicate-picture`, `duplicate-category` (teraz na każdym poziomie), `lookalike-pictures`; `knownBad` i testy `src/lib/count/*.test.ts` obejmują nowe reguły. Stare: liczby, odstępy, pola, margines, budżet czasu.

#### 3. Widoki

**File**: `src/components/{CountSheet,CountPlayBoard,CountGenerator,CountPlay}.tsx`
**Intent**: `PictureInField` z `shadow={!colors}` na kartce, w polu gry i w pasku; dociąganie obrazów; blednięcie odhaczonego działa na rastrze i wektorze.
**Contract**: Atrybuty `data-picture`, `data-key-picture`, `data-mark` bez zmian; `data-drawing` i `data-shadow` do testów.

#### 4. E2E

**File**: `tests/e2e/count.spec.ts`, `count-on-screen.spec.ts`, `count-on-screen-layout.spec.ts`
**Intent**: Selektory `data-icon` → `data-drawing`; sprawdzić, że kolory podmieniają cień na rysunek bez nowej karty i że stuknięty obrazek blednie.

### Success Criteria:

#### Automated Verification:

- `npm run lint`, `npm run depcruise`, `npm test`, `npx astro check`, `npm run build` przechodzą
- E2E „Policz” przechodzą na projektach Chromium z własnym `E2E_PORT`

#### Manual Verification:

- Obejrzany wydruk (PDF) czterech poziomów i gra na szerokości telefonu, w kolorze i bez

## Phase 3: Miniatury i dokumenty

### Overview

To, co rodzic widzi w katalogu, i obowiązujące reguły.

### Changes Required:

#### 1. Miniatury

**File**: `scripts/build-thumbnails.mjs`, `public/thumbnails/<język>/`
**Intent**: Rysować „Policz” przez istniejące `shadowsPictureSvg`; odświeżyć miniatury tej karty.

#### 2. PRD i słownik

**File**: `context/foundation/prd.md` (`### Karta „Policz”`, US-54–US-56 tam, gdzie mówią o obrazku i kolorach), `context/domain/glossary/karty.md`
**Intent**: Przepisać obowiązującą regułę, bez historii i pomiarów; wąskie edycje (w głównym checkoucie są niezacommitowane zmiany opisu gry).

### Success Criteria:

#### Automated Verification:

- Skrypt miniatur przechodzi, a w diffie zmieniają się tylko miniatury „Policz”

#### Manual Verification:

- Wydruk 1:1 w skali 100%: rysunki 14 mm są czytelne w kolorze i jako cienie (użytkowniczka)
- Gra na prawdziwym telefonie (użytkowniczka)

## Testing Strategy

Jednostkowe: reguły puli i karty, wiele ziaren na każdym poziomie, układ i margines. E2E: trzy istniejące pliki „Policz”. Ręcznie: wydruk 1:1 i telefon. Mutacje `on-screen-count` obejmują `count/play.ts`, którego nie zmieniamy.

## Performance Considerations

Strona „Policz” zacznie ładować katalog „Cieni” (kod, jak już „Który nie pasuje”) i do 8 plików PNG na kartę (ok. 1 MB przy samych rastrach). Obrys liczy się tylko dla wylosowanych rysunków.

## Migration Notes

Karta nie jest zapisywana, profil się nie zmienia.

## References

- `context/changes/count-shadow-pictures/mockup.mts`, `probne-kartki.pdf`, `measure.mts`
- `src/components/OddOneOutPicture.tsx`, `src/components/SizeOrderGenerator.tsx`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands.

### Phase 1: Katalog rysunków we wspólnym miejscu

#### Automated

- [x] 1.1 `npm run lint`, `npm run depcruise`, `npm test`, `npx astro check` przechodzą — f513d980

### Phase 2: „Policz” z rysunkami

#### Automated

- [x] 2.1 `npm run lint`, `npm run depcruise`, `npm test`, `npx astro check`, `npm run build` przechodzą — 29c29550
- [x] 2.2 E2E „Policz” przechodzą na projektach Chromium z własnym `E2E_PORT` — 29c29550

#### Manual

- [x] 2.3 Obejrzany wydruk (PDF) czterech poziomów i gra na szerokości telefonu, w kolorze i bez — 29c29550

### Phase 3: Miniatury i dokumenty

#### Automated

- [x] 3.1 Skrypt miniatur przechodzi, a w diffie zmieniają się tylko miniatury „Policz” — fb32b3c2

#### Manual

- [ ] 3.2 Wydruk 1:1: rysunki 14 mm czytelne w kolorze i jako cienie
- [ ] 3.3 Gra na prawdziwym telefonie
