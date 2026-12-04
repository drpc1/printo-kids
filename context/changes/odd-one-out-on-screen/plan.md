# Karta „Który nie pasuje” na ekranie (S-62) — plan wdrożenia

## Overview

Dziecko rozwiązuje kartę „Który nie pasuje” na ekranie: w każdym rzędzie stuka obrazek, który nie pasuje (gruba obwódka w kolorze akcentu), sprawdza ✓, a po dobrym rozwiązaniu chwali je postać (US-45, FR-055). Wzór to S-61 (`context/archive/2026-12-02-compare-on-screen/`); powłoka widoku gry (`PlayShell`) już istnieje, więc plan dokłada tylko reguły, planszę i integrację.

## Current State Analysis

- `PlayShell`, `PlayControls` (`RoundButton`), `PlayPraise`, `PlayLeaveDialog` są wspólne; `controls` może być `null`.
- `MoneyGenerator.tsx` pokazuje integrację: stan `playing`, `onPlay`/`playDisabled` w `CardPage`, widok z kartą z `view.verified`, `onNewCard={handleGenerate}`. `OddOneOutGenerator.tsx` jej nie ma.
- Odpowiedź karty to `OddRow.answer` (indeks obrazka, `src/lib/odd-one-out/rules.ts:34`); karta zawiera `colors`, więc widok gry nie czyta paska.
- `OddOneOutPicture` rysuje obrazek w polu o danym środku i `slot`; `WrongRowMark` jest ogólny (prostokąt w jednostkach planszy).
- Opis karty w „Jak to działa”: `src/lib/cards.ts` (`niepasuje`), bez zdania o ekranie.

## Desired End State

Na stronie „Który nie pasuje” przy pokazanej karcie jest „Rozwiąż na ekranie”. Widok gry pokazuje rzędy obrazków; każdy obrazek to pole stuknięcia ≥ 56 px. Stuknięcie wybiera obrazek (obwódka), inny w rzędzie przenosi wybór, ponowne stuknięcie go zdejmuje. ✓ aktywny, gdy każdy rząd ma wybór i coś się zmieniło od ostatniego sprawdzenia. Zły wynik: przerywany obrys złych rzędów, bez dobrej odpowiedzi; dobry: pochwała i „Nowa karta”. Bez tekstu poza okienkiem wyjścia, bez zapisu. Bez przewijania na telefonie (pion, poziom), tablecie, komputerze. Sudoku i „Kto ma więcej” bez zmian. Wiersz karty w „Jak to działa” mówi o ekranie.

### Key Discoveries:

- Sprawdzenie to porównanie indeksów z `row.answer`; solver niepotrzebny (jedną odpowiedź w rzędzie gwarantuje generator, US-25).
- Brak palety: `controls = null`, `action` = ✓; wybór bez „stempla”.
- Najciaśniejszy układ: poziom trudny, 6 rzędów × 6 obrazków; na `phone-360` w poziomie rzędy muszą stać bez odstępów (58 px na rząd).

## What We're NOT Doing

- Tagu „Interaktywna”, chipa i cechy `onScreen` (S-66); Strykera (S-59); innych kart na ekranie.
- Zapisu gry, tekstu w widoku gry, „Pokaż rozwiązanie”, rozstrzygania OQ 23 (wariant zły-rząd jest startowy, do podmiany po teście z dzieckiem).
- Zmian wyglądu karty do druku, generatora i `OddOneOutPicture`.

## Implementation Approach

Reguły jako czyste funkcje (jak `src/lib/money/play.ts`), widok jako cienka warstwa na `PlayShell`. Plansza to jedno SVG z siatką `rowCount × itemCount` kwadratowych pól; każde pole to przycisk dla technologii asystujących z atrybutami `data-*` dla e2e (`data-answer` jest tylko w danych, widok go nie pokazuje).

## Phase 1: Reguły gry i słownik

### Overview

Stan gry i jego przejścia bez UI; pojęcia w słowniku przed kodem.

### Changes Required:

#### 1. Słownik

**File**: `context/domain/glossary.md`

**Intent**: Dopisać do „Karty na ekranie” terminy tej zmiany przed kodem.

**Contract**: „Wybrany obrazek” (obrazek rzędu z obwódką; najwyżej jeden w rzędzie, odpowiednik zakreślenia na papierze), „Obwódka” (gruba linia w kolorze akcentu wokół wybranego obrazka). „Zły rząd” już jest; dopisać, że dotyczy też karty „Który nie pasuje”.

#### 2. Reguły

**File**: `src/lib/odd-one-out/play.ts`, `src/lib/odd-one-out/play.test.ts`

**Intent**: Stan gry: wybór na rząd, kursor klawiatury, `dirty`, `solved`, złe rzędy.

**Contract**: `OddOneOutPlayState { picks: (number|null)[]; cursor: {row, col}|null; dirty; solved; wrong: number[] }`; `startPlay(card)`, `tapPicture(state, row, col)` (nowy wybór / przeniesienie / zdjęcie tego samego), `canCheck`, `checkPlay(state, card)` (porównuje z `row.answer`, zwraca złe rzędy), `playInProgress` (jakiś wybór i nierozwiązane), `pressKey(state, card, key)` (strzałki ruszają kursor, `1`–`6` wybiera obrazek w rzędzie kursora, Backspace/Delete zdejmuje wybór rzędu, Enter sprawdza). Zmiana wyboru w rzędzie usuwa ten rząd z `wrong` i ustawia `dirty`; rozwiązana karta nie przyjmuje zmian.

### Success Criteria:

#### Automated Verification:

- Testy reguł (każde przejście, każda kombinacja trafiony/nietrafiony, `dirty`, klawiatura): `npm test`
- `npm run lint`, `npx astro check`, `npm run depcruise`

#### Manual Verification:

- Słownik czyta się spójnie z wpisami S-61.

---

## Phase 2: Widok gry i integracja

### Overview

Plansza, widok na `PlayShell`, przycisk na stronie karty, e2e przepływu.

### Changes Required:

#### 1. Plansza

**File**: `src/components/OddOneOutPlayBoard.tsx`

**Intent**: Rzędy obrazków w siatce pól stuknięcia, obwódka wybranego, `WrongRowMark` na złych rzędach.

**Contract**: SVG skalowane do przestrzeni powłoki; eksportuje `oddOneOutBoardAspect(rowCount, itemCount)`. Obrazki rysuje `OddOneOutPicture` (skala małego z `oddOneOutLevelById(card.levelId).smallRatio`, kolory z `card.colors`). Pole to `role="button"`, `data-picture-field="{rząd}-{kolumna}"`, `data-pick` na wybranym; rząd ma `data-row`, `data-answer`, `data-wrong`. Rzędy bez odstępów, cienka ramka rzędu jak na kartce.

#### 2. Widok

**File**: `src/components/OddOneOutPlay.tsx`

**Intent**: Stan z `play.ts` na `PlayShell`, jak `MoneyPlay`.

**Contract**: props `card | null`, `characterSrc`, `onNewCard`, `onClose`; `title="Który nie pasuje na ekranie"`, `contentProps` `data-odd-one-out-play`, `nextLabel="Nowa karta"`, `controls={null}`, `action` = ✓ (`RoundButton` „Sprawdź”). Nowa karta (zmiana `card.key`) zaczyna nową grę; `card === null` zamyka widok jak w `MoneyPlay`.

#### 3. Integracja

**File**: `src/components/OddOneOutGenerator.tsx`

**Intent**: Przycisk i widok jak w `MoneyGenerator`.

**Contract**: stan `playing`; `onPlay`, `playDisabled={view.kind !== "showing" || waitingForChild}` do `CardPage`; `OddOneOutPlay` z kartą z `view.verified`, `onNewCard={handleGenerate}`.

#### 4. E2E

**File**: `tests/e2e/odd-one-out-on-screen.spec.ts`

**Intent**: Przepływ dziecka jak `money-on-screen.spec.ts`.

**Contract**: wejście; wybór, przeniesienie i zdjęcie; ✓ nieaktywny i aktywny; zły wynik (obrys złych rzędów, bez zdradzenia odpowiedzi) i dobry (pochwała, „Nowa karta”); wyjście z potwierdzeniem; brak tekstu poza okienkiem; kolory z karty (po zmianie koloru na stronie nowa karta, widok bierze ją).

### Success Criteria:

#### Automated Verification:

- `npm test`, `npm run lint`, `npx astro check`, `npm run depcruise`, `npm run build`
- E2E `tests/e2e/odd-one-out-on-screen.spec.ts` (z `E2E_PORT`) oraz regresja sudoku i `money-on-screen`

#### Manual Verification:

- Przepływ dziecka na telefonie: stuknięcie, przeniesienie, ✓, pochwała.

---

## Phase 3: Układ, „Jak to działa”, domknięcie

### Overview

Układ na urządzeniach i opis dla rodzica.

### Changes Required:

#### 1. Układ

**File**: `tests/e2e/odd-one-out-on-screen-layout.spec.ts`, style planszy

**Intent**: Bez przewijania i pole stuknięcia ≥ 56 px na `phone-360`, `pixel-7`, `tablet-768`, desktopie, w pionie i poziomie, na każdym poziomie (najciaśniej trudny 6×6).

**Contract**: wzór `money-on-screen-layout.spec.ts`. Gdy narysowany obrazek nie mieści się w 56 px, pole stuknięcia (cały slot) zostaje ≥ 56 px, a rysunek się zmniejsza.

#### 2. Opis

**File**: `src/lib/cards.ts`

**Intent**: Jedno zdanie o ekranie w `description` karty `niepasuje`, jak w `pieniadze`.

**Contract**: dopisek: kartę można wydrukować albo stuknąć „Rozwiąż na ekranie”; dziecko stuka obrazek w każdym rzędzie, sprawdza ✓, a za dobre rozwiązanie chwali je postać.

#### 3. Roadmapa

**File**: `context/foundation/roadmap.md`

**Intent**: Status S-62 zgodnie z procesem (planning → in-progress → done).

### Success Criteria:

#### Automated Verification:

- E2E układu na projektach Chromium
- Pełne bramki CI lokalnie: lint, depcruise, test, astro check, build

#### Manual Verification:

- Brak przewijania na telefonie w pionie i poziomie; zdanie w „Jak to działa”.

---

## Testing Strategy

### Unit Tests:

- Wszystkie przejścia stanu, sprawdzenie, `dirty`, klawiatura, rozwiązana karta bez zmian.

### Integration Tests:

- E2E przepływu i układu; sudoku i „Kto ma więcej” jako regresja.

## References

- Research: `context/changes/odd-one-out-on-screen/research.md`
- Wzorzec: `src/components/MoneyPlay.tsx`, `src/components/MoneyPlayBoard.tsx`, `src/lib/money/play.ts`
- PRD: US-45, FR-055, Business Logic „Karty na ekranie”

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles.

### Phase 1: Reguły gry i słownik

#### Automated

- [x] 1.1 Testy reguł, lint, astro check i depcruise zielone — 90253bfd

#### Manual

- [x] 1.2 Słownik spójny z wpisami S-61 — 90253bfd

### Phase 2: Widok gry i integracja

#### Automated

- [x] 2.1 Testy, lint, astro check, depcruise i build zielone — 8abab1e2
- [x] 2.2 E2E odd-one-out-on-screen oraz regresja sudoku i money zielone — 8abab1e2

#### Manual

- [x] 2.3 Przepływ dziecka na telefonie działa — 8abab1e2

### Phase 3: Układ, „Jak to działa”, domknięcie

#### Automated

- [x] 3.1 E2E układu bez przewijania, pole co najmniej 56 px na projektach Chromium — 747ba533
- [x] 3.2 Pełne bramki CI lokalnie zielone — 747ba533

#### Manual

- [x] 3.3 Brak przewijania na telefonie w pionie i poziomie; zdanie w „Jak to działa” — 747ba533
