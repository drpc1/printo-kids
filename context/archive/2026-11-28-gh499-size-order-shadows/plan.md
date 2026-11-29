# Od najmniejszego: rysunki z katalogu „Cienie” (GitHub 499) — Plan

## Overview

Karta „Od najmniejszego” dostaje trzecie źródło obrazków rzędów: rysunki katalogu „Cienie” (52 rodziny, ok. 400 rysunków, wektorowe i rastrowe). Rząd to jeden rysunek w 3–5 wielkościach na wspólnej linii dolnej, jak dziś ikona.

## Decyzje autorki (makieta `mockup-*.png` zaakceptowana, 2026-11-28)

- Kolory wyłączone: czarna sylwetka (cień: wektor bez detali albo `*-cien.png`). Kolory włączone: oryginalne kolory rysunku (kredka rzędu dotyczy tylko ikon i kształtów); kolor jest ten sam w całym rzędzie, bo to ten sam rysunek.
- Źródła: karta ma co najmniej jedną ikonę, jeden kształt i jeden rysunek; reszta rzędów losowo spośród trzech źródeł po równo (rysunków jest ok. 400, ważone zdominowałyby kartę); dwa rysunki jednej rodziny nie stoją na jednej karcie.
- Szerokie rysunki zmniejszają cały rząd jak szerokie ikony; reguła `minStepMm` (2 mm) i filtr `fitsLevel` działają bez zmian na proporcji z maski cienia 64×64 (`shadowMask`).

## What We're NOT Doing

- Nie zmieniamy karty „Cienie” ani „Który nie pasuje”; nie dodajemy kategorii ani przełączników.
- Nie zmieniamy `contentKey` (tylko poziom), poziomów ani wysokości.

## Phase 1: Logika

- `src/lib/size-order/drawings.ts` (nowy): `DRAWING_PICTURES`/`drawingById`, `drawingFamilyId`, `drawingBounds` (obwiednia maski cienia w pudełku 100×100, cache).
- `types.ts`: `SizeOrderPicture` + `{ kind: "drawing"; id }`. `layout.ts`: `pictureAspect` dla rysunku z obwiedni. `card.ts`: `unknown-picture` zna rysunki; `missing-drawing`; `duplicate-family`. `generate.ts`: trzy pule, po jednym ze źródła, `fitsLevel`, bez powtórek rodziny.
- Testy: reguły (każdy kod), generator (3 źródła, rodziny, nie rosnąco/malejąco, sąsiednie wielkości ≥ krok) na wszystkich poziomach i wielu ziarnach, `pictureAspect` dla każdego rysunku, `knownBad` w `engine.ts`.
- Kryterium: `npm test`, `npm run lint`, `npx astro check`, `npm run depcruise`.

## Phase 2: Arkusz i dokumenty

- `SizeOrderSheet.tsx`: gałąź `drawing` (obraz rastrowy albo kształty wektorowe, wspólny kod z `ShadowsSheet` wyciągnięty do komponentu bez zmiany zachowania „Cienie”).
- PRD (US-37, Business Logic „Od najmniejszego”), glosariusz, README/„Jak to działa” jeśli opisuje obrazki; e2e/preview jeśli liczą obrazki.
- Wydruk próbny: czytelność w 24 mm (trudny) potwierdza autorka (Open Questions 19).

## Progress

### Phase 1: Logika

- [x] drawings.ts, typy, layout, card, generate
- [x] testy (npm test 2098 ok, lint ok); impl-review: razem z fazą 2

### Phase 2: Arkusz i dokumenty

- [x] SizeOrderSheet, ShadowPicture.tsx wspólny z Cieniami
- [x] PRD i glosariusz
- [ ] `/10x-impl-review`, PR
