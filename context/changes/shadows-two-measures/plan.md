# Cienie — poziom rodziny z dwóch miar — Implementation Plan

## Overview

GitHub drpc1/printo-kids#503. Rodzina karty „Cienie” dostaje **trudniejszy z dwóch poziomów**: według dzisiejszej miary cienia (`familyDifficulty`, cięcia `FAMILY_LEVEL_CUTS` 0,15 / 0,26) i według nowej miary „wyglądu” = (miara cienia v7) × (miara koloru rysunku). Bez ręcznych wyjątków. Docelowy układ 52 rodzin 20 / 25 / 7 jest w issue i zaakceptowała go autorka.

## Current State Analysis

- Poziom rodziny to dane w kodzie: `level` w `src/lib/shadows/families.ts` (wektory), `LEVEL_OF` w `src/lib/shadows/pictures/rodziny-z-arkuszy.ts`, poziomy w `pictures/pozy.ts` i `pictures/pozy-z-arkuszy.ts`. Karta niczego nie mierzy w czasie działania.
- `src/lib/shadows/pictures.test.ts` pilnuje: liczby rodzin na poziom (14 / 24 / 14), zgodności `level` z `levelOfDifficulty(familyDifficulty(f))`, progu różnicy par cieni w rodzinie (`minShadowDifference` poziomu).
- Eksperyment (`side-session-notes/local_512222c7…/shadows-measure-exp/_measure-exp.mts`, `_color-exp.mts`) odtworzony 2026-11-28 w tym worktree: daje dokładnie układ z issue.

## Desired End State

- `src/lib/shadows/look.ts`: miara cienia v7 (para i średnia rodziny), histogram koloru rysunku (raster z danych, wektor z palety), miara koloru rodziny, iloczyn `familyLook`.
- `levels.ts`: `FAMILY_LOOK_CUTS = { pozy: 0.052, trudny: 0.25 }` (luki: piłkarze 0,0504 / bałwanki 0,0547; czapki 0,2467 / lampki 0,2578), `levelOfLook`, `familyLevelOf(shadow, look)` = trudniejszy z dwóch.
- `scripts/shadows-colors.mjs`: czyta `public/shadows/*.png` (bez `-cien`) przez sharp (resize 64×64 contain, alfa ≥ 128), zapisuje `src/lib/shadows/pictures/kolory.data.ts` — liczby pikseli w przedziałach 4×4×4 (pomija piksele z max kanałem < 70), bez zaokrągleń.
- Test: każda rodzina ma `level` = `familyLevelOf(...)`; liczby 20 / 25 / 7; każdy obrazek rastrowy ma histogram; reguła nie obniża poziomu względem miary cienia.
- Układ rodzin w kodzie jak w issue (zmiany: korony, łódki, roboty, stracharze 2→3; piłkarze, baletnice, dziewczynki 2→4; psy, rycerze, chłopcy 3→4).
- PRD (Business Logic „Karta „Cienie””, US-42) i glosariusz („Rodzina”, nowa miara) opisują regułę.

### Key Discoveries:

- v7 nie jest symetryczna (A w skali 1, B w skali 0,9–1,1) — liczyć dla i<j jak w eksperymencie.
- Wektory: kolor z `--picture-*` w `src/styles/global.css`; późniejszy kształt na wierzchu; test czyta CSS przez fs (bez sieci).
- Próg różnicy par na karcie (0,025 / 0,08) zostaje na `shadowDifference`; rodziny awansowane na Poziom 4 dostają niższy próg — test progu nadal przechodzi.

## What We're NOT Doing

- Nie zmieniamy generatora kart, progu różnicy cieni na karcie, liczby par, UI.
- Nie liczymy miar w czasie działania aplikacji.
- Bez ręcznych wyjątków (kubki zostają na Poziomie 4 z miary cienia).

## Implementation Approach

Przenieść kod eksperymentu do `look.ts` w czytelnej formie, z cache rozmytych masek na obrazek i skalę (wydajność testu). Najpierw sprawdzić, że wartości są identyczne z eksperymentem, potem zmienić dane poziomów.

## Critical Implementation Details

- **Performance constraints** — v7 to 5 skal × 25 przesunięć × płótno 96×96 na parę; eksperyment liczył ~30 s+ bez cache. Rozmytą maskę A (skala 1) i B (każda skala) liczyć raz na obrazek; cel: test poniżej ~20 s.

## Phase 1: Miary i reguła

### Overview

Nowe miary, dane kolorów rastrów, reguła poziomu.

### Changes Required:

#### 1. Miary

**File**: `src/lib/shadows/look.ts`

**Intent**: miara cienia v7, histogram i różnica koloru, średnie rodziny, iloczyn.

**Contract**: `familyShapeDifference(family)`, `familyColorDifference(family, palette)`, `familyLook(family, palette)`; `palette: Record<PictureColor, [r,g,b]>`.

#### 2. Dane i skrypt

**File**: `scripts/shadows-colors.mjs`, `src/lib/shadows/pictures/kolory.data.ts`

**Intent**: powtarzalne histogramy rastrów bez sieci w teście.

**Contract**: `RASTER_COLOR_COUNTS: Record<pictureId, Record<bin, count>>`.

#### 3. Reguła

**File**: `src/lib/shadows/levels.ts`

**Contract**: `FAMILY_LOOK_CUTS`, `levelOfLook`, `familyLevelOf(shadow, look)`.

### Success Criteria:

#### Automated Verification:

- Wartości v7 i koloru zgadzają się z eksperymentem (iloczyn do 1e-9) dla 52 rodzin
- `npm test` przechodzi

## Phase 2: Układ rodzin, PRD, glosariusz

### Overview

Dane poziomów zgodne z regułą; test układu; dokumentacja.

### Changes Required:

#### 1. Dane poziomów

**File**: `src/lib/shadows/pictures/rodziny-z-arkuszy.ts`, `families.ts`, `pictures/pozy*.ts`

**Intent**: układ 20 / 25 / 7 z issue.

#### 2. Test

**File**: `src/lib/shadows/pictures.test.ts`

**Intent**: poziom każdej rodziny = `familyLevelOf`, liczby 20 / 25 / 7, histogram dla każdego rastra.

#### 3. Dokumentacja

**File**: `context/foundation/prd.md`, `context/domain/glossary.md`

### Success Criteria:

#### Automated Verification:

- `npm test`, `npm run lint`, `npx astro check`, `npm run depcruise` przechodzą

## Phase 3: Sprawdzenia i akceptacja

### Success Criteria:

#### Automated Verification:

- e2e „Cienie” (`E2E_PORT=4399`, chromium + phone-360) przechodzi

#### Manual Verification:

- Autorka akceptuje tabelę poziomów i zrzuty kart Poziomów 2–4

## Testing Strategy

Test układu i reguły w `pictures.test.ts`; istniejące testy karty i silnika bez zmian.

## References

- Issue: drpc1/printo-kids#503
- Eksperyment: `side-session-notes/local_512222c7-92b9-4d9d-97dc-abd2cafe62f5/shadows-measure-exp/`
- `src/lib/shadows/difficulty.ts`, `src/lib/shadows/levels.ts`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands.

### Phase 1: Miary i reguła

#### Automated

- [x] 1.1 Wartości v7 i koloru zgadzają się z eksperymentem (iloczyn do 1e-9) dla 52 rodzin
- [x] 1.2 `npm test` przechodzi

### Phase 2: Układ rodzin, PRD, glosariusz

#### Automated

- [x] 2.1 `npm test`, `npm run lint`, `npx astro check`, `npm run depcruise` przechodzą

### Phase 3: Sprawdzenia i akceptacja

#### Automated

- [x] 3.1 e2e „Cienie” (`E2E_PORT=4399`, chromium + phone-360) przechodzi

#### Manual

- [x] 3.2 Autorka akceptuje tabelę poziomów i zrzuty kart Poziomów 2–4
