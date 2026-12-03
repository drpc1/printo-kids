# Karta „Kto ma więcej” na ekranie (S-61) — plan wdrożenia

## Overview

Dziecko rozwiązuje kartę „Kto ma więcej” na ekranie w widoku gry: stuka `<`, `>` albo `=` w polu między kupkami w każdym z pięciu rzędów, sprawdza ✓, a po dobrym rozwiązaniu chwali je postać. Wzorzec to sudoku na ekranie (S-56). Plan wydziela wspólną powłokę widoku gry (`PlayShell`), żeby S-62…S-65 jej użyły, i dokłada reguły oraz planszę karty pieniędzy.

## Current State Analysis

- `src/components/SudokuPlay.tsx` (450 linii) miesza powłokę (Dialog na pełny ekran, wpis w historii, okienko „Gra trwa. Wyjść?”, strzałka wyjścia, pochwała z gwiazdkami, przyciski ✓ i „Nowa plansza”, wariant `play-wide`) ze szczegółami sudoku (paleta, klawiatura, plansza).
- `src/lib/sudoku/play.ts` to wzorzec czystych reguł (stan niezmienny, `tapCell/tapTool/checkPlay/canCheck/playInProgress`), testowany `node --test`.
- Karta pieniędzy ma odpowiedź w danych: `MoneyRow.answer` (`left` = „>”, `right` = „<”, `equal` = „=”), 5 rzędów na każdym poziomie; solver niepotrzebny.
- `Pile` i `MoneySheet` są prywatne w `src/components/MoneyGenerator.tsx`; `CardPage` ma już `onPlay`/`playDisabled`.

## Desired End State

Na stronie „Kto ma więcej” przy pokazanej karcie jest „Rozwiąż na ekranie”. Widok gry pokazuje te same kupki (kolory i waluta jak na pasku), trzy duże przyciski znaków (≥ 56 px) i ✓. Znak wstawia się „znak, potem rzędy” albo „rząd, potem znak”; ponowne stuknięcie tym samym znakiem czyści pole. ✓ jest aktywny przy kompletnych rzędach; zły wynik to przerywany obrys złych rzędów bez dobrej odpowiedzi; dobry to pochwała postaci i „Nowa karta”. Bez tekstu poza okienkiem wyjścia, bez zapisu. Mieści się bez przewijania na telefonie (pion i poziom), tablecie i komputerze. Sudoku działa bez zmian. Wiersz karty w „Jak to działa” ma zdanie o ekranie.

### Key Discoveries

- Odpowiedź karty jest w danych, więc sprawdzenie to porównanie znaków z `row.answer`.
- Znak nie „zużywa się” (ten sam znak stoi w wielu rzędach), więc paleta nie ma stanu „wykorzystany”.
- Znacznik złego pola (`WrongCellMark`) to jeden komponent do podmiany po teście z dzieckiem (S-57); dla rzędu powstaje analogiczny.

## What We're NOT Doing

- Tagu „Interaktywna”, chipa ani cechy `onScreen` (S-66). Strykera (S-59). Innych kart na ekranie.
- Gumki (czyszczenie przez ponowne stuknięcie tym samym znakiem), zapisu stanu gry, tekstu w widoku gry, rozstrzygania OQ 23.
- Zmiany wyglądu karty do druku ani wyniku generatora.

## Implementation Approach

Powłoka UI współdzielona, reguły osobno dla każdej karty (nie generyczny silnik). Najpierw refaktor sudoku bez zmiany zachowania (chronią go istniejące e2e), potem karta pieniędzy na wydzielonych elementach.

## Phase 1: Słownik i wspólna powłoka widoku gry

### Overview

Wydzielenie z `SudokuPlay` elementów wspólnych bez zmiany zachowania sudoku.

### Changes Required:

#### 1. Słownik

**File**: `context/domain/glossary.md`

**Intent**: Uogólnić wpisy „Karty na ekranie” (powłoka, znak, rząd) i dopisać pojęcia nowe w tej zmianie przed kodem.

**Contract**: terminy: widok gry, powłoka widoku gry, znak (`<`, `>`, `=`), zły rząd; tabela „Czego jeszcze nie ma” bez „Kto ma więcej”.

#### 2. Powłoka

**File**: `src/components/PlayShell.tsx` (oraz w razie potrzeby osobne pliki dla pochwały i przycisków)

**Intent**: Przenieść `GAME_KEYS`, gwiazdki, `HISTORY_MARK`, Dialog z siatką i `play-wide`, `RoundButton`, `PaletteButton`, `Praise`, `LeaveDialog` do współdzielonych komponentów; `SudokuPlay` je składa.

**Contract**: `PlayShell({ inProgress, praise, characterSrc, onClose, onNext, board, controls })`. Rodzic dostarcza planszę i panel sterowania; powłoka obsługuje historię, okienko wyjścia, pochwałę i „Nowa …”. Zasady Esc i historii bez zmian.

### Success Criteria:

#### Automated Verification:

- Testy, lint, typy i zależności: `npm test`, `npm run lint`, `npx astro check`, `npm run depcruise`
- E2E sudoku bez zmian zielone: `tests/e2e/sudoku-on-screen.spec.ts`, `sudoku-on-screen-layout.spec.ts` (z `E2E_PORT`)

#### Manual Verification:

- Sudoku na ekranie wygląda i działa jak przed zmianą (wyjście, pochwała, poziom).

---

## Phase 2: Reguły i widok gry „Kto ma więcej”

### Overview

Czyste reguły, wspólny `Pile`, plansza i integracja w stronie karty.

### Changes Required:

#### 1. Reguły

**File**: `src/lib/money/play.ts`, `src/lib/money/play.test.ts`

**Intent**: Stan gry: wybrane znaki w rzędach, aktywne narzędzie, `dirty`, `solved`, złe rzędy.

**Contract**: `startPlay(card)`, `tapRow`, `tapSign`, `canCheck`, `checkPlay` (porównuje z `row.answer`, zwraca złe rzędy bez dobrej odpowiedzi), `playInProgress`. Dwa sposoby wstawiania; ponowne stuknięcie tym samym znakiem czyści; klawiatura: strzałki wybierają rząd, `1–3` znak, Backspace czyści, Enter sprawdza.

#### 2. Wspólny `Pile`

**File**: `src/components/MoneyPile.tsx`; `MoneyGenerator.tsx` importuje go.

**Intent**: Wydzielić prywatny `Pile`; wygląd karty do druku bez zmian.

#### 3. Plansza i widok

**File**: `src/components/MoneyPlayBoard.tsx`, `MoneyPlay.tsx`, `WrongRowMark.tsx`

**Intent**: Rzędy z kupkami i polem znaku (≥ 56 px), panel trzech znaków i ✓ w `PlayShell`; znacznik złego rzędu jako osobny komponent.

#### 4. Integracja

**File**: `src/components/MoneyGenerator.tsx`

**Intent**: `onPlay`/`playDisabled` do `CardPage` jak w `SudokuGenerator`, `MoneyPlay` z kartą, kolorami, postacią i `onNewBoard`.

### Success Criteria:

#### Automated Verification:

- Testy reguł: `npm test`
- `npm run lint`, `npx astro check`, `npm run depcruise`, `npm run build`
- E2E `tests/e2e/money-on-screen.spec.ts`: wejście, oba sposoby wstawiania, czyszczenie, ✓ nieaktywny i aktywny, zły i dobry wynik, wyjście z potwierdzeniem, brak tekstu poza okienkiem

#### Manual Verification:

- Przepływ dziecka na telefonie; kolory i waluta jak na pasku.

---

## Phase 3: Układ, „Jak to działa”, domknięcie

### Overview

Układ na urządzeniach i opis dla rodzica.

### Changes Required:

#### 1. Układ

**File**: `tests/e2e/money-on-screen-layout.spec.ts`, style planszy

**Intent**: Bez przewijania i pola ≥ 56 px na `phone-360`, `pixel-7`, `tablet-768`, desktopie, w pionie i poziomie; jeśli pięć rzędów w poziomie się nie mieści, kupki się skalują, a pole zostaje ≥ 56 px.

#### 2. Opis

**File**: `src/lib/cards.ts`

**Intent**: Dopisać jedno zdanie o ekranie do `description` karty `pieniadze` (jak sudoku).

#### 3. Roadmapa

**File**: `context/foundation/roadmap.md`

**Intent**: Status S-61 zgodnie z procesem.

### Success Criteria:

#### Automated Verification:

- E2E układu na projektach Chromium
- Pełne bramki CI lokalnie

#### Manual Verification:

- Brak przewijania na telefonie w obu orientacjach; zdanie w „Jak to działa”.

---

## Testing Strategy

### Unit Tests:

- Wszystkie przejścia stanu, sprawdzenie dla każdej kombinacji znak/odpowiedź, `dirty`, czyszczenie, klawiatura.

### Integration Tests:

- E2E przepływu dziecka i układu (Phase 2–3); sudoku jako regresja.

## References

- Research: `context/changes/compare-on-screen/research.md`
- Wzorzec: `src/components/SudokuPlay.tsx`, `src/lib/sudoku/play.ts`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles.

### Phase 1: Słownik i wspólna powłoka widoku gry

#### Automated

- [x] 1.1 Testy, lint, astro check i depcruise zielone — 3f35446d
- [x] 1.2 E2E sudoku na ekranie bez zmian zielone — 3f35446d

#### Manual

- [x] 1.3 Sudoku na ekranie działa jak przed zmianą — 3f35446d

### Phase 2: Reguły i widok gry „Kto ma więcej”

#### Automated

- [x] 2.1 Testy reguł money/play zielone — 03a3793f
- [x] 2.2 Lint, astro check, depcruise i build zielone — 03a3793f
- [x] 2.3 E2E money-on-screen zielone — 03a3793f

#### Manual

- [x] 2.4 Przepływ dziecka na telefonie działa — 03a3793f

### Phase 3: Układ, „Jak to działa”, domknięcie

#### Automated

- [x] 3.1 E2E układu bez przewijania, pole co najmniej 56 px na projektach Chromium — 8d3090df
- [x] 3.2 Pełne bramki CI lokalnie zielone — 8d3090df

#### Manual

- [x] 3.3 Brak przewijania na telefonie w pionie i poziomie; zdanie w „Jak to działa” — 8d3090df
