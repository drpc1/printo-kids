# Karty na ekranie: błąd bordową ciągłą ramką - Implementation Plan

## Overview

Po złym sprawdzeniu karty na ekranie błędne pole albo rząd dostaje ciągłą ramkę w kolorze `--destructive` (bordowy motywu) zamiast przerywanej. Dobra odpowiedź nadal się nie pokazuje. GitHub 558.

## Current State Analysis

Ramka błędu ma dwa komponenty SVG. `WrongCellMark` (pole: sudoku, sekwencje) rysuje `<rect>` z obrysem `var(--foreground)`, `strokeDasharray` i okrągłymi końcami (`src/components/WrongCellMark.tsx:22-25`). `WrongRowMark` (rząd: „Kto ma więcej”, „Który nie pasuje”, „Od najmniejszego”) robi to samo z `var(--primary)` i `strokeDasharray="4 3"` (`src/components/WrongRowMark.tsx:19-22`).

### Key Discoveries:

- Token `--destructive` jest w motywie jasnym i ciemnym (`src/styles/global.css:23,113`) i jako utility `destructive`; nowy kolor nie jest potrzebny.
- Używają ich: `SudokuPlayBoard.tsx:90`, `SequencePlayBoard.tsx:168`, `MoneyPlayBoard.tsx:143`, `OddOneOutPlayBoard.tsx:120`, `SizeOrderPlayBoard.tsx:152`. Wszystkie przez te dwa komponenty, więc poprawka jest w dwóch plikach.
- Kreskowane puste pole sekwencji i zużyty symbol w palecie (`PlayControls.tsx:43`) to osobne mechanizmy, nie oznaczenie błędu; zostają.
- Testy e2e sprawdzają tylko obecność `[data-wrong-mark]` (np. `tests/e2e/sudoku-on-screen.spec.ts:159`, `size-order-on-screen.spec.ts:172`), więc przejdą bez zmian.
- Źródła opisu „wariant startowy: przerywana ramka”: komentarze obu komponentów, `context/domain/glossary.md:156,163`, PRD US-43/US-44 i Open Questions 23.

## Desired End State

Po sprawdzeniu każde złe pole lub rząd na wszystkich kartach na ekranie ma ciągłą ramkę w `--destructive`. Dobra odpowiedź się nie pokazuje, kreskowanie pustego pola i zużytego symbolu bez zmian. Glossary i PRD opisują ramkę jako bordową i ciągłą.

## What We're NOT Doing

- Nie zmieniam grubości, zaokrągleń, animacji `play-fade-in` ani ruchu symbolu (`WRONG_SYMBOL_MOTION`).
- Nie dotykam kreskowania pustego pola sekwencji ani zużytego symbolu w palecie.
- Nie dodaję koloru ani tokenu; nie pokazuję dobrej odpowiedzi.
- Nie zamykam Open Questions 23 w całości (dotyczy też pytania, czy w ogóle wskazywać złe pola); zapisuję tylko, że wygląd ramki jest ustalony.

## Implementation Approach

Dwa małe edity SVG (usunięcie `strokeDasharray`, zmiana `stroke` na `var(--destructive)`, `strokeLinecap` zbędny), potem asercje e2e na jednym polu i jednym rzędzie, na końcu dokumentacja. Ciągły obrys nie zmienia geometrii, więc układ planszy zostaje.

## Phase 1: Ramka w kodzie i testy

### Overview

Obie ramki są ciągłe i bordowe; e2e to pilnuje.

### Changes Required:

#### 1. Ramka pola

**File**: `src/components/WrongCellMark.tsx`

**Intent**: Błędne pole dostaje ciągły obrys w kolorze błędu motywu; komentarz nie mówi już o wariancie startowym ani o S-57.

**Contract**: `stroke="var(--destructive)"`, bez `strokeDasharray` i `strokeLinecap`; atrybut `data-wrong-mark` i sygnatura `WrongCellMark({ x, y, side })` bez zmian.

#### 2. Ramka rzędu

**File**: `src/components/WrongRowMark.tsx`

**Intent**: Błędny rząd dostaje ciągłą obwódkę w kolorze błędu motywu, spójną z polem; komentarz zaktualizowany.

**Contract**: `stroke="var(--destructive)"`, bez `strokeDasharray` i `strokeLinecap`; `data-wrong-mark` i sygnatura bez zmian.

#### 3. Asercje e2e

**File**: `tests/e2e/sudoku-on-screen.spec.ts`, `tests/e2e/size-order-on-screen.spec.ts`

**Intent**: Obok istniejącego sprawdzenia obecności `[data-wrong-mark]` dodać sprawdzenie, że ramka jest bordowa i ciągła (po jednym przypadku dla pola i dla rzędu).

**Contract**: atrybut `stroke` równy `var(--destructive)` i brak atrybutu `stroke-dasharray` na elemencie `[data-wrong-mark]`.

### Success Criteria:

#### Automated Verification:

- Lint przechodzi: `npm run lint`
- Typy i build przechodzą: `npx astro check` oraz `npm run build`
- Testy jednostkowe przechodzą: `npm test`
- E2E sudoku i „Od najmniejszego” przechodzą: `E2E_PORT=4399 npx playwright test sudoku-on-screen size-order-on-screen --project=chromium`

#### Manual Verification:

- Na sudoku i sekwencjach po złym sprawdzeniu błędne pole ma ciągłą bordową ramkę.
- Na „Kto ma więcej”, „Który nie pasuje” i „Od najmniejszego” błędny rząd ma ciągłą bordową obwódkę; dobra odpowiedź się nie pokazuje.
- Puste pole sekwencji i zużyty symbol w palecie są nadal kreskowane.
- Ramka jest czytelna w jasnym i ciemnym motywie.

**Implementation Note**: Po automatycznej weryfikacji zatrzymaj się na ręczne potwierdzenie przed fazą 2.

---

## Phase 2: Dokumentacja

### Overview

Glossary i PRD zgadzają się z kodem.

### Changes Required:

#### 1. Glossary

**File**: `context/domain/glossary.md`

**Intent**: Wiersze „Złe pole” i „Zły rząd” opisują bordową ciągłą ramkę zamiast „wariant startowy: przerywana ramka; S-57 może go zmienić”.

**Contract**: Edytuj tylko kolumnę znaczenia w wierszach (ok. linie 156 i 163).

#### 2. PRD

**File**: `context/foundation/prd.md`

**Intent**: US-43/US-44 (szukaj nagłówków `^### US-43`, `^### US-44`) i Open Questions 23 mówią, że wygląd ramki jest ustalony: ciągła, `--destructive`; pytanie, czy w ogóle wskazywać złe pola, zostaje po teście z dzieckiem.

**Contract**: Zmiany punktowe w opisie ramki, bez przepisywania sekcji; przy zmianie sprawdź `context/foundation/prd-index.md` pod kątem powtórzeń.

### Success Criteria:

#### Automated Verification:

- Prettier przechodzi: `npx prettier --check context/domain/glossary.md context/foundation/prd.md`
- W glossary nie ma już frazy „przerywana ramka”: `grep -c "przerywana ramka" context/domain/glossary.md` zwraca 0

#### Manual Verification:

- Opis w glossary i PRD zgadza się z tym, co widać w aplikacji.

---

## Testing Strategy

### Unit Tests:

- Brak nowych; komponenty są prezentacyjne, a logika `wrong` bez zmian (istniejące testy `src/lib` muszą nadal przechodzić).

### Integration Tests:

- Dwie asercje e2e: pole (sudoku) i rząd („Od najmniejszego”), obie na `[data-wrong-mark]`.

### Manual Testing Steps:

1. `npm run dev`, otwórz sudoku, wstaw złą odpowiedź, kliknij sprawdzenie i obejrzyj ramkę.
2. To samo na jednej karcie rzędowej (np. „Kto ma więcej”).
3. Sprawdź kreskowanie pustego pola sekwencji i wyszarzonego symbolu w palecie.

## Performance Considerations

Brak; zmiana atrybutów SVG.

## Migration Notes

Brak danych do migracji.

## References

- Issue: GitHub 558
- Komponenty: `src/components/WrongCellMark.tsx:22`, `src/components/WrongRowMark.tsx:19`
- Token: `src/styles/global.css:23`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Ramka w kodzie i testy

#### Automated

- [x] 1.1 Lint przechodzi: `npm run lint` — 35deaa5b
- [x] 1.2 Typy i build przechodzą: `npx astro check` oraz `npm run build` — 35deaa5b
- [x] 1.3 Testy jednostkowe przechodzą: `npm test` — 35deaa5b
- [x] 1.4 E2E sudoku i „Od najmniejszego” przechodzą: `E2E_PORT=4399 npx playwright test sudoku-on-screen size-order-on-screen --project=chromium` — 35deaa5b

#### Manual

- [x] 1.5 Sudoku i sekwencje: błędne pole ma ciągłą bordową ramkę — 35deaa5b
- [x] 1.6 „Kto ma więcej”, „Który nie pasuje”, „Od najmniejszego”: błędny rząd ma ciągłą bordową obwódkę, bez dobrej odpowiedzi — 35deaa5b
- [x] 1.7 Puste pole sekwencji i zużyty symbol w palecie nadal kreskowane — 35deaa5b
- [x] 1.8 Ramka czytelna w jasnym i ciemnym motywie — 35deaa5b

### Phase 2: Dokumentacja

#### Automated

- [x] 2.1 Prettier przechodzi: `npx prettier --check context/domain/glossary.md context/foundation/prd.md` — 43d56a9e
- [x] 2.2 W glossary nie ma frazy „przerywana ramka”: `grep -c "przerywana ramka" context/domain/glossary.md` zwraca 0 — 43d56a9e

#### Manual

- [x] 2.3 Opis w glossary i PRD zgadza się z tym, co widać w aplikacji — 43d56a9e
