# Letnie rodziny „Cieni” — Implementation Plan

## Overview

Pięć letnich rodzin rysunków w katalogu karty „Cienie” (GitHub 563, część „Cienie”; kategoria sezonowa i obiekty szablonów są w gh563-lato). Rysunki z arkuszy Gemini L1–L5 (`arkusze/`), cięte `scripts/shadows-cutout.mjs`, kolory `scripts/shadows-colors.mjs`. Raport z pomiaru: `cienie-raport.md`, podgląd: `cienie-podglad.png`.

## Decyzja użytkowniczki (2026-12-13)

Z propozycji raportu tylko arbuz z `lato-plaza` odpada (`drop: [3]`, jest w `owoce-lata`). Piłka plażowa i kapelusz zostają w `letnie-rzeczy`; pozostałe dublety tematyczne zostają.

## Phase 1: Katalog

- `scripts/shadows-cutout.mjs`: pięć arkuszy w `FAMILY_SHEETS`, `lato-plaza` z `drop: [3]`.
- `src/lib/shadows/pictures/`: dane rodzin (`rodziny-z-arkuszy.data.ts`), poziomy w `LEVEL_OF` (zapis wyniku pomiaru), kolory (`kolory.data.ts`), 78 PNG w `public/shadows/`.
- Poziomy z pomiaru, bez ręcznych wyjątków: lato-plaza 2, owoce-lata 3, letnie-rzeczy 2, kapelusze 4, kraby 4. Katalog: 76 rodzin, Poziom 2: 24, Poziom 3: 27, Poziom 4: 25.
- PRD (Business Logic „Karta „Cienie””): liczba rodzin.

## Not doing

Dopisywania rodzin do `PICTURE_CATEGORIES` („Który nie pasuje”) i okien dat.

## Progress

- [x] 1.1 Przeniesienie patcha i PNG, drop arbuza, ponowne cięcie, kolory
- [x] 1.2 Pomiar poziomów, liczby w `pictures.test.ts`, podgląd
- [x] 1.3 PRD
- [x] 1.4 Bramki (test, lint, astro check, depcruise, build) i /10x-impl-review
