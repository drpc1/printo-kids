# „Który nie pasuje”: nowe ikony kategorii — Implementation Plan

## Overview

Reguła kategorii na karcie „Który nie pasuje” (i „Od najmniejszego”, które biorą te same ikony) ma dziś 25 ikon, po 5 w kategorii. Dodajemy 25 ikon z arkuszy Gemini użytkowniczki: 19 nowych i 6 zamienników (kaczka, truskawka, arbuz, szyszka, żołądź, słonecznik). Rastry zamieniamy na wektor śledzeniem warstwami kolorów, więc ikony zostają danymi w kodzie (ton `ink` z `crayon`, wycięcia jako dziury), a druk czarny i kolorowy działa jak dotąd. GitHub 555, punkt B (ostatni; PR nie zamyka #555).

## Current State Analysis

- `src/lib/odd-one-out/icons.ts` (411 linii): typy, pomocniki i lista `ICONS` z 25 ikon z prymitywów (koło, elipsa, prostokąt, wielokąt, `path` z M/L/Q/C/A/Z). Ton `paper` to białe wycięcie, `ink` to sylwetka w `crayon`; bez kolorów całość jest czarna.
- Generator reguły kategorii losuje `n−1` ikon z `iconsOfCategory(major)` i jedną z innej (`generate.ts:98-106`), więc większa kategoria nie wymaga zmian w generatorze. „Od najmniejszego” bierze `ICONS` w całości (`size-order/generate.ts:16`); szerokie ikony zmniejszają rząd, filtr `minStepMm` to ogarnia.
- Rysowanie ścieżek: `OddOneOutPicture.tsx` (`<path fill>` bez `fill-rule`) i `scripts/build-thumbnails.mjs` (`oddFigure`, ok. linii 657). Ścieżki z dziurami potrzebują `fill-rule="evenodd"`.
- Testy: `icons.test.ts` przypina „25 ikon, po 5”; id `kot`, `ryba`, `ptak`, `zolw`, `jablko`, `banan` w `rules.test.ts`, `pictures.test.ts`; `grzyb` w `size-order/layout.test.ts:44`. Usunięcie ikony z listy zamienników wymaga poprawki tych testów.
- Próbka śledzenia (kaczka, słonecznik, kościół, rower; `spike-sledzenie.png`) pokazała wierne kształty, 1,2–2,9 KB na ikonę i czytelność w ok. 15 mm. Śledzenie: `potrace` (npm, tylko w katalogu tymczasowym poza repo), maski z `sharp` (już w `node_modules`).
- Arkusze (`sheets/*.jpg`): zwierzeta, krowa, jedzenie, pizza, kosmos, przyroda, budowle (25 ikon: kaczka, pies, krowa, słoń, pszczoła; truskawka, arbuz, ser, babeczka, pizza; szyszka, żołądź, słonecznik, stokrotka, chmura; traktor, ciężarówka, rower, planeta, autobus; kościół, wiatrak, zamek, pagoda, blok).

## Desired End State

Katalog ikon ma 25 nowych ikon z arkuszy, a zamienniki zastąpiły ikony wybrane przez użytkowniczkę po makiecie (50 ikon, gdy nic nie wypada). Kategorie mają po 7–10 ikon. W rzędzie 15 mm każda ikona jest czytelna w kolorze i w czerni. `npm test`, lint, `astro check`, depcruise, build i e2e są zielone; PRD i glosariusz opisują nowy katalog.

### Key Discoveries:

- Wycięcia z arkuszy to dziury w masce koloru: nie potrzeba tonu `paper`, ale ścieżka musi się rysować z `evenodd`.
- Krowa (biała z brązowymi łatami) i stokrotka (białe płatki z konturem) nie mają w modelu białego ciała: krowa to brąz z białymi łatami, stokrotka ma wypełnione płatki.
- Cienkie części (komin traktora, rama i kierownica roweru, pestki słonecznika, okienka pagody) trzeba pogrubić albo uprościć przy śledzeniu.

## What We're NOT Doing

- Zmian generatora reguły kategorii, poziomów, reguł karty ani „Od najmniejszego” (poza nowymi ikonami w puli).
- Rastrów (PNG) jako ikon.
- Nowych kategorii; kategoria „Kształty” dalej nie bierze udziału.
- Nowej zależności w `package.json` (`potrace` tylko lokalnie w skrypcie makiety).
- Wydruku próbnego w tej zmianie (po merge, na stagingu, potwierdza użytkowniczka).

## Implementation Approach

Makieta najpierw, kod po akceptacji. Skrypt makiety w folderze zmiany śledzi 25 ikon, składa je do formatu `IconFigure` i podaje podgląd PNG, a stare i nowe ikony stoją obok siebie. Dopiero zatwierdzony wynik trafia do `src/lib/odd-one-out/icons/<kategoria>.ts` (pliki na kategorię składane w `ICONS` w `icons.ts`, który zostaje punktem wejścia z typami i pomocnikami).

## Phase 1: Makieta

### Overview

Skrypty i PNG w `context/changes/gh555-ikony-ktory-nie-pasuje/`; żadnego kodu produktu. Wynik: zatwierdzone ikony (JSON) i decyzja, które dzisiejsze ikony wypadają.

### Changes Required:

#### 1. Śledzenie arkuszy

**File**: `context/changes/gh555-ikony-ktory-nie-pasuje/trace-icons.cjs` (poza produktem; `potrace` instalowany w katalogu tymczasowym)

**Intent**: Zamienia ikony z `sheets/*.jpg` na warstwy `ink` + `crayon` ze ścieżkami w pudełku 100×100 (jedno miejsce po przecinku), z klasyfikacją pikseli do ośmiu kredek z dozwolonej listy każdej ikony.

**Contract**: Wyjście `icons-traced.json` z `{ id, name, category, figures: [{ kind: "path", d, tone: "ink", crayon }] }` zgodne z `IconFigure`. Każda ścieżka używa tylko M, L, C, Z. Uproszczenia: żołądź i słonecznik (kilka dużych pestek zamiast wielu), pogrubiona rama i kierownica roweru, komin traktora bez cienkiego trzonu, krowa brązowa z białymi łatami, stokrotka z wypełnionymi płatkami (szary lub niebieski).

#### 2. Podglądy i sprawdzenia

**File**: `context/changes/gh555-ikony-ktory-nie-pasuje/render-preview.cjs`, `check-icons.cjs`

**Intent**: Pokazuje użytkowniczce PNG: arkusz każdej kategorii (kolor i czerń, duży rozmiar, stare obok nowych) oraz wiersze kategorii jak na karcie (rozmiar mały ok. 15 mm, `n−1` + 1 odstająca) z regułami produktu. Sprawdza, że ikona mieści się w pudełku 100×100, ma co najmniej jeden `ink` z `crayon` z dozwolonej listy, a rozmiar danych jest rozsądny.

**Contract**: PNG `preview-<kategoria>.png` i `preview-rzedy.png`; `check-icons.cjs` kończy kodem ≠ 0 przy złamaniu któregokolwiek sprawdzenia.

### Success Criteria:

#### Automated Verification:

- Śledzenie i sprawdzenia przechodzą: `node context/changes/gh555-ikony-ktory-nie-pasuje/trace-icons.cjs && node context/changes/gh555-ikony-ktory-nie-pasuje/check-icons.cjs`
- Podglądy powstają: `node context/changes/gh555-ikony-ktory-nie-pasuje/render-preview.cjs`

#### Manual Verification:

- Użytkowniczka ocenia arkusze i wiersze 15 mm w kolorze i w czerni i zatwierdza (lub wskazuje poprawki)
- Użytkowniczka wskazuje, które 6 dzisiejszych ikon zastępują zamienniki (albo że wszystkie zostają)

**Implementation Note**: Po automatach zatrzymaj się na akceptację użytkowniczki; bez niej Faza 2 się nie zaczyna.

---

## Phase 2: Kod

### Overview

Zatwierdzone ikony trafiają do katalogu, a rysowanie obsługuje ścieżki z dziurami.

### Changes Required:

#### 1. Dane ikon

**File**: `src/lib/odd-one-out/icons/zwierzeta.ts`, `jedzenie.ts`, `przyroda.ts`, `kosmos.ts`, `budowle.ts`; `src/lib/odd-one-out/icons.ts`

**Intent**: Dzisiejsze i nowe ikony kategorii idą do pliku kategorii (wypadają te, które wskazała użytkowniczka); `icons.ts` zostaje z typami, pomocnikami (`iconById`, `iconsOfCategory`) i `ICONS` złożonym z plików kategorii.

**Contract**: `ICONS` zachowuje kształt `Icon[]`; id są unikalne i bez polskich znaków. Reguła depcruise: pliki w `icons/` importują typy z `../icons.ts`, a `icons.ts` ładuje pliki kategorii bez cyklu (typy wydzielone, jeśli trzeba, do `icons/types.ts`).

#### 2. Rysowanie ścieżek z dziurami

**File**: `src/components/OddOneOutPicture.tsx`, `scripts/build-thumbnails.mjs`

**Intent**: Wypełniona ścieżka ikony jest rysowana z `fill-rule="evenodd"`, żeby dziury (oko, okno, pestka) były dziurami.

**Contract**: Tylko wypełnione `path` (bez `strokeWidth`); wygląd dzisiejszych ścieżek się nie zmienia (są prostymi obrysami).

#### 3. Testy

**File**: `src/lib/odd-one-out/icons.test.ts` i testy, które używają zastąpionych id (`rules.test.ts`, `pictures.test.ts`, `size-order/layout.test.ts`)

**Intent**: Test liczby ikon sprawdza nowy katalog (kategorie z nowymi liczbami), a testy z usuniętymi id używają ikon, które zostały. Nowy test: ścieżka ikony z dziurą ma `evenodd` w rysowaniu (rendering) albo dane ikony zawierają podścieżki.

**Contract**: Pozostałe testy `icons.test.ts` (pudełko 100×100, `crayon`, brak `<`) obejmują nowe ikony bez zmian.

### Success Criteria:

#### Automated Verification:

- Testy przechodzą: `npm test`
- Lint: `npm run lint`
- Typy: `npx astro check`
- Zależności: `npm run depcruise`
- Build: `npm run build`

#### Manual Verification:

- Na `/odd-one-out` i `/size-order` ikony rysują się w kolorze i w czerni, dziury (skrzydło kaczki, okna kościoła) są dziurami

**Implementation Note**: Test deliberate-break: usunięcie `evenodd` albo ikony z kategorii ma zaczerwienić nowy test.

---

## Phase 3: Dokumenty i weryfikacja

### Overview

PRD, glosariusz i pełna weryfikacja.

### Changes Required:

#### 1. PRD i glosariusz

**File**: `context/foundation/prd.md` (wiersze o ikonach: reguła kategorii, Business Logic „Który nie pasuje”, „Od najmniejszego”), `context/domain/glossary.md`

**Intent**: Liczby i listy ikon w kategoriach są zgodne z kodem (nie „po pięć”), z odwołaniem „(decyzja RRRR-MM-DD, GitHub 555)”; krowa i stokrotka opisane jako wyjątki od „białego ciała”.

**Contract**: Reguła zamiast dopisku z datą; szczegóły i pomiary w folderze zmiany.

#### 2. Wydruk próbny

**File**: `context/changes/gh555-ikony-ktory-nie-pasuje/` (po merge)

**Intent**: Użytkowniczka drukuje próbnie na stagingu i potwierdza czytelność ikon (po merge, przed archiwizacją).

### Success Criteria:

#### Automated Verification:

- Wszystkie bramki: `npm test && npm run lint && npx astro check && npm run depcruise && npm run build`
- E2E (Chromium): `E2E_PORT=4399 npx playwright test --project=chromium`

#### Manual Verification:

- Wydruk próbny użytkowniczki na stagingu: ikony czytelne w kolorze i w czerni (po merge)

---

## Testing Strategy

### Unit Tests:

- Liczba ikon i kategorii, unikalność id, pudełko 100×100, `crayon` z dozwolonej listy (istniejące testy `icons.test.ts`).
- Generator kategorii losuje `n−1` ikon z dużej kategorii bez powtórek (istniejące testy `generate.test.ts`).

### Integration Tests:

- E2E Chromium dla kart „Który nie pasuje” i „Od najmniejszego” (istniejące specyfikacje).

### Manual Testing Steps:

1. Obejrzeć PNG makiety w kolorze i w czerni (arkusze i wiersze 15 mm).
2. Wygenerować kartę „Który nie pasuje” z regułą kategorii i „Od najmniejszego” z kilkoma ikonami.
3. Po merge wydrukować próbnie na stagingu.

## Performance Considerations

Dane ikon rosną o kilkadziesiąt KB; ścieżki mają jedno miejsce po przecinku. Generowanie karty (budżet 5 s) nie zmienia się: pula ikon rośnie, algorytm losowania nie.

## Migration Notes

Brak danych zapisanych po stronie użytkownika: ikony nie trafiają do profilu ani ostatnich parametrów (id ikony to dane wiersza karty, nie ustawienie).

## References

- Zgłoszenie: GitHub 555 (punkt B), `context/changes/gh555-ikony-ktory-nie-pasuje/change.md`
- Poprzednie ikony: `context/archive/2026-11-08-odd-one-out-card/` (makieta, `icons.mts`), `context/archive/2026-12-05-odd-one-out-kolorowe-ikony/`
- Próbka śledzenia: `context/changes/gh555-ikony-ktory-nie-pasuje/spike-sledzenie.png`
- Arkusze: `context/changes/gh555-ikony-ktory-nie-pasuje/sheets/`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Makieta

#### Automated

- [x] 1.1 Śledzenie i sprawdzenia przechodzą — 2e32aeda
- [x] 1.2 Podglądy powstają — 2e32aeda

#### Manual

- [x] 1.3 Użytkowniczka ocenia arkusze i wiersze 15 mm w kolorze i w czerni i zatwierdza — 2e32aeda
- [x] 1.4 Użytkowniczka wskazuje, które 6 dzisiejszych ikon zastępują zamienniki — 2e32aeda

### Phase 2: Kod

#### Automated

- [x] 2.1 Testy przechodzą — b13ce4fe
- [x] 2.2 Lint — b13ce4fe
- [x] 2.3 Typy — b13ce4fe
- [x] 2.4 Zależności — b13ce4fe
- [x] 2.5 Build — b13ce4fe

#### Manual

- [ ] 2.6 Na `/odd-one-out` i `/size-order` ikony rysują się w kolorze i w czerni, dziury są dziurami

### Phase 3: Dokumenty i weryfikacja

#### Automated

- [x] 3.1 Wszystkie bramki — 24bb6a77
- [ ] 3.2 E2E (Chromium)

#### Manual

- [ ] 3.3 Wydruk próbny użytkowniczki na stagingu (po merge)
