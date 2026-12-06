# Który nie pasuje: kolorowe ikony kategorii - Implementation Plan

## Overview

Przy włączonych kolorach wiersz kategorii złożony z ikon rysuje się w kolorze, jak rysunki z „Cieni”. Bez kolorów ikony zostają czarne. GitHub 557.

## Current State Analysis

Wiersz kategorii losuje 50/50 ikony albo rysunki „Cieni” (`src/lib/odd-one-out/generate.ts:95`). Rysunki mają kolor przy `colors` (`OddOneOutPicture.tsx:41`), a ikony nie: `IconPicture` mapuje tylko `ink` / `paper` na `--foreground` / `--card` (`OddOneOutPicture.tsx:9,78-154`). Dane 25 ikon mają wyłącznie ton `ink` (sylwetka) albo `paper` (detal wycięty, biały) (`icons.ts:19,26-33`).

### Key Discoveries:

- Kolor ikony nie musi wchodzić do reguł: `OddItem.crayon` zostaje `null` dla ikony (`rules.ts:30,165`), a `loners(..., "color")` czyta tylko `crayon`. Rysunki z „Cieni” są kolorowe tą samą drogą, więc ikony też nie wymagają zmian w `rules.ts` poza komentarzem.
- `tone` czytają też „Od najmniejszego” (`SizeOrderRowPicture.tsx:13` – jedna kredka rzędu, `size-order/layout.ts:110` – granice) i skrypt miniatur (`scripts/build-thumbnails.mjs:632`). Zmiana `IconTone` zepsułaby je, więc kolor idzie osobnym polem figury.
- Kredki karty to `--symmetry-*` (`global.css:62-70`); karta używa siedmiu (`ODD_CRAYONS`, `rules.ts:9-11`), a w CSS jest też `--symmetry-gray`.

## Desired End State

Karta „Który nie pasuje” z włączonymi kolorami nie zawiera czarno-białych obiektów: kształty, rysunki i ikony są kolorowe (białe detale ikon, np. oko, okno, zostają białe). Bez kolorów druk jest czarny jak dziś. „Od najmniejszego” i miniatury katalogu wyglądają bez zmian.

## What We're NOT Doing

- Nie dodajemy kolorów ikon do reguł rzędu ani do sprawdzania jednoznaczności (decyzja: bez sprawdzania; kolory są stałe, jak rysunki z „Cieni”).
- Nie zmieniamy „Od najmniejszego” (jedna kredka rzędu) ani miniatur katalogu.
- Nie zmieniamy generatora ani losowania źródła (ikony / rysunki).
- Nie ruszamy `IconTone`.

## Implementation Approach

Każda figura ikony może mieć opcjonalną kredkę (z siedmiu kredek karty plus szara). Renderer przy `colors` bierze ją zamiast `--foreground` dla figur `ink`, a figury `paper` zostają białe; bez `colors` i dla figury bez kredki rysuje jak dziś. Barwy 25 ikon są naturalne (liść zielony, jabłko czerwone) i zatwierdza je użytkowniczka na prawdziwej karcie w fazie 2.

## Phase 1: Kolor w danych ikon i renderer

### Overview

Dane 25 ikon dostają kolory figur, a `OddOneOutPicture` rysuje je przy `colors`.

### Changes Required:

#### 1. Dane ikon

**File**: `src/lib/odd-one-out/icons.ts`

**Intent**: Każda ikona dostaje kolory swoich figur `ink` w naturalnych barwach rzeczy (np. łodyga i liście zielone, korpus jabłka czerwony); detale `paper` zostają białe. Barwy są startowe i przechodzą akceptację w fazie 2.

**Contract**: Opcjonalne pole figury (np. `crayon?: IconCrayon`, gdzie `IconCrayon` to kredki karty plus szara) bez zmiany `IconTone`; helpery figur (`circle`, `rect`, `polygon`…) przyjmują je bez łamania istniejących wywołań, np. przez opcjonalny argument albo wrapper `tinted(crayon, figure)`.

#### 2. Renderer

**File**: `src/components/OddOneOutPicture.tsx`

**Intent**: `IconPicture` dostaje `colors` z `OddOneOutPicture`. Z kolorami figura `ink` z kredką rysuje się w `var(--symmetry-<kredka>)`, `paper` w `--card`; bez kolorów wszystko jak dziś (`--foreground` / `--card`).

**Contract**: `IconPicture({ iconId, cx, cy, size, colors })`; `Figure` czyta kredkę tylko gdy `colors` jest true. Strona do druku i widok gry używają tego samego komponentu, więc obie zmieniają się razem.

#### 3. Test danych

**File**: `src/lib/odd-one-out/icons.test.ts`

**Intent**: Pilnuje, że każda ikona ma kolor na co najmniej jednej figurze `ink` i że kolory są z dozwolonej listy.

**Contract**: Nowy test obok „every icon has a silhouette…”; istniejące testy bez zmian.

### Success Criteria:

#### Automated Verification:

- Testy przechodzą: `npm test`
- Lint przechodzi: `npm run lint`
- Typy przechodzą: `npx astro check`

#### Manual Verification:

- „Od najmniejszego” z ikonami wygląda jak przed zmianą (jedna kredka rzędu, bez kolorów czarno).

---

## Phase 2: Akceptacja barw na prawdziwej karcie

### Overview

Użytkowniczka ogląda ikony w kolorze na karcie i zatwierdza barwy; poprawki wchodzą w tej fazie.

### Changes Required:

#### 1. Barwy ikon

**File**: `src/lib/odd-one-out/icons.ts`

**Intent**: Sprawdzić barwy na karcie poziomu trudnego z wierszem kategorii z ikon, w kolorze i w czerni, i poprawić te, które użytkowniczka odrzuci. Zrzuty pochodzą z uruchomionej aplikacji, bez osobnej strony.

**Contract**: Bez zmian w kontraktach; poprawki to tylko wartości kredek w danych ikon.

### Success Criteria:

#### Automated Verification:

- Testy przechodzą po poprawkach barw: `npm test`

#### Manual Verification:

- Wszystkie 25 ikon jest czytelne w kolorze i rozpoznawalne, a użytkowniczka zatwierdziła barwy.
- Wydruk z kolorami ma w rzędzie z ikon wyłącznie kolorowe obiekty (białe detale zostają).
- Bez kolorów rząd ikon jest czarny jak dziś.

---

## Phase 3: Testy kart i PRD

### Overview

Test na poziomie karty i dokumentacja w zgodzie z nowym zachowaniem.

### Changes Required:

#### 1. Test e2e

**File**: `tests/e2e/odd-one-out.spec.ts`

**Intent**: Dopisać scenariusz: z włączonymi kolorami na karcie żadna ikona nie jest narysowana samą czernią; bez kolorów jest. Generator losuje źródło wiersza, więc scenariusz generuje kartę, aż wiersz kategorii ma ikony, albo odczytuje wypełnienie ikon w DOM.

**Contract**: Wykorzystuje istniejące selektory karty; bez zmian w kodzie aplikacji.

#### 2. PRD i komentarze

**File**: `context/foundation/prd.md`, `src/lib/odd-one-out/generate.ts:102`, `src/lib/odd-one-out/rules.ts:30`

**Intent**: Zmienić zasadę „ikony zostają czarne także z kolorami” (US-25, FR-036, Business Logic „Karta „Który nie pasuje””) na „ikony mają własne kolory z kolorami, czarne bez”; poprawić komentarze „Icons stay black” i „always null for an icon”.

**Contract**: Edycja prozy PRD i dwóch komentarzy; zasady „kredka tylko dla kształtów” i „rząd nie miesza ikon i rysunków” zostają.

### Success Criteria:

#### Automated Verification:

- Wszystkie testy przechodzą: `npm test`
- E2E karty: `npx playwright test tests/e2e/odd-one-out.spec.ts`
- Lint i zależności: `npm run lint` i `npm run depcruise`
- Typy i build: `npx astro check` i `npm run build`

#### Manual Verification:

- PRD nie zawiera już zdania, że ikony zostają czarne z kolorami.

---

## Testing Strategy

### Unit Tests:

- Każda ikona ma kolor na figurze `ink`, kolory z dozwolonej listy; istniejące testy `icons.test.ts` i `size-order` bez zmian.

### Integration Tests:

- E2E: karta z kolorami bez czarnych ikon, karta bez kolorów czarna.

### Manual Testing Steps:

1. Poziom trudny, kolory włączone, generuj kilka razy aż wiersz kategorii jest z ikon.
2. To samo bez kolorów.
3. „Od najmniejszego” z ikonami w obu trybach.

## References

- Frame: `context/changes/odd-one-out-kolorowe-ikony/frame.md`
- `src/components/OddOneOutPicture.tsx:9,41,78-154`
- `src/lib/odd-one-out/icons.ts:19-33`
- `src/lib/odd-one-out/rules.ts:30,165`
- `src/components/SizeOrderRowPicture.tsx:13`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Kolor w danych ikon i renderer

#### Automated

- [x] 1.1 Testy przechodzą: `npm test` — 8213bd01
- [x] 1.2 Lint przechodzi: `npm run lint` — 8213bd01
- [x] 1.3 Typy przechodzą: `npx astro check` — 8213bd01

#### Manual

- [x] 1.4 „Od najmniejszego” z ikonami wygląda jak przed zmianą — 8213bd01

### Phase 2: Akceptacja barw na prawdziwej karcie

#### Automated

- [x] 2.1 Testy przechodzą po poprawkach barw: `npm test` — 8530df26

#### Manual

- [x] 2.2 Wszystkie 25 ikon jest czytelne w kolorze, a użytkowniczka zatwierdziła barwy — 8530df26
- [ ] 2.3 Wydruk z kolorami ma w rzędzie z ikon wyłącznie kolorowe obiekty
- [ ] 2.4 Bez kolorów rząd ikon jest czarny jak dziś

### Phase 3: Testy kart i PRD

#### Automated

- [x] 3.1 Wszystkie testy przechodzą: `npm test` — 76367765
- [x] 3.2 E2E karty: `npx playwright test tests/e2e/odd-one-out.spec.ts` — 76367765
- [x] 3.3 Lint i zależności: `npm run lint` i `npm run depcruise` — 76367765
- [x] 3.4 Typy i build: `npx astro check` i `npm run build` — 76367765

#### Manual

- [ ] 3.5 PRD nie zawiera już zdania, że ikony zostają czarne z kolorami
