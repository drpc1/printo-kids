# Nowe obiekty szablonów w Przyrodzie i Domach i budowlach — plan wdrożenia

## Overview

Dokładamy po 3 obiekty do katalogu szablonów w kategoriach z najmniejszym wyborem: Przyroda (słonecznik, szyszka, żołądź) i Domy i budowle (brama zamku, kościół, wieża zegarowa; wiatrak odpadł, zob. „Decyzje w trakcie”). Każdy obiekt jest rysowany ręcznie w trzech rozmiarach (połowa 4×12, 6×15, 9×24). Katalog zasila naraz Symetrię, Nonogram, Dyktando graficzne i „Skopiuj obrazek”, więc jeden obiekt poprawia cztery karty (GitHub 555, punkt 1).

## Current State Analysis

- Przyroda ma 4 obiekty (`src/lib/symmetry/objects/przyroda.ts`: choinka, tulipan, muchomor, kaktus), Domy i budowle 4 (`budowle.ts`: domek, wieża zamku, latarnia, wieżowiec). Test `src/lib/symmetry/templates.test.ts:47` wymaga co najmniej czterech obiektów na kategorię i rozmiar; żaden test nie przypina dokładnej liczby.
- Obiekt to `SymmetryObjectSizes` (`half4`, `half6`, `half9`): trzy `SymmetryTemplate` z `base` (stałe kratki) i `parts` (części z wariantami, które losuje generator); litery kolorów i `holeColor` opisane w `src/lib/symmetry/template-format.ts`. Rejestr `src/lib/symmetry/templates.ts` składa katalog z tablic kategorii (`PRZYRODA`, `BUDOWLE`), więc rejestrowanie nie wymaga zmian poza dopisaniem obiektów do tych tablic.
- Reguły, które obiekt musi spełnić (PRD „Katalog szablonów obiektów”): symetria lewo–prawo, pion, czytelna sylwetka w 4×12, szeroki przy osi, dziury na detale, osiem kolorów kredek, brak części stykających się tylko rogiem; nonogram średni i trudny z jednym rozwiązaniem bez zgadywania; obrys dyktanda bez dotknięć i bez styku rogiem.
- Poprzednie zmiany (GitHub 124, S-54) mają sprawdzoną ścieżkę: rysunki w `mockup-drawings.json`, skrypt `check-mockup.mts` (reguły i pomiar plonu nonogramu i dyktanda), `render-preview.mts` (podglądy PNG), `emit-*.mts` (JSON → TypeScript). Wzory są w `context/archive/2026-11-22-seasons-objects-characters/` i `context/archive/2026-10-30-gh124-more-symetric-shapes/`.
- Arkusze wzorów z Gemini leżą w Pobranych użytkowniczki, ale wybraliśmy rysowanie z opisu i akceptację podglądów (decyzja poniżej).

## Desired End State

Przyroda i Domy i budowle mają po 7 obiektów w każdym rozmiarze, a katalog 51 obiektów (było 45). Każdy nowy obiekt przechodzi reguły symetrii, nonogramu i dyktanda w trzech rozmiarach (albo został zastąpiony zamiennikiem z listy), a kolejne karty w tych kategoriach powtarzają się wyraźnie rzadziej. Weryfikacja: `npm test`, `npm run lint`, `npx astro check`, `npm run build`, e2e, plus podglądy zaakceptowane przez użytkowniczkę przed kodem i wydruk próbny na stagingu.

### Key Discoveries:

- `src/lib/symmetry/templates.ts:30-39` — katalog to prosta lista tablic kategorii; nowe obiekty wchodzą przez dopisanie do `PRZYRODA` i `BUDOWLE`.
- `src/lib/symmetry/templates.test.ts:47-52` — próg „co najmniej cztery obiekty” już jest spełniony; nowe obiekty nie wymagają zmiany testu, ale test chroni przed odpadnięciem obiektu.
- Wariant części, który łamie regułę nonogramu albo obrysu, jest po prostu pomijany przez generator (PRD, „Karta nonogramu”, „Karta dyktanda graficznego”), więc obiekt wymaga co najmniej jednego poprawnego wariantu w każdym rozmiarze.
- Kolory szablonu koloruje „Skopiuj obrazek” i symetria, nonogram je pomija.

## What We're NOT Doing

- Kształtów dyktanda (Jedzenie, Kształty), ikon „Który nie pasuje”, pul Szlaczków i Sekwencji na Poziomie 1 — to dalsze punkty issue #555.
- Palmy, stokrotki, bramy zamku i pagody, chyba że służą jako zamiennik odpadniętego obiektu (brama zamku weszła jako zamiennik wiatraka).
- Zmian generatorów, poziomów, paska kategorii ani okien dat (kategorie bez okna).
- Nowych kategorii ani przenoszenia istniejących obiektów.

## Implementation Approach

Tak jak w S-54: najpierw makieta, potem kod. Rysunki powstają w `mockup-drawings.json` poza produktem, skrypt reguł liczy symetrię, nonogram (łatwy, średni, trudny) i obrys dyktanda na prawdziwych modułach z `src/lib`, a użytkowniczka akceptuje podglądy PNG w trzech rozmiarach. Dopiero zaakceptowane rysunki są emitowane do `przyroda.ts` i `budowle.ts`. Obiekt, który odpadnie, zastępuje zamiennik z listy w issue (Przyroda: stokrotka, palma; Domy: brama zamku, pagoda — pagoda tylko w dużych siatkach), co wymaga osobnego rysunku i akceptacji.

## Decyzje w trakcie

- Wiatrak odpadł po makiecie: w czerni (wydruk domyślnie czarny) nawet z łopatami w X wyglądał jak postać albo pająk. Użytkowniczka wybrała zamiennik z listy, bramę zamku (2026-12-05).
- Żołądź jest tylko w wariantach bez zwężenia i rozszerzenia pod czapką i bez białych kropek (decyzja użytkowniczki); pilnuje tego reguła „bez talii” w `check-mockup.mts`, a `holeColor` żołędzia to `null`.

## Faza 1: Makieta

### Overview

Zaakceptowane rysunki 6 obiektów × 3 rozmiary i skrypt, który liczy dla nich reguły katalogu.

### Changes Required:

#### 1. Rysunki obiektów

**File**: `context/changes/szablony-przyroda-domy/mockup-drawings.json`

**Intent**: Narysować lewe połówki słonecznika, szyszki, żołędzia, bramy zamku, kościoła i wieży zegarowej w rozmiarach 4×12, 6×15, 9×24, z częściami i wariantami części.

**Contract**: Format jak w `context/archive/2026-11-22-seasons-objects-characters/mockup-drawings.json` (`objects[]` z `sizes.half4/half6/half9`, `base`, `parts`, `holeColor`, `categories`). Kategorie: słonecznik, szyszka, żołądź → `przyroda`; brama zamku, kościół, wieża zegarowa → `budowle`. Sylwetka pionowa, dotyka osi, bez części stykających się rogiem.

#### 2. Skrypt reguł i podglądy

**File**: `context/changes/szablony-przyroda-domy/check-mockup.mts`, `render-preview.mts`

**Intent**: Skopiować i dopasować skrypty z S-54: sprawdzić symetrię, nonogram i obrys dyktanda dla każdego obiektu i rozmiaru, zmierzyć plon wariantów i narysować podglądy.

**Contract**: Uruchomienie `node --experimental-strip-types context/changes/szablony-przyroda-domy/check-mockup.mts` zapisuje `mockup-measure.txt`; `render-preview.mts` zapisuje `preview-4x12.png`, `preview-6x15.png`, `preview-9x24.png`. Kryterium przyjęcia obiektu: co najmniej jeden poprawny wariant w każdym rozmiarze, nonogram łatwy ze wszystkich, średni i trudny z co najmniej jednym wariantem z jednym rozwiązaniem, dyktando z co najmniej 2 różnymi obrysami.

### Success Criteria:

#### Automated Verification:

- Skrypt reguł przechodzi dla wszystkich przyjętych obiektów i rozmiarów: `node --experimental-strip-types context/changes/szablony-przyroda-domy/check-mockup.mts`
- Podglądy PNG powstają w trzech rozmiarach: `node --experimental-strip-types context/changes/szablony-przyroda-domy/render-preview.mts`

#### Manual Verification:

- Użytkowniczka akceptuje podglądy: każdy obiekt jest rozpoznawalny po czarnej sylwetce także w 4×12.
- Obiekty, które nie przeszły reguł, mają zamiennika z listy albo świadomą decyzję użytkowniczki.

**Implementation Note**: Po tej fazie zatrzymaj się na akceptację podglądów; Fazy 2–3 wchodzą dopiero po niej.

---

## Faza 2: Przyroda

### Overview

Zaakceptowane obiekty Przyrody w kodzie produktu.

### Changes Required:

#### 1. Dane obiektów

**File**: `src/lib/symmetry/objects/przyroda.ts`

**Intent**: Dopisać zaakceptowane obiekty Przyrody (3 albo zamienniki) jako `SymmetryObjectSizes` i dodać je do tablicy `PRZYRODA`.

**Contract**: Każdy obiekt ma trzy `SymmetryTemplate` o szerokościach 4, 6, 9 i kategorii `["przyroda"]`; rysunki wygenerowane z zaakceptowanej makiety (skrypt emitujący jak `emit-zima.mts`), komentarze wierszy jak w istniejących obiektach.

### Success Criteria:

#### Automated Verification:

- Testy katalogu i kart szablonów przechodzą: `npm test`
- Lint przechodzi: `npm run lint`
- Sprawdzenie typów przechodzi: `npx astro check`

#### Manual Verification:

- Na Symetrii, Nonogramie, Dyktandzie i „Skopiuj obrazek” po wyborze kategorii Przyroda pojawiają się nowe obiekty i wyglądają poprawnie.

---

## Faza 3: Domy i budowle

### Overview

Zaakceptowane obiekty Domów i budowli w kodzie produktu.

### Changes Required:

#### 1. Dane obiektów

**File**: `src/lib/symmetry/objects/budowle.ts`

**Intent**: Dopisać zaakceptowane obiekty Domów i budowli (3 albo zamienniki) i dodać je do tablicy `BUDOWLE`.

**Contract**: Jak w Fazie 2, z kategorią `["budowle"]`. Pagoda (jeśli wejdzie jako zamiennik) tylko w rozmiarach, w których ma rysunek; wtedy kategoria nadal ma co najmniej 4 obiekty w każdym rozmiarze.

### Success Criteria:

#### Automated Verification:

- Testy przechodzą: `npm test`
- Lint przechodzi: `npm run lint`
- Sprawdzenie typów przechodzi: `npx astro check`

#### Manual Verification:

- Po wyborze kategorii Domy i budowle na czterech kartach pojawiają się nowe obiekty i wyglądają poprawnie.

---

## Faza 4: Dokumenty i weryfikacja

### Overview

PRD i glosariusz zgodne z katalogiem oraz pełna weryfikacja.

### Changes Required:

#### 1. PRD

**File**: `context/foundation/prd.md`

**Intent**: Uaktualnić tabelę „Katalog szablonów obiektów” (nowe obiekty z ✓), liczbę obiektów katalogu (45 → 51) i dopisek w US-19, jeśli podaje liczby.

**Contract**: Zmiana tylko w miejscach, które podają listę albo liczbę obiektów; bez zmiany reguł.

### Success Criteria:

#### Automated Verification:

- Pełny pakiet: `npm run lint && npm run depcruise && npm test && npx astro check && npm run build`
- E2E na wybranych projektach Chromium: `npx playwright test --project=chromium`

#### Manual Verification:

- Wydruk próbny na stagingu: nowe obiekty w Symetrii, Nonogramie, Dyktandzie i „Skopiuj obrazek” mieszczą się na jednej stronie A4 i są czytelne, także w odcieniach szarości.

---

## Testing Strategy

### Unit Tests:

- Istniejący test katalogu (co najmniej 4 obiekty na kategorię i rozmiar, unikalne id, kategorie niepuste) obejmuje nowe obiekty bez zmian.
- Skrypt makiety liczy reguły na prawdziwych modułach generatorów, więc obiekt odpada przed kodem produktu.

### Integration Tests:

- `npm test` w całości (symetria, nonogram, dyktando, „Skopiuj obrazek” używają katalogu).
- E2E Playwright na kartach z kategorią.

### Manual Testing Steps:

1. Wygeneruj kilkanaście kart Symetrii, Nonogramu, Dyktanda i „Skopiuj obrazek” w kategorii Przyroda, potem Domy i budowle.
2. Sprawdź „Wszystkie” na trzech poziomach: nowe obiekty pojawiają się obok starych.
3. Wydrukuj po jednej karcie w Safari, Chrome iOS i Brave iOS.

## Performance Considerations

Dane są statyczne. Sprawdzanie nonogramu trudnego trwa do kilku sekund w teście całego katalogu (próg testu 15 s); sprawdzić po dodaniu obiektów, że czas testu nie przekracza progu.

## Migration Notes

Brak: obiekty nie są zapisywane w profilach, a kategorie bez zmian.

## References

- Issue: GitHub 555, punkt 1
- Poprzednie dodawanie obiektów: `context/archive/2026-11-22-seasons-objects-characters/plan.md`, `context/archive/2026-10-30-gh124-more-symetric-shapes/plan.md`
- Format szablonu: `src/lib/symmetry/template-format.ts`
- Rejestr: `src/lib/symmetry/templates.ts:30`
- Test katalogu: `src/lib/symmetry/templates.test.ts:47`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Makieta

#### Automated

- [x] 1.1 Skrypt reguł przechodzi dla wszystkich przyjętych obiektów i rozmiarów — b17c9036
- [x] 1.2 Podglądy PNG powstają w trzech rozmiarach — b17c9036

#### Manual

- [x] 1.3 Użytkowniczka akceptuje podglądy (rozpoznawalna sylwetka także w 4×12) — b17c9036
- [x] 1.4 Obiekty, które nie przeszły reguł, mają zamiennika albo świadomą decyzję użytkowniczki — b17c9036

### Phase 2: Przyroda

#### Automated

- [x] 2.1 Testy katalogu i kart szablonów przechodzą (`npm test`) — 8ee01635
- [x] 2.2 Lint przechodzi (`npm run lint`) — 8ee01635
- [x] 2.3 Sprawdzenie typów przechodzi (`npx astro check`) — 8ee01635

#### Manual

- [x] 2.4 Nowe obiekty Przyrody pojawiają się na czterech kartach i wyglądają poprawnie — 8ee01635

### Phase 3: Domy i budowle

#### Automated

- [x] 3.1 Testy przechodzą (`npm test`) — 0a043c27
- [x] 3.2 Lint przechodzi (`npm run lint`) — 0a043c27
- [x] 3.3 Sprawdzenie typów przechodzi (`npx astro check`) — 0a043c27

#### Manual

- [x] 3.4 Nowe obiekty Domów i budowli pojawiają się na czterech kartach i wyglądają poprawnie — 0a043c27

### Phase 4: Dokumenty i weryfikacja

#### Automated

- [x] 4.1 Pełny pakiet przechodzi (lint, depcruise, test, astro check, build) — d9f0bde1
- [x] 4.2 E2E na projektach Chromium przechodzi — d9f0bde1

#### Manual

- [x] 4.3 Wydruk próbny na stagingu: jedna strona A4, czytelne także w odcieniach szarości
