# Pory roku — dziewięć postaci z oknami dat: plan

## Overview

Dziewięć postaci pór roku wchodzi do katalogu `CHARACTER_CHOICES` z oknem dat, na istniejącym mechanizmie S-39 i S-54: wiosna (bocian, motyl, pszczółka), lato (biedronka, krab), jesień (jeż, lis, wiewiórka) i niedźwiedź polarny w zimie. Wiersz „Święta i zima” w „Jak to działa” zamienia się w „Pory roku i wydarzenia specjalne”. Źródło: GitHub #512, `frame.md`.

## Current State Analysis

- `src/lib/sheet/character.ts:4-7` ma dwa okna (`CHRISTMAS_WINDOW` 15.11–6.01, `WINTER_WINDOW` 1.12–29.02); wiersz z polem `window` jest na liście tylko w oknie albo gdy jest wybrany (`characterPickRowsOn`, linie 118–127), a kreska stoi pod ostatnim sezonowym wierszem.
- Webp wszystkich dziewięciu postaci leżą w `public/characters/`; pomiar sharp: obrys y 96–415 na 512 i wyśrodkowanie, jak u istniejących. Skrypt dopasowania kadru niepotrzebny.
- Dziś poza oknami lista ma 12 wierszy bez kreski; z oknami kalendarzowymi każdy dzień roku ma co najmniej 3 wiersze sezonowe i kreskę.
- `src/pages/how-it-works.astro:34` ma wiersz „Święta i zima”; test `tests/e2e/how-it-works.spec.ts:82` sprawdza jego treść.

## Desired End State

Lista postaci w oknie pory roku pokazuje jej postacie po „Brak” (z kreską pod ostatnią sezonową); zapisana postać poza oknem zostaje. Strona „Jak to działa” opisuje pory roku i okazje jednym wierszem „Pory roku i wydarzenia specjalne”. `npm test`, `npm run lint`, `npx astro check`, `npm run build` i Playwright przechodzą.

### Key Discoveries:

- Pomiar `contentLeft`/`contentRight` (/1024): bocian 274/274, motyl 162/160, pszczółka 158/158, krab 136/136, biedronka 170/170, lis 172/172, wiewiórka 192/192, jeż 138/138, niedźwiedź polarny 202/202.
- Istniejące testy zakładają pustą listę sezonową w marcu (`tests/e2e/christmas-characters.spec.ts`, `winter-characters.spec.ts`) i liczby wierszy 12/14/16 (`src/lib/sheet/character.test.ts`); po zmianie wiosna wchodzi 1.03.

## What We're NOT Doing

- Wydarzenia specjalne i ich okna (#513), lista okien (`window` zostaje jednym oknem na wiersz).
- Osobne okno Dnia Pszczół; pszczółka jest w oknie wiosny.
- Kategorie obiektów pór roku, zmiana okna świąt na 1.12 (osobny PR), skrypt dopasowania kadru, wiersz na każdą postać w „Jak to działa”.

## Implementation Approach

Faza 1 to kod i testy; faza 2 to tekst strony i dokumenty. Kolejność w katalogu: po czterech istniejących sezonowych (Bałwanek, Mikołaj, Renifer, Pingwin) dochodzi Niedźwiedź polarny, potem wiosna, lato, jesień; w porze alfabetycznie po polsku. Rebase na `main` po PR z oknem świąt 1.12 i po #513, jeśli któryś wejdzie wcześniej (te same pliki).

## Phase 1: Katalog i lista

### Overview

Dziewięć wierszy z oknami, testy jednostkowe i e2e.

### Changes Required:

#### 1. Katalog postaci

**File**: `src/lib/sheet/character.ts`

**Intent**: Dodać trzy stałe okien (wiosna, lato, jesień) obok istniejących i dziewięć wierszy z `window`, `contentLeft`, `contentRight` według pomiaru.

**Contract**: Okna: wiosna 1.03–31.05, lato 1.06–31.08, jesień 1.09–30.11, niedźwiedź polarny `WINTER_WINDOW`. Id: `niedzwiedz-polarny`, `bocian`, `motyl`, `pszczolka`, `biedronka`, `krab`, `jez`, `lis`, `wiewiorka`; etykiety: Niedźwiedź polarny, Bocian, Motyl, Pszczółka, Biedronka, Krab, Jeż, Lis, Wiewiórka. Kolejność w tablicy jak w „Implementation Approach”. `characterPickRowsOn` bez zmian.

#### 2. Testy jednostkowe

**File**: `src/lib/sheet/character.test.ts`

**Intent**: Zaktualizować `catalog` i liczby wierszy w testach okien, dodać testy granic okien (28.02/1.03, 31.05/1.06, 31.08/1.09, 30.11/1.12) i postaci zapisanej poza oknem.

**Contract**: Wiersze na dzień: wiosna 15, lato 14, jesień do 14.11 15; 15–30.11 17; 1.12–6.01 17; 7.01–29.02 15.

#### 3. E2E okien

**File**: `tests/e2e/seasons-characters.spec.ts` (nowy), `tests/e2e/christmas-characters.spec.ts`, `tests/e2e/winter-characters.spec.ts`

**Intent**: Nowy plik na wzór `christmas-characters.spec.ts` (zegar `page.clock.setFixedTime`): wiosna, lato, jesień pokazują swoje postacie po „Brak” z jedną kreską, wybór Lisa mówi polecenie na karcie, zapamiętana Pszczółka zostaje poza oknem. Poprawić istniejące testy „10 March / 1 March bez sezonowych” tak, by marzec miał wiosnę, a nie pustą listę.

**Contract**: Sprawdzić, czy nowy plik e2e wymaga rejestracji (`package.json`, `playwright.config.ts`).

### Success Criteria:

#### Automated Verification:

- Testy jednostkowe: `npm test`
- Lint: `npm run lint`
- Typy: `npx astro check`
- Build: `npm run build`
- Playwright okien postaci: `E2E_PORT=4399 npx playwright test seasons-characters christmas-characters winter-characters --project=chromium`

#### Manual Verification:

- Lista postaci jesienią i w grudniu jest w całości widoczna na telefonie (360 px).
- Nowe postacie wyglądają w wierszu listy i przy poleceniu tak samo wyśrodkowane jak dotychczasowe.

**Implementation Note**: Po fazie 1 i przeglądzie `/10x-impl-review` otwórz PR.

---

## Phase 2: Treść i dokumenty

### Overview

Wiersz „Pory roku i wydarzenia specjalne” i dokumenty produktu.

### Changes Required:

#### 1. Strona „Jak to działa”

**File**: `src/pages/how-it-works.astro`, `tests/e2e/how-it-works.spec.ts`

**Intent**: Zamienić wiersz „Święta i zima” na „Pory roku i wydarzenia specjalne” z krótką listą okien (wiosna, lato, jesień, zima, święta, kategorie „Boże Narodzenie” i „Zima”), bez wiersza na postać i z zachowaniem zdania o zapisanej postaci poza oknem. Zaktualizować asercje testu i kolejność alfabetyczną w grupie „Dobrze wiedzieć”.

**Contract**: Tytuł dokładnie „Pory roku i wydarzenia specjalne”; wiersze grupy nadal alfabetycznie po polsku. Zdanie o oknie świąt może zmienić PR z 1.12; po rebase użyć wartości z `main`.

#### 2. Dokumenty

**File**: `context/foundation/prd.md`, `context/domain/glossary.md`, `context/foundation/test-plan.md`, distillation (znaleźć plik z opisem katalogu postaci)

**Intent**: PRD: US-03 i FR-012 (24 postacie), US-05 (nazwa wiersza), Business Logic „Postać na kartach”; glosariusz „Postać z oknem dat”; test-plan (ryzyko 16, liczby wierszy); okna kalendarzowe i decyzja 2026-11-29 (pszczółka tylko wiosną).

**Contract**: Liczba postaci: 11 stałych + 2 świąteczne + 3 zimowe (Bałwanek, Pingwin, Niedźwiedź polarny) + 8 wiosny, lata i jesieni = 24; sprawdzić liczbę po scaleniu z #513.

### Success Criteria:

#### Automated Verification:

- Testy, lint, typy, build: `npm test`, `npm run lint`, `npx astro check`, `npm run build`
- Playwright: `E2E_PORT=4399 npx playwright test how-it-works --project=chromium`

#### Manual Verification:

- Wiersz „Pory roku i wydarzenia specjalne” czyta się po polsku i podaje poprawne okna.

**Implementation Note**: Po fazie 2 `/10x-impl-review`, PR, potem `/10x-archive`.

---

## Testing Strategy

### Unit Tests:

- Granice okien na obu końcach, 29.02 w roku przestępnym, liczby wierszy, kreska, zapisana postać poza oknem.

### Integration Tests:

- Playwright z `page.clock.setFixedTime` na wiosnę, lato, jesień, grudzień i marzec.

### Manual Testing Steps:

1. Otwórz `/symmetry` i wybierz postać z każdej pory; Generuj pokazuje ją przy poleceniu.
2. Sprawdź listę na telefonie jesienią i w grudniu.

## References

- Frame: `context/changes/seasons-characters/frame.md`
- Wzór: `tests/e2e/christmas-characters.spec.ts`, `src/lib/sheet/character.ts:118`
- Archiwum: `context/archive/2026-11-15-christmas-characters/`, `context/archive/2026-11-22-seasons-objects-characters/`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles.

### Phase 1: Katalog i lista

#### Automated

- [x] 1.1 Testy jednostkowe: `npm test` — cf7bbb15
- [x] 1.2 Lint: `npm run lint` — cf7bbb15
- [x] 1.3 Typy: `npx astro check` — cf7bbb15
- [x] 1.4 Build: `npm run build` — cf7bbb15
- [x] 1.5 Playwright okien postaci — cf7bbb15

#### Manual

- [ ] 1.6 Lista jesienią i w grudniu w całości widoczna na telefonie 360 px
- [ ] 1.7 Nowe postacie wyśrodkowane jak dotychczasowe

### Phase 2: Treść i dokumenty

#### Automated

- [x] 2.1 Testy, lint, typy i build
- [x] 2.2 Playwright `how-it-works`

#### Manual

- [ ] 2.3 Wiersz „Pory roku i wydarzenia specjalne” poprawny i po polsku
