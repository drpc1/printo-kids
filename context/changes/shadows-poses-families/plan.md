# Nowe rodziny póz Poziomu 4 karty Cienie — plan wdrożenia (wersja 2, rastrowe obrazki)

> Wersja 2 z 2026-11-28: użytkowniczka odrzuciła wektorowe przerysowanie arkuszy (zbyt uproszczone). Obrazki z arkuszy zostają bez zmian jako grafiki rastrowe; cień powstaje z ich kształtu.

## Overview

Poziom 4 karty „Cienie” (6 par: jedna rzecz w różnych pozach) ma pięć rodzin wektorowych: kot, pies, królik, ptak, miś. Dodajemy cztery rodziny z arkuszy użytkowniczki: **koty** (druga rodzina obok `kot`), **bałwanki**, **rakiety**, **stracharze**. Każda poza to oryginalny rysunek z arkusza, wycięty z tła; jego cień to ten sam rysunek w czerni. Liczy się tylko sylwetka (cień).

## Current State Analysis

- Obrazek karty to `ShadowPicture` z listą kształtów wektorowych (`src/lib/shadows/picture-format.ts:69-75`); rodzina to `ShadowFamily` z listą obrazków (`:79-85`).
- Cień i porównanie cieni liczy `shadowMask` z kształtów bez `detail` na siatce 64×64 w pudełku 100×100 (`raster.ts:160-176`); `card.ts` buforuje maski (`maskOf`) i odrzuca kartę, gdy dwa cienie różnią się o mniej niż próg poziomu (Poziom 4: 0,025, `levels.ts:29`).
- Rysowanie karty: `PictureInField` w `src/components/ShadowsSheet.tsx:78-110` składa kształty SVG w dwóch przejściach i rysuje cień jako czarne kształty.
- Generator losuje jedną rodzinę póz i bierze 6 z jej obrazków (`generate.ts:28-36`); reguła `familiesFit` wymaga jednej rodziny rodzaju `pozy` (`card.ts`).
- Test katalogu wymaga dokładnie 5 rodzin po 8 póz, unikalnych id, różnicy ≥ progu w każdej parze rodziny i dla odbić (`pictures.test.ts:77-112`) i sprawdza, że każda poza ma kształt (`picture.shapes.some(...)`).
- Precedens rastrowych obrazków na karcie: „Kto ma więcej” używa PNG z `public/money/` (`src/lib/money/colors.ts`) i wczytuje je z góry, zanim karta się narysuje (`MoneyGenerator.tsx:57`).

## Desired End State

Poziom 4 losuje z dziewięciu rodzin; cztery nowe pokazują oryginalne rysunki użytkowniczki z czarnym cieniem tego samego kształtu. Cienie w rodzinie różnią się co najmniej o 0,025, żaden nie jest odbiciem innego, a wydruk to jedna strona A4. PRD opisuje nowe rodziny.

### Key Discoveries:

- Format rodziny to zwykła lista obrazków; nic nie wymaga, żeby poza była zbiorem kształtów (`picture-format.ts:79-85`). Maska cienia (64×64) może pochodzić z kanału alfa obrazka zamiast z kształtów.
- Obrazki na tle jednolitej bieli dają się wyciąć przez wypełnianie tła od krawędzi; białe wnętrza (bałwanki) są odcięte ciemnym konturem.
- Środkowy wiersz arkusza bałwanków ma stykające się bałwanki, więc cięcie wymaga ręcznie ustawionych prostokątów.
- Arkusz kotów ma 7 kotów (jeden ze zwisającymi uszami wziąłem najpierw za psa), a stary test wymaga 8 póz w rodzinie.

## What We're NOT Doing

- Przerysowywanie arkuszy na wektory.
- Nowe rysunki wykonane przeze mnie: nie generuję grafiki w stylu użytkowniczki; dodatkowe pozy kotów dostarcza ona.
- Poziomy 1–3 i pozostałe 14 arkuszy.
- Zmiana progu 0,025, zasad generatora, paska, miniatury.
- Zmiana obecnych pięciu rodzin wektorowych i migracja profili (profile pamiętają tylko poziom).

## Implementation Approach

Trzy fazy w jednym PR. Faza 1 to skrypt, który z arkuszy wycina pozy, usuwa tło, zapisuje obrazek i czarny cień oraz maskę 64×64, i daje arkusz kontrolny do akceptacji. Faza 2 uczy kartę obrazków rastrowych (format, maska, rysowanie, wczytywanie przed drukiem), dodaje rodziny do katalogu i aktualizuje testy i PRD. Faza 3 to wydruk i przegląd. Rodzina ma od 6 do 8 póz (poziom bierze 6): koty startują z 7 i dostaną więcej, gdy użytkowniczka dostarczy kolejne rysunki. Pozy odpadają z rodziny tylko wtedy, gdy ich cień jest za podobny do innego (liczy skrypt).

## Faza 1: Wycinanie póz i maski

### Overview

Skrypt wycina każdą pozę z arkusza, usuwa białe tło, zapisuje obrazek i czarny cień jako PNG i liczy maskę; arkusz kontrolny z tabelą różnic cieni idzie do akceptacji użytkowniczki.

### Changes Required:

#### 1. Skrypt wycinania

**File**: `scripts/shadows-cutout.mjs` (nowy; używa Chromium z Playwrighta do pracy na pikselach, bez nowej zależności)

**Intent**: Z czterech arkuszy (koty, bałwanki, rakiety, stracharze) wyciąć pozy według ręcznie podanych prostokątów, usunąć tło wypełnianiem od krawędzi, wpisać obrazek w kwadrat z przezroczystym tłem i zapisać obrazek, czarny cień oraz maskę.

**Contract**: Wejście: pliki arkuszy (ścieżki jako argumenty, nie w repo) i tabela prostokątów w skrypcie. Wyjście: `public/shadows/<rodzina>-<n>.png` i `<rodzina>-<n>-cien.png` (kwadrat, ok. 400 px), plus `src/lib/shadows/pictures/pozy-z-arkuszy.data.ts` z listą `{ id, label, mask }`, gdzie `mask` to 64×64 bitów jako 1024 znaki szesnastkowe liczone z kanału alfa w pudełku 100×100 (jak maski wektorowe). Wszystkie 7 kotów z arkusza wchodzi. Skrypt wypisuje najmniejszą różnicę cieni i różnicę z odbiciem w każdej rodzinie i pomija rysunki, które łamią próg 0,025.

#### 2. Arkusz kontrolny

**File**: `context/changes/shadows-poses-families/poses.png` (wynik skryptu, nie jest kodem produktu)

**Intent**: Pokazać użytkowniczce każdą pozę, jej cień i tabelę różnic do akceptacji.

**Contract**: Po jednym wierszu na rodzinę, obrazek nad cieniem.

### Success Criteria:

#### Automated Verification:

- Skrypt wycina cztery rodziny bez błędu: `node scripts/shadows-cutout.mjs <arkusze>`
- Najmniejsza różnica cieni w każdej rodzinie ≥ 0,025, a odbicie żadnej pozy nie jest bliższe niż 0,025 innej (wynik skryptu)
- Każda rodzina ma co najmniej 6 póz (wynik skryptu)

#### Manual Verification:

- Użytkowniczka akceptuje arkusz kontrolny: obrazki wycięte czysto, bez resztek tła i sąsiednich bałwanków
- Użytkowniczka ocenia, czy 7 póz w rodzinie kotów wystarczy, czy dostarczy więcej rysunków

**Implementation Note**: Po akceptacji arkusza kontrolnego zatrzymać się i poczekać na potwierdzenie przed Fazą 2.

---

## Faza 2: Obrazki rastrowe na karcie

### Overview

Karta potrafi pokazać pozę jako obrazek z cieniem z maski; cztery rodziny są w katalogu; testy i PRD zaktualizowane.

### Changes Required:

#### 1. Format obrazka

**File**: `src/lib/shadows/picture-format.ts`

**Intent**: Pozwolić, żeby `ShadowPicture` był obrazkiem rastrowym, nie tylko listą kształtów.

**Contract**: `ShadowPicture` dostaje opcjonalne pole `raster?: { image: string; shadow: string; mask: string }` (ścieżki do plików z `public/` i maska szesnastkowa); dla takiego obrazka `shapes` jest puste. Pozostałe pola bez zmian.

#### 2. Maska cienia

**File**: `src/lib/shadows/raster.ts`

**Intent**: Dla obrazka rastrowego `shadowMask` zwraca zdekodowaną maskę zamiast liczyć ją z kształtów.

**Contract**: `shadowMask(picture)` zwraca dla `picture.raster` tablicę 64×64 `boolean`; dla kształtów działa jak dotąd.

#### 3. Nowe rodziny

**File**: `src/lib/shadows/pictures/pozy-z-arkuszy.ts` (nowy)

**Intent**: Zbudować cztery rodziny `kind: "pozy"` z danych wygenerowanych w Fazie 1.

**Contract**: Eksportuje `SHEET_POSE_FAMILIES: readonly ShadowFamily[]` (id `koty`, `balwanki`, `rakiety`, `stracharze`; id póz unikalne w całym katalogu). `families.ts` ustawia `SHADOW_POSE_FAMILIES = [...POSE_FAMILIES, ...SHEET_POSE_FAMILIES]`.

#### 4. Rysowanie

**File**: `src/components/ShadowsSheet.tsx`

**Intent**: Obrazek rastrowy rysować jako `<image>` w polu obrazka, a cień jako obrazek czarnej wersji; poza tym bez zmian.

**Contract**: `PictureInField` dla `picture.raster` wypisuje `<image href=image|shadow>` w kwadracie pola 100×100 skalowanym do `field.size`. Obrazki muszą być wczytane przed rysowaniem i drukiem, tak jak obrazki „Kto ma więcej” (`MoneyGenerator.tsx:57`): strona karty wczytuje z góry obrazki rodziny użytej na karcie.

#### 5. Testy

**File**: `src/lib/shadows/pictures.test.ts`

**Intent**: Test póz oczekuje 9 rodzin; rodzina ma od 6 do 8 póz (obecne rodziny nadal 8); pozy rastrowe mają obrazek, cień i maskę o właściwej długości zamiast kształtu; pozostałe asercje (unikalne id, próg, odbicia) obejmują nowe rodziny.

**Contract**: `SHADOW_POSE_FAMILIES.length === 9`; każda poza ma `shapes` niepuste albo `raster` ustawiony; maska ma 4096 pól.

#### 6. PRD

**File**: `context/foundation/prd.md`

**Intent**: Zaktualizować US-41/US-42 i Business Logic „Karta „Cienie”” (obrazki Poziomu 4 z arkuszy to rastrowe rysunki użytkowniczki z cieniem z ich kształtu; rodziny kot, pies, królik, ptak, miś plus koty, bałwanki, rakiety, stracharze) oraz Open Questions 22.

**Contract**: Brak zmian w progu 0,025 ani w liczbie par.

### Success Criteria:

#### Automated Verification:

- Testy przechodzą: `npm test`
- Lint przechodzi: `npm run lint`
- Typy: `npx astro check`
- Zależności: `npm run depcruise`

#### Manual Verification:

- Na `/shadows` Poziom 4 po kilkunastu „Generuj” pokazuje karty z nowych rodzin: obrazki wyglądają jak na arkuszach, cienie mają ten sam kształt
- Obrazki są widoczne od razu, bez migania przy zmianie karty

**Implementation Note**: Po przejściu automatycznych kryteriów poczekać na potwierdzenie przed Fazą 3.

---

## Faza 3: Wydruk i przegląd

### Overview

Sprawdzenie na papierze i przegląd implementacji.

### Changes Required:

#### 1. Przegląd

**File**: n/d

**Intent**: Wydruk po jednej karcie Poziomu 4 z każdej nowej rodziny i `/10x-impl-review` przed PR.

**Contract**: Wynik przeglądu w `context/changes/shadows-poses-families/reviews/`.

### Success Criteria:

#### Automated Verification:

- E2E „Cienie” przechodzą: `npx playwright test --grep -i cienie`

#### Manual Verification:

- Każda karta Poziomu 4 z nowych rodzin drukuje się jako jedna strona A4 z obrazkami i czarnymi cieniami, które da się rozróżnić, także w Safari
- Przegląd implementacji zakończony bez uwag blokujących

---

## Testing Strategy

### Unit Tests:

- Test katalogu póz po 9 rodzinach: 6–8 póz, unikalne id, różnica ≥ 0,025, brak odbić, maska 64×64 dla póz rastrowych.
- Test generatora i reguł karty Poziomu 4 działa na całej liście bez zmian.

### Integration Tests:

- E2E karty „Cienie” na Poziomie 4.

### Manual Testing Steps:

1. Wygeneruj Poziom 4 dwadzieścia razy i obejrzyj karty z nowych rodzin.
2. Wydrukuj po jednej z każdej rodziny i sprawdź A4 oraz czytelność cieni.

## Performance Considerations

Maski są liczone w Fazie 1 i leżą w kodzie jako dane (ok. 1 kB na pozę), więc karta nic nie liczy z obrazków. Pliki PNG (ok. 30–60 kB każdy, dwa na pozę) są w `public/`, nie w pakiecie JS, i wczytywane tylko dla rodziny użytej na karcie.

## Migration Notes

Brak: profile i ostatnie parametry pamiętają poziom, nie obrazki.

## References

- Related research: `context/changes/shadows-poses-families/research.md`
- Poprzednia zmiana: `context/archive/2026-11-22-shadows-poses-level/plan-brief.md`
- Precedens obrazków rastrowych: `src/lib/money/colors.ts`, `src/components/MoneyGenerator.tsx:57`
- Test katalogu: `src/lib/shadows/pictures.test.ts:77-112`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Wycinanie póz i maski

#### Automated

- [x] 1.1 Skrypt wycina cztery rodziny bez błędu — 36542909
- [x] 1.2 Najmniejsza różnica cieni w każdej rodzinie ≥ 0,025, bez bliskich odbić — 36542909
- [x] 1.3 Każda rodzina ma co najmniej 6 póz — 36542909

#### Manual

- [x] 1.4 Użytkowniczka akceptuje arkusz kontrolny z wyciętymi pozami — 36542909
- [x] 1.5 Użytkowniczka ocenia liczbę póz w rodzinie kotów — 36542909

### Phase 2: Obrazki rastrowe na karcie

#### Automated

- [x] 2.1 npm test przechodzi — 36542909
- [x] 2.2 npm run lint przechodzi — 36542909
- [x] 2.3 npx astro check przechodzi — 36542909
- [x] 2.4 npm run depcruise przechodzi — 36542909

#### Manual

- [x] 2.5 Poziom 4 na /shadows pokazuje obrazki z arkuszy z cieniami o tym samym kształcie — 4d88ca40
- [x] 2.6 Obrazki są widoczne od razu przy zmianie karty — 4d88ca40

### Phase 3: Wydruk i przegląd

#### Automated

- [x] 3.1 E2E karty Cienie przechodzą — 4d88ca40

#### Manual

- [ ] 3.2 Karty Poziomu 4 z nowych rodzin drukują się jako jedna strona A4 z rozróżnialnymi cieniami
- [x] 3.3 Przegląd implementacji zakończony bez uwag blokujących — 4d88ca40
