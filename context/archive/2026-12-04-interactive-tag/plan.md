# Tag „Interaktywna” i chip „Interaktywne” (S-66) — plan wdrożenia

## Overview

Rodzic widzi w katalogu, które karty dziecko rozwiąże na ekranie: tag „Interaktywna” w rogu miniatury i chip „Interaktywne” za chipami umiejętności. Strona „Jak to działa” dostaje wiersz „Karty na ekranie” (FR-059, PRD US-05, Business Logic „Umiejętności kart” i „Karty na ekranie”). Mechanizm ma być gotowy, by S-62…S-65 przestawiły jedną flagę swojej karty i dodały jedno zdanie do jej opisu.

## Current State Analysis

- `CardKind` (`src/lib/cards.ts:16`) ma `skills` i `description`; cechy „na ekranie” nie ma nigdzie w `src` ani `tests`.
- `CardCatalog.astro`: chipy z `[{wszystkie}, ...CARD_SKILLS]`, `li[data-skills]`, filtr `applySkill` bez zapamiętywania, reset na `pageshow`; tagi umiejętności to `span` w kontenerze `absolute top-1.5 left-1.5`.
- `how-it-works.astro`: `settingsRows` (3 wiersze, alfabetycznie po polsku); e2e `how-it-works.spec.ts:114` liczy 3 wiersze w „Ustawienia i zasady”.
- Wersję na ekranie mają dziś sudoku (`cards.ts:144`) i „Kto ma więcej” (`cards.ts:72`, S-61 scalone w #540); oba opisy mają już zdanie o ekranie.
- Glosariusz: wiersz „Umiejętność” w kolumnie „Nie nazywaj” ma „tag”, a PRD v8 wprowadza „tag Interaktywna”.

## Desired End State

Katalog pokazuje tag „Interaktywna” na miniaturach kart z `onScreen: true`; chip „Interaktywne” zostawia tylko takie karty; karta z tagiem jest też pod chipami swoich umiejętności. „Jak to działa” ma wiersz „Karty na ekranie”, a lista kart w nim wynika z danych. Test jednostkowy i e2e pilnują zbioru kart z tagiem.

### Key Discoveries:

- Tag nie jest umiejętnością: osobna cecha `CardKind.onScreen`, nie wpis w `CARD_SKILLS`, więc testy „1–2 umiejętności” i „≥2 karty na umiejętność” zostają bez zmian (`cards.test.ts:73,88`).
- Filtr to czysty DOM (`applySkill`); chip „Interaktywne” wymaga tylko drugiego warunku, bez nowego stanu.
- Wiersz „Karty na ekranie” sortuje się alfabetycznie przed „Poziomy”.

## What We're NOT Doing

- Widoków gry S-62…S-65 i Strykera (S-59); nie przestawiamy `onScreen` kartom bez wdrożonej gry.
- Zapamiętywania wyboru chipa (profil, storage, adres).
- Zmiany `CARD_SKILLS`, ikon, wyglądu strony głównej poza tagiem i chipem.

## Implementation Approach

Dane najpierw (`onScreen` + helper), potem katalog, potem strona pomocy. Lista kart w wierszu „Karty na ekranie” jest liczona z `CARD_KINDS`, więc S-62…S-65 nie edytują tam niczego poza zdaniem w `description` swojej karty.

## Faza 1: Cecha `onScreen`, tag i chip w katalogu

### Overview

Dodać cechę karty, pokazać tag i chip, opisać pojęcie w glosariuszu.

### Changes Required:

#### 1. Dane karty

**File**: `src/lib/cards.ts`, `src/lib/cards.test.ts`

**Intent**: Dodać opcjonalne `onScreen` do `CardKind`, ustawić je dla kart z wdrożoną grą (stan na 2026-12-04: sudoku, „Kto ma więcej”, „Który nie pasuje”, Sekwencje; „Od najmniejszego” i „Cienie” mają dopiero fazy 1 i nie dostają tagu; ich slice dodaje flagę), dodać helper listy takich kart i stałe etykiet tagu i chipa.

**Contract**: `CardKind.onScreen?: true`; stałe etykiet `Interaktywna` (tag) i `Interaktywne` (chip); `cardsOnScreen()` w kolejności katalogu. Test: zbiór kart `onScreen` to dokładnie karty z `onPlay` w generatorze: sudoku, „Kto ma więcej”, „Który nie pasuje” i Sekwencje; opis takiej karty zawiera „Rozwiąż na ekranie”; `onScreen` nie jest w `CARD_SKILLS`.

#### 2. Katalog

**File**: `src/components/CardCatalog.astro`

**Intent**: Tag w tym samym kontenerze co tagi umiejętności (ostatni, ten sam wygląd); chip „Interaktywne” po chipach umiejętności; filtr zostawia karty z `data-on-screen`.

**Contract**: `li` dostaje `data-on-screen`, gdy `onScreen`; chip ma `data-skill="interaktywne"`; `applySkill("interaktywne")` pokazuje tylko `li[data-on-screen]`; „Wszystkie” i chipy umiejętności działają jak dotąd; reset na `pageshow` bez zmian; istniejący aria-label linku ze znaczkiem poziomu (`showBadges`) nie może zgubić informacji o tagu.

#### 3. Glosariusz

**File**: `context/domain/glossary.md`

**Intent**: Dodać termin „Tag Interaktywna” (`CardKind.onScreen`, nie umiejętność) i usunąć sprzeczność z „Nie nazywaj: tag” przy umiejętności.

### Success Criteria:

#### Automated Verification:

- Testy jednostkowe: `npm test`
- Lint: `npm run lint`
- Typy: `npx astro check`
- Zależności: `npm run depcruise`
- e2e katalogu (chromium, wolny `E2E_PORT`): tag na miniaturach tych czterech kart, brak na innych; chip „Interaktywne” zostawia dokładnie te karty; karta z tagiem jest też pod „Logika”; wybór nie jest zapamiętany po powrocie

#### Manual Verification:

- Tag w lewym górnym rogu wygląda jak tagi umiejętności i nie zasłania znaczka poziomu
- Chipy zawijają się na telefonie bez zasłaniania nagłówka i rogu profilu

---

## Faza 2: Wiersz „Karty na ekranie” w „Jak to działa”

### Overview

Wyjaśnić rodzicowi grę na ekranie.

### Changes Required:

#### 1. Strona pomocy

**File**: `src/pages/how-it-works.astro`

**Intent**: Dodać do `settingsRows` wiersz „Karty na ekranie” (zwinięty jak pozostałe): kto otwiera „Rozwiąż na ekranie” (rodzic, potem podaje urządzenie), co robi dziecko (stuka, sprawdza ✓, chwali je postać), które karty to mają (lista z `cardsOnScreen()`, tag „Interaktywna”, chip „Interaktywne”), że gra niczego nie zapisuje.

**Contract**: wiersz stoi alfabetycznie, przed „Poziomy”; lista kart liczona z danych, nie wpisana na sztywno.

#### 2. Testy

**File**: `tests/e2e/how-it-works.spec.ts`

**Intent**: Liczba wierszy „Ustawienia i zasady” 3 → 4 przy dalej sprawdzanej kolejności alfabetycznej; nowy test: wiersz wymienia dokładnie karty z tagiem i mówi, że gra niczego nie zapisuje.

### Success Criteria:

#### Automated Verification:

- Testy: `npm test`
- Lint i typy: `npm run lint`, `npx astro check`
- Budowa: `npm run build`
- e2e „Jak to działa” (chromium)

#### Manual Verification:

- Wiersz czyta się naturalnie po polsku i zgadza się z PRD (US-05)

## Testing Strategy

Jednostkowo: zbiór `onScreen`, spójność z opisami. e2e: katalog (tag, chip, reset) i „Jak to działa”. Telefon: istniejący test układu chipów zostaje zielony.

## Migration Notes

Brak danych użytkownika (nic nie jest zapamiętywane). Kolejne karty (S-62…S-65): `onScreen: true` i zdanie w `description` w PR swojego slice'u.

## References

- Related research: `context/changes/interactive-tag/research.md`
- Wzór procesu: `context/archive/2026-12-02-compare-on-screen/`
- PRD v8: US-05, FR-059; Business Logic „Umiejętności kart”

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Cecha `onScreen`, tag i chip w katalogu

#### Automated

- [x] 1.1 Testy jednostkowe: `npm test` — 1095328c
- [x] 1.2 Lint: `npm run lint` — 1095328c
- [x] 1.3 Typy: `npx astro check` — 1095328c
- [x] 1.4 Zależności: `npm run depcruise` — 1095328c
- [x] 1.5 e2e katalogu: tag, chip, karta pod chipem umiejętności, brak zapamiętania — 1095328c

#### Manual

- [x] 1.6 Tag w rogu wygląda jak tagi umiejętności i nie zasłania znaczka poziomu — 1095328c
- [x] 1.7 Chipy zawijają się na telefonie bez zasłaniania nagłówka i rogu profilu — 1095328c

### Phase 2: Wiersz „Karty na ekranie” w „Jak to działa”

#### Automated

- [x] 2.1 Testy: `npm test` — bceca230
- [x] 2.2 Lint i typy: `npm run lint`, `npx astro check` — bceca230
- [x] 2.3 Budowa: `npm run build` — bceca230
- [x] 2.4 e2e „Jak to działa” (chromium) — bceca230

#### Manual

- [x] 2.5 Wiersz czyta się naturalnie po polsku i zgadza się z PRD (US-05) — bceca230
