# Plan: szare rysunki towarów w „Sklepiku”

## Problem

Z wyłączonymi kolorami (ustawienie domyślne) towary drukowały się jako czarne sylwetki. Piłka była czarnym kołem, książka i kredki czarnymi plamami.

## Rozwiązanie

Gotowe szare kopie PNG (`nazwa-szary.png`) wszystkich 99 rysunków towarów, rozjaśnione (0,8 ciemności oryginału), robione przez `scripts/shop-gray.mjs`. Gotowe pliki, a nie filtr CSS/SVG, żeby wydruk nie zależał od obsługi filtrów w przeglądarce.

Poza zakresem: inne karty z cieniami („Cienie”, „Policz”, „Który nie pasuje”, „Od najmniejszego”), pieniądze, reguła różnych cieni w generatorze (zostaje, jest ostrzejsza niż potrzeba).

## Faza 1: szare towary

- `src/lib/shop/pictures.ts`: `shopGrayImage`, `shopSheetPicture(id, colors)`.
- `ShopSheet.tsx` i `build-thumbnails.mjs` biorą obraz z `shopSheetPicture`; miniatury `sklepik.svg` przebudowane.
- PRD (US-58, „Kolory”, pytanie 34): towary w odcieniach szarości.
- Testy: każdy towar ma plik szarej kopii (`goods.test.ts`); e2e sprawdza, że bez kolorów karta pokazuje tylko szare obrazki.

Sprawdzenie na papierze należy do punktów 4.2 i 4.4 planu `shop-card`.

## Testing Strategy

`npm test`, lint, depcruise, `astro check`, build, `tests/e2e/shop.spec.ts`, obejrzenie karty.

## Progress

### Faza 1: szare towary

#### Automated

- [x] 1.1 npm test, lint, depcruise, astro check i build przechodzą — e64b9483
- [x] 1.2 tests/e2e/shop.spec.ts przechodzi — e64b9483

#### Manual

- [ ] 1.3 Użytkowniczka potwierdza, że towary na karcie bez kolorów da się rozpoznać
