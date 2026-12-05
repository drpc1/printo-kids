# Przełącznik „Interaktywne karty” zamiast chipa — plan wdrożenia

## Overview

Chip „Interaktywne” (S-66, PR #550) stoi pod pytaniem „Co dziś ćwiczymy?”, a „interaktywne” nie jest umiejętnością; jako jeden wybór wykluczał też chipy umiejętności. Zastępuje go osobny przełącznik „Interaktywne karty” pod rzędem chipów, który łączy się z wybraną umiejętnością. Tag „Interaktywna” na miniaturze zmienia wygląd i miejsce, żeby nie wyglądał jak tag umiejętności. PRD (US-05, FR-059, Business Logic „Umiejętności kart”) i glosariusz są już poprawione (commit `f9a6cac0`).

## Current State Analysis

- `src/lib/cards.ts:210-214`: `ON_SCREEN_TAG`, `ON_SCREEN_CHIP`, `ON_SCREEN_FILTER_ID`; `cardsOnScreen()`; `CardKind.onScreen` (cards.ts:28) ustawione na pięciu kartach (sudoku, „Kto ma więcej”, „Który nie pasuje”, „Od najmniejszego”, Sekwencje).
- `src/components/CardCatalog.astro`: chip „Interaktywne” jest ostatnim elementem listy chipów (jedna wartość `data-skill`), filtr `applySkill` traktuje go jak skill; tag „Interaktywna” stoi w lewym górnym rogu pod tagami umiejętności, wyglądem identyczny z nimi.
- `tests/e2e/catalog.spec.ts:521-568` testuje chip jako jeden wybór; `src/lib/cards.test.ts:128-148` pilnuje zbioru i etykiet; `src/pages/how-it-works.astro:15` i `tests/e2e/how-it-works.spec.ts:211-226` wspominają chip.

## Desired End State

Pod chipami „Wszystkie” + pięć umiejętności stoi przełącznik „Interaktywne karty” (domyślnie wyłączony). Włączony zostawia karty z `data-on-screen` i działa razem z wybranym chipem („Logika” + przełącznik = sudoku, „Który nie pasuje”, Sekwencje). Tag „Interaktywna” jest w prawym górnym rogu miniatury, w kolorze akcentu, z ikoną ekranu. Wybór nie jest zapamiętywany: każde wejście i powrót Wstecz zaczyna od „wyłączony” i „Wszystkie”. „Jak to działa” mówi o przełączniku zamiast o chipie.

### Key Discoveries:

- Przełącznik nie potrzebuje wyspy React: natywny `button role="switch" aria-checked` w Astro, ze stanem w DOM, jak chipy (`applySkill` jest czystym DOM).
- Filtr to dwa niezależne warunki: umiejętność (`data-skills`) oraz przełącznik (`data-on-screen`); dziś są sklejone w jednym `skill`.
- `ui/switch.tsx` (radix) istnieje, ale wymagałby hydracji w stronie, która dziś jest czysto statyczna; nie używamy go.

## What We're NOT Doing

- Zapamiętywania przełącznika (profil, storage, adres).
- Zmian `CARD_SKILLS`, `onScreen` kart ani widoków gry (S-65 „Cienie” doda flagę w swoim slice'ie).
- Zmiany roadmapy: to poprawka do S-66, nie osobny slice.

## Implementation Approach

Najpierw katalog (stałe, przełącznik, tag, testy), potem wiersz pomocy. Dwie małe fazy, każda z własnym commitem.

## Faza 1: Przełącznik i nowy tag w katalogu

### Overview

Zamienić chip na przełącznik, rozdzielić filtry, przestylować tag.

### Changes Required:

#### 1. Stałe

**File**: `src/lib/cards.ts`, `src/lib/cards.test.ts`

**Intent**: Zamienić `ON_SCREEN_CHIP` i `ON_SCREEN_FILTER_ID` na jedną etykietę przełącznika; poprawić komentarze (tag i przełącznik, nie chip).

**Contract**: `export const ON_SCREEN_SWITCH = "Interaktywne karty"`; `ON_SCREEN_TAG` bez zmian; test „the on-screen mark is not a skill” sprawdza obie etykiety i że żadna nie jest id umiejętności.

#### 2. Katalog

**File**: `src/components/CardCatalog.astro`

**Intent**: Usunąć chip z listy; dodać pod grupą chipów przełącznik, który łączy się z umiejętnością; przenieść tag do prawego górnego rogu w kolorze akcentu z ikoną ekranu.

**Contract**: przełącznik to `button type="button" role="switch" aria-checked`, z widocznym napisem „Interaktywne karty”, `data-on-screen-switch`, w tej samej ukrytej do czasu skryptu grupie (bez JS katalog pokazuje wszystkie karty i nie ma martwych przycisków); klasy tylko z tokenów (`bg-primary`, `text-primary-foreground`, `border-border`) przez `cn()`/`class:list`, bez hexów; min. wysokość 44 px (`min-h-11`) jak chipy. Stan filtra to dwie zmienne: `skill` (domyślnie `wszystkie`) i `onScreen` (domyślnie `false`); karta jest widoczna, gdy pasuje do umiejętności **i** (przełącznik wyłączony **lub** `data-on-screen`). `pageshow` resetuje obie. Tag: `data-on-screen-tag`, `aria-hidden`, `absolute top-1.5 right-1.5`, `bg-primary text-primary-foreground`, inline SVG ikony ekranu (bez nowej zależności), zostaje poza kontenerem tagów umiejętności; znaczek poziomu (`bottom-right`) go nie zasłania.

#### 3. e2e katalogu

**File**: `tests/e2e/catalog.spec.ts`

**Intent**: Przepisać test chipa na test przełącznika: zbiór kart z tagiem, przełącznik po chipach, łączenie z umiejętnością, reset po powrocie.

**Contract**: `ON_SCREEN_CARDS` = pięć kart; przełącznik `role=switch` o nazwie „Interaktywne karty”, domyślnie `aria-checked=false`; włączony pokazuje dokładnie te karty; „Logika” + przełącznik pokazuje Sudoku, „Który nie pasuje”, Sekwencje, a nie Labiryntu ani Nonogramu; wyłączenie wraca do kart umiejętności; w grupie chipów nie ma już przycisku „Interaktywne”; po `/how-it-works` i `goBack` przełącznik jest wyłączony, a „Wszystkie” wciśnięte; tag ma tekst „Interaktywna” i nie leży w kontenerze tagów umiejętności.

### Success Criteria:

#### Automated Verification:

- Testy jednostkowe: `npm test`
- Lint: `npm run lint`
- Typy: `npx astro check`
- Zależności: `npm run depcruise`
- e2e katalogu (chromium, wolny `E2E_PORT`): `npx playwright test tests/e2e/catalog.spec.ts --project=chromium`

#### Manual Verification:

- Przełącznik wygląda jak kontrolka, nie jak chip, i nie zasłania nagłówka ani rogu profilu na telefonie (360 px)
- Tag w prawym górnym rogu jest czytelny, w kolorze akcentu, i nie zasłania znaczka poziomu ani tagów umiejętności

**Implementation Note**: Po fazie i zielonych testach automatycznych pauza na ręczną ocenę wyglądu.

---

## Faza 2: „Jak to działa”

### Overview

Wiersz „Karty na ekranie” mówi o przełączniku.

### Changes Required:

#### 1. Strona pomocy

**File**: `src/pages/how-it-works.astro`

**Intent**: Zamienić zdanie o chipie na zdanie o przełączniku „Interaktywne karty” nad katalogiem, który zostawia tylko takie karty i działa razem z wybraną umiejętnością.

**Contract**: import `ON_SCREEN_SWITCH` zamiast `ON_SCREEN_CHIP`; lista kart nadal z `cardsOnScreen()`.

#### 2. e2e

**File**: `tests/e2e/how-it-works.spec.ts`

**Intent**: Dopasować test wiersza do nowego zdania.

**Contract**: wiersz zawiera „Interaktywna” i „Interaktywne karty”, nie zawiera „chip”, a lista kart to „Kto ma więcej, Który nie pasuje, Od najmniejszego, Sekwencje, Sudoku”.

### Success Criteria:

#### Automated Verification:

- Testy: `npm test`
- Lint i typy: `npm run lint`, `npx astro check`
- Budowa: `npm run build`
- e2e „Jak to działa” (chromium): `npx playwright test tests/e2e/how-it-works.spec.ts --project=chromium`

#### Manual Verification:

- Wiersz czyta się naturalnie po polsku i zgadza się z PRD (US-05)

---

## Testing Strategy

### Unit Tests:

- Etykiety tagu i przełącznika, brak mieszania z `CARD_SKILLS` (`cards.test.ts`).

### Integration Tests:

- e2e katalogu: filtr łączony, reset, tag; e2e „Jak to działa”. Istniejące testy układu chipów na telefonie zostają zielone (`phone-360`, `pixel-7`, `tablet-768` przez CI).

### Manual Testing Steps:

1. Otworzyć `/`, włączyć „Interaktywne karty”, wybrać „Logika”: widać trzy karty z ekranem.
2. Przejść na kartę i wrócić Wstecz: przełącznik wyłączony, „Wszystkie” wciśnięte.
3. Telefon 360 px: przełącznik i chipy nie zasłaniają nagłówka ani profilu.

## Migration Notes

Brak danych użytkownika (nic nie jest zapamiętywane). Kolejne karty (S-65 „Cienie”): `onScreen: true` i dopisanie do `ON_SCREEN_CARDS` w e2e jak dotąd.

## References

- Change: `context/changes/on-screen-filter-switch/change.md`
- Poprzednia zmiana: `context/changes/interactive-tag/plan.md` (PR #550)
- PRD: US-05, FR-059, Business Logic „Umiejętności kart” (commit `f9a6cac0`)

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Przełącznik i nowy tag w katalogu

#### Automated

- [x] 1.1 Testy jednostkowe: `npm test` — 824061bc
- [x] 1.2 Lint: `npm run lint` — c6f8c7b8
- [x] 1.3 Typy: `npx astro check` — 824061bc
- [x] 1.4 Zależności: `npm run depcruise` — 824061bc
- [x] 1.5 e2e katalogu (chromium, wolny `E2E_PORT`) — 824061bc

#### Manual

- [x] 1.6 Przełącznik wygląda jak kontrolka i nie zasłania nagłówka ani rogu profilu na telefonie — c6f8c7b8
- [x] 1.7 Tag w prawym górnym rogu jest czytelny i nie zasłania znaczka poziomu ani tagów umiejętności — c6f8c7b8

### Phase 2: „Jak to działa”

#### Automated

- [x] 2.1 Testy: `npm test` — 824061bc
- [x] 2.2 Lint i typy: `npm run lint`, `npx astro check` — c6f8c7b8
- [x] 2.3 Budowa: `npm run build` — 824061bc
- [x] 2.4 e2e „Jak to działa” (chromium) — 824061bc

#### Manual

- [x] 2.5 Wiersz czyta się naturalnie po polsku i zgadza się z PRD (US-05) — c6f8c7b8
