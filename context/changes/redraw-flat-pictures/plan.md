# Nowe rysunki w trzech kartach: plan

## Overview

„Policz”, „Który nie pasuje” i „Od najmniejszego” dostają osobny katalog rysunków: bez płaskich,
z 39 nowymi obrazkami. „Cienie” czytają dotychczasowy katalog i nie zmieniają się w niczym.

## Current State Analysis

Wszystkie cztery karty czytają `SHADOW_FAMILIES` (`src/lib/shadows/families.ts:13`). „Policz”
i „Który nie pasuje” grupują je przez `shadows/categories.ts`, „Od najmniejszego” bierze
`SHADOW_PICTURES` (`src/lib/size-order/drawings.ts:5`). Rysunek po id szukają przez
`shadowPictureById` też `shadows/bounds.ts` i `odd-one-out/pictures.ts`.

## Desired End State

| Karta                      | Dziś      | Po zmianie                     |
| -------------------------- | --------- | ------------------------------ |
| Policz                     | 257       | 257 (39 płaskich zastąpionych) |
| Który nie pasuje           | 282       | 266                            |
| Od najmniejszego (rysunki) | 661       | 597                            |
| Cienie                     | bez zmian | bez zmian                      |

Z trzech kart znika 103 rysunki: 39 zastąpionych, 10 dubli, 6 (arbuz, szklanka, płaski domek,
stodoła, chatka, igloo), 8 zabawek i 40 prostych wariantów kota, psa, królika, ptaka i misia.

## Key Discoveries

- Nowe rysunki muszą mieć nowe id, bo stare dalej żyją w „Cieniach”.
- `drawingBounds` i maski cieni działają tak samo dla obrazków PNG, więc wystarczy wspólne
  wyszukiwanie po id.
- Bez kolorów karta rysuje czarną sylwetkę, więc każdy nowy PNG potrzebuje pary `-cien.png`.

## What We're NOT Doing

- Zmian w „Cieniach”: rysunki, rodziny, poziomy i pomiary podobieństwa.
- Poprawiania istniejących obrazków PNG (np. buziek krabów).
- Nowych ustawień dla rodzica.

## Implementation Approach

Nowy moduł `src/lib/drawings/` składa katalog trzech kart z katalogu „Cieni”: odfiltrowuje
wycofane i dokłada nowe do tej samej rodziny, w której był zastąpiony rysunek. Dzięki temu
zasady „jeden z rodziny” i kategorie działają bez zmian.

## Phase 1: Pliki nowych rysunków

### Changes Required:

- **`scripts/shadows-cutout.mjs`**
  - **Intent**: trzecia grupa arkuszy („karty”) z pełnych arkuszy w Pobranych.
  - **Contract**: `public/drawings/<id>.png` i `<id>-cien.png` (400×400), dane id + maska
    w `src/lib/drawings/pictures.data.ts`. Otwory (ucha kubków, szalik) zostają otwarte.

### Success Criteria:

#### Automated Verification:

- 39 par plików, każda maska niepusta
- `npm run lint` bez błędów

#### Manual Verification:

- Użytkowniczka akceptuje arkusz: kolor i czarna sylwetka w rozmiarze z karty

## Phase 2: Karty czytają nowy katalog

### Changes Required:

- **`src/lib/drawings/`**
  - **Intent**: jeden katalog dla trzech kart.
  - **Contract**: lista rysunków, wyszukiwanie po id, rodzina, kategorie.
- **`count/`, `odd-one-out/`, `size-order/`, `CountDrawing`, `OddOneOutPicture`,
  `SizeOrderRowPicture`, trzy generatory, `shadows/bounds.ts`**
  - **Intent**: przejście na nowy katalog.
  - **Contract**: `shadows/card.ts`, `generate.ts` i `families.ts` bez zmian.
- **Testy, miniatury, PRD, glosariusz**
  - **Intent**: liczby i opisy kart zgodne z nowym katalogiem.
  - **Contract**: testy pilnują, że „Cienie” nie widzą nowych id, a trzy karty wycofanych.

### Success Criteria:

#### Automated Verification:

- `npm test`, `npm run lint`, `npm run depcruise`, `npx astro check`, `npm run build`
- e2e kart Policz, Który nie pasuje, Od najmniejszego i Cienie

#### Manual Verification:

- Użytkowniczka ogląda PDF i ekran telefonu dla trzech kart, w kolorze i bez

## Testing Strategy

Po każdej fazie `/10x-impl-review` w `reviews/`. Deliberate-break: nowe id dodane do rodziny
„Cieni” i wycofany rysunek w puli karty mają dać czerwone testy. Reguła różnicy cieni
w „Który nie pasuje” sprawdzana na nowych maskach.

## Migration Notes

Profile nie zapisują id rysunków, więc migracji nie ma (sprawdzić w fazie 2). Push i PR do
`main` dopiero po zgodzie; PR zabiera też commit `e8d9fe53`.

## Progress

> `- [ ]` do zrobienia, `- [x]` zrobione; po commicie fazy dopisuje się ` — <sha>`.

### Phase 1: Pliki nowych rysunków

#### Automated

- [x] 1.1 39 par plików, każda maska niepusta
- [x] 1.2 `npm run lint` bez błędów

#### Manual

- [x] 1.3 Akceptacja arkusza: kolor i sylwetka

### Phase 2: Karty czytają nowy katalog

#### Automated

- [x] 2.1 Testy, lint, depcruise, astro check, build
- [x] 2.2 e2e czterech kart

#### Manual

- [ ] 2.3 PDF i telefon dla trzech kart
