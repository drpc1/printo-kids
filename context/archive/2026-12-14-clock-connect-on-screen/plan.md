# Zegar na ekranie (tryb Połącz) Implementation Plan

## Overview

Karta Zegar w trybie Połącz dostaje widok gry: 5 tarcz po lewej, zegary cyfrowe po prawej, dziecko łączy kropki kreską (dwa stuknięcia), sprawdza ✓, postać chwali. Logikę kreski wydzielamy z „Cieni” do wspólnego rdzenia, żeby obie karty używały jednego kodu (S-67, GitHub 620, US-49, FR-060).

## Current State Analysis

- Stan i reguły kreski są w `src/lib/shadows/play.ts` i zależą od karty tylko przez `card.pictures.length` (start) i `answerOf(card)` (sprawdzenie, klawisz Enter). Reszta to czysta logika na `links`.
- Zegar Połącz ma odpowiedź w tym samym kształcie: tarcza `t` ↔ wiersz `j`, gdzie `card.order[j] === t` (`src/lib/clock/card.ts:25-28,123`). Funkcji odpowiedzi nie ma.
- `ShadowsPlay.tsx` / `ShadowsPlayBoard.tsx` są wzorcem widoku; `PlayShell`, `PaletteButton`, `RoundButton`, `line-hit.ts` są ogólne.
- `ClockGenerator.tsx` nie przekazuje `onPlay` do `CardPage`; Zegar nie ma `onScreen` (`src/lib/cards.ts:177`).

## Desired End State

Na `/clock` w trybie Połącz obok Drukuj stoi „Rozwiąż na ekranie”; w Odczytaj i Dorysuj przycisku nie ma. Widok gry jak „Cienie” (gumka, zaznaczenie, przejmowanie kropki, zła kreska bordowa, pochwała, brak tekstu poza porą dnia przy „24 h”, brak zapisu). Karta Zegar ma tag „Interaktywna”; opis w „Jak to działa” wspomina o ekranie w trybie Połącz. Testy „Cieni” przechodzą bez zmian.

### Key Discoveries:

- Odpowiedź tarczy: `order.indexOf(t)` (order to permutacja, `card.ts:87-91`).
- Pole stuknięcia ≥ 56 px i układ bez przewijania na phone-360 sprawdza wzorzec `tests/e2e/shadows-on-screen-layout.spec.ts`.
- Skrypt `test` w `package.json` wymienia pliki wprost; nowe testy trzeba dopisać.

## What We're NOT Doing

- Gry w Odczytaj i Dorysuj; zakresu Strykera (S-71, #625); zapisu gry; tekstu dla dziecka.
- Zmiany zachowania ani nazw eksportów „Cieni” (`ShadowsPlayState`, `tapDot` itd. zostają).
- Wydzielania komponentów React poza tym, co konieczne (plansza zegara jest osobna; wspólny jest rdzeń logiki i `line-hit`).

## Implementation Approach

Faza 1 to czysty refaktor + logika zegara bez UI (bezpieczny PR, testy „Cieni” jako siatka bezpieczeństwa). Faza 2 to widok, wpięcie, katalog, e2e, dokumentacja. Rdzeń jest fabryką sparametryzowaną nazwami stron (`"picture"|"shadow"`, `"dial"|"digital"`), więc stan „Cieni” ma ten sam kształt co dziś.

## Phase 1: Wspólny rdzeń kreski i logika gry zegara

### Overview

Wydziel rdzeń, przepnij „Cienie”, dodaj `clock/play.ts` z testami.

### Changes Required:

#### 1. Rdzeń kreski

**File**: `src/lib/connect-play/play.ts` (nowy)

**Intent**: Przenieść z `shadows/play.ts` całą logikę niezależną od karty (tapDot, tapEraser, unlink, setLink, klawisze, canCheck, checkPlay, playInProgress) do fabryki sparametryzowanej nazwami dwóch stron i brać odpowiedź jako parametr.

**Contract**: `createConnectPlay<S extends string>({ from: S, to: S })` zwraca funkcje o tych samych semantyce co dziś; `start(count)`, `checkPlay(state, answer)`, `pressKey(state, answer, key)`. Typy `ConnectDot<S>`, `ConnectPlayState<S>` (pola jak `ShadowsPlayState`, strony typu `S`).

#### 2. Cienie na rdzeniu

**File**: `src/lib/shadows/play.ts`

**Intent**: Zostawić publiczne API bez zmian (te same eksporty i typy), wewnątrz użyć rdzenia z `{from:"picture", to:"shadow"}` i `answerOf(card)`.

**Contract**: `src/lib/shadows/play.test.ts` i `line-hit.test.ts` przechodzą bez edycji.

#### 3. Logika gry zegara

**File**: `src/lib/clock/play.ts` (nowy), `src/lib/clock/card.ts`

**Intent**: Rdzeń dla stron `"dial"|"digital"`; `clockAnswerOf(card)` w `card.ts` daje dla każdej tarczy wiersz jej zegara cyfrowego; `startPlay(card)` odrzuca tryb inny niż Połącz.

**Contract**: eksporty analogiczne do `shadows/play.ts` (`startPlay`, `tapDot`, `tapEraser`, `pressKey`, `canCheck`, `checkPlay`, `playInProgress`, `linkedDial`).

#### 4. Testy

**File**: `src/lib/clock/play.test.ts` (nowy), `package.json` (skrypt `test`)

**Intent**: Pokryć reguły jak w „Cieniach” na karcie zegara: zaznaczanie, zdejmowanie, przejmowanie kropki, gumka, ✓ aktywny przy kresce od każdej tarczy, zły/dobry check, `wrong` czyszczony zmianą, klawisze, `playInProgress`; `clockAnswerOf` odwraca `order` dla kart ze wszystkich poziomów.

### Success Criteria:

#### Automated Verification:

- Testy: `npm test`
- Lint: `npm run lint`
- Typy: `npx astro check`
- Zależności: `npm run depcruise`

#### Manual Verification:

- Strona `/shadows` gra jak przed zmianą (kreska, gumka, ✓).

---

## Phase 2: Widok gry, wpięcie, katalog, e2e

### Overview

Plansza i widok gry zegara, przycisk tylko w Połącz, tag, opis, testy e2e, roadmapa i PRD.

### Changes Required:

#### 1. Plansza

**File**: `src/components/ClockPlayBoard.tsx` (nowy)

**Intent**: Jeden SVG: 5 wierszy, tarcza (przez `drawDial`, z porą dnia przy „24 h”) i zegar cyfrowy w kolejności karty, kropka po wewnętrznej stronie, kreska `--primary`, zła `--destructive`, pola stuknięcia na pół wiersza ≥ 56 px, gumka najbliższej kreski przez `line-hit.ts`, atrybuty `data-dot`, `data-line`, `data-answer`. Kolory tylko z tokenów.

**Contract**: `clockBoardAspect()`; props `{ card, state, onTap }` jak w `ShadowsPlayBoard`.

#### 2. Widok gry

**File**: `src/components/ClockPlay.tsx` (nowy)

**Intent**: Jak `ShadowsPlay`: stan, reset po zmianie klucza karty (`clockKey`), `PlayShell` z tytułem „Zegar na ekranie”, Gumka, Sprawdź, „Nowa karta”.

**Contract**: props `{ card, characterSrc, onNewCard, onClose }`.

#### 3. Wpięcie i katalog

**File**: `src/components/ClockGenerator.tsx`, `src/lib/cards.ts`, `src/lib/cards.test.ts`

**Intent**: `onPlay`/`playDisabled` tylko przy `modeId === "polacz"`; render `ClockPlay`. `onScreen: true` na karcie Zegar i zdanie o ekranie (tylko tryb Połącz) w jej `description` („Jak to działa”); dostosować testy katalogu.

**Contract**: przycisk widoczny tylko w Połącz (decyzja 2026-12-14, Open Questions 29).

#### 4. Testy e2e

**File**: `tests/e2e/clock-on-screen.spec.ts`, `tests/e2e/clock-on-screen-layout.spec.ts` (nowe)

**Intent**: Zasady gry (kreska, zdejmowanie, przejęcie, gumka, ✓, zła kreska bordowa, pochwała, wyjście), brak przycisku w Odczytaj/Dorysuj, układ bez przewijania i pole ≥ 56 px na wszystkich projektach (także phone-360 pionowo i poziomo), wszystkie poziomy i „24 h”.

#### 5. Dokumentacja

**File**: `context/foundation/roadmap.md`, `context/foundation/prd.md`, `context/domain/glossary.md`

**Intent**: S-67 → `done`; w PRD zamknąć Open Questions 29 (przekreślić, odpowiedź krótko) i dopisać regułę w US-49 bez historii; glosariusz: kreska/zaznaczona kropka dotyczą też zegara.

### Success Criteria:

#### Automated Verification:

- Testy: `npm test`
- Lint, typy, depcruise, build: `npm run lint`, `npx astro check`, `npm run depcruise`, `npm run build`
- E2E: `npx playwright test clock-on-screen` (z `E2E_PORT`)

#### Manual Verification:

- W Połącz przycisk jest, w Odczytaj/Dorysuj go nie ma.
- Widok gry czytelny na telefonie 360 px, tarcze i zegary rozróżnialne.

---

## Testing Strategy

### Unit Tests:

- `clock/play.test.ts` (reguły kreski, `clockAnswerOf`); `shadows/play.test.ts` bez zmian.

### Integration Tests:

- e2e z Fazy 2.

## References

- Related research: `context/changes/clock-connect-on-screen/research.md`
- Wzorzec: `src/lib/shadows/play.ts`, `src/components/ShadowsPlay.tsx`, `ShadowsPlayBoard.tsx`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Wspólny rdzeń kreski i logika gry zegara

#### Automated

- [x] 1.1 Testy: `npm test` — fd8de668
- [x] 1.2 Lint: `npm run lint` — fd8de668
- [x] 1.3 Typy: `npx astro check` — fd8de668
- [x] 1.4 Zależności: `npm run depcruise` — fd8de668

#### Manual

- [x] 1.5 Strona `/shadows` gra jak przed zmianą (kreska, gumka, ✓). — e2e „Cieni” na ekranie zielone w CI na `main`; użytkowniczka nie zgłosiła zmian na stagingu (2026-12-15)

### Phase 2: Widok gry, wpięcie, katalog, e2e

#### Automated

- [x] 2.1 Testy: `npm test` — 6bf78996
- [x] 2.2 Lint, typy, depcruise, build: `npm run lint`, `npx astro check`, `npm run depcruise`, `npm run build` — 6bf78996
- [x] 2.3 E2E: `npx playwright test clock-on-screen` (z `E2E_PORT`) — 6bf78996

#### Manual

- [x] 2.4 W Połącz przycisk jest, w Odczytaj/Dorysuj go nie ma. — staging, użytkowniczka 2026-12-15
- [x] 2.5 Widok gry czytelny na telefonie 360 px, tarcze i zegary rozróżnialne. — staging na telefonie, użytkowniczka 2026-12-15
