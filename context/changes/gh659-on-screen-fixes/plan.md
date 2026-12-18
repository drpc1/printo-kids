# Cienie: gumka bez linii; Kodowanie (Zapisz): wszystkie błędne pola Implementation Plan

GitHub 659. Źródło: uwagi z testów rodzica (czat 2026-12-18), bez frame i research: decyzje są w zgłoszeniu.

## Overview

Dwie poprawki kart na ekranie. (1) W „Cieniach” i „Zegarze” w trybie Połącz gumki nie da się wybrać, gdy nie ma linii, i odkłada się ona po usunięciu ostatniej. (2) W „Kodowaniu” w trybie Zapisz sprawdzenie nie rusza postaci, oznacza każde pole różne od polecenia karty i prowadzi dziecko od błędnego pola do następnego błędnego.

## Current State Analysis

Kod i testy jednostkowe są już w drzewie roboczym (gałąź `claude/coding-on-screen-close`); ten plan opisuje je i dopisuje brakujące: e2e, PRD, glosariusz.

- `src/lib/connect-play/play.ts`: nowe `canErase`; `tapEraser` nie wybiera gumki bez linii; `setLink` odkłada gumkę, gdy znika ostatnia linia. `ShadowsPlay.tsx` i `ClockPlay.tsx` wyłączają przycisk przez `canErase`.
- `src/lib/coding/play.ts`: `CodingWriteCheck` ma tylko `cells: [start]`; stan ma `wrong` (pola błędne minus poprawione od sprawdzenia); `checkWrite` porównuje każde pole z poleceniem karty; `writeInto` po strzałce w pole pełne przechodzi do następnego błędnego, a bez znaczników do następnego pola dziecka (jak dotąd). Usunięte: `walkFields`, `CodingStop`, `wrongFromStep`, `framedField`, `stepField`.
- `src/components/CodingPlayBoard.tsx`: ramka `WrongCellMark` z `state.wrong`; usunięte wskazanie pola kroku, ogon błędnej drogi i drżenie postaci. Przejście postaci zostaje tylko w Wykonaj.

## Desired End State

Rodzic widzi: gumka szara bez linii; po złym ✓ w Kodowaniu (Zapisz) postać stoi na starcie, a wszystkie błędne pola mają bordową ramkę; pierwsze z nich jest zaznaczone, a kolejne strzałki przechodzą po błędnych polach. Po poprawieniu pola jego ramka znika, pozostałe zostają.

### Key Discoveries:

- Gumka jest wspólna dla dwóch kart przez `createConnectPlay` (`src/lib/connect-play/play.ts`).
- `src/components/CodingPlayBoard.tsx` nadal używa `useWalkReplay` dla Wykonaj; Zapisz ma krok 0, więc `done` jest od razu i pochwała nie czeka.
- e2e `tests/e2e/coding-on-screen.spec.ts` zakłada drogę postaci w Zapisz (`data-walk`, `data-walking`, `data-cell` zmieniony): do przepisania.

## What We're NOT Doing

- Nie zmieniamy Wykonaj (postać dalej idzie do wybranego obrazka).
- Nie pokazujemy dobrej odpowiedzi ani nie dodajemy tekstu.
- Nie zmieniamy druku ani generatorów kart.

## Implementation Approach

Zasada „błędne pole = różne od polecenia karty” zastępuje „pole kroku, który uderzył w ścianę”. Znaczniki żyją w stanie gry (`wrong`), a nie w `check`, bo zmiana jednego pola zeruje `check`, a ma zachować ramki pozostałych.

## Phase 1: Reguły i widoki (już w drzewie roboczym)

### Overview

Gumka i sprawdzanie Zapisz w regułach, widokach i testach jednostkowych.

### Changes Required:

#### 1. Gumka

**File**: `src/lib/connect-play/play.ts`, `src/lib/shadows/play.ts`, `src/lib/clock/play.ts`, `src/components/ShadowsPlay.tsx`, `src/components/ClockPlay.tsx`

**Intent**: Gumka niewybieralna bez linii, odkładana po ostatniej.

**Contract**: `ConnectPlay.canErase(state)`; `ConnectPlayState.eraser` jest `false`, gdy `links` są puste.

#### 2. Sprawdzanie Zapisz

**File**: `src/lib/coding/play.ts`, `src/components/CodingPlayBoard.tsx`

**Intent**: Postać nie idzie, błędne pola z `state.wrong`, przejście po błędnych polach.

**Contract**: `CodingPlayState.wrong: readonly number[]`; `CodingWriteCheck = { mode: "zapisz"; cells: [start] }`; `checkPlay` wybiera `wrong[0]`.

### Success Criteria:

#### Automated Verification:

- Testy jednostkowe: `npm test`
- Lint: `npm run lint`
- Typy: `npx astro check`

#### Manual Verification:

- Cienie: gumka nieaktywna bez linii, po usunięciu ostatniej linii odłożona
- Kodowanie Zapisz: po złym ✓ postać stoi, wszystkie błędne pola w ramce, pierwsze zaznaczone

---

## Phase 2: Testy e2e

### Overview

Dopasować e2e do nowych zasad.

### Changes Required:

#### 1. Kodowanie

**File**: `tests/e2e/coding-on-screen.spec.ts`

**Intent**: Zapisz: brak drogi postaci (`[data-walk]` 0, postać na starcie po sprawdzeniu), wszystkie błędne pola mają `data-wrong`, poprawianie przechodzi po błędnych; Wykonaj bez zmian.

**Contract**: atrybut `data-wrong` na polach; `data-walking` tylko w Wykonaj.

#### 2. Cienie i Zegar

**File**: `tests/e2e/shadows-on-screen.spec.ts`, `tests/e2e/clock-on-screen.spec.ts`

**Intent**: Gumka wyłączona na starcie, wybieralna po pierwszej linii, odłożona po usunięciu ostatniej.

**Contract**: przycisk „Gumka”: `disabled`, `aria-pressed`.

### Success Criteria:

#### Automated Verification:

- E2E: `npx playwright test coding-on-screen shadows-on-screen clock-on-screen --project=chromium`

---

## Phase 3: PRD i glosariusz

### Overview

Zapisać regułę obowiązującą (bez historii).

### Changes Required:

#### 1. PRD

**File**: `context/foundation/prd.md`

**Intent**: US-48, US-49 (gumka) i US-50 oraz „Karty na ekranie” (sprawdzenie Zapisz); przy zmianie reguły przepisać regułę, dopisać „(decyzja 2026-12-18, GitHub 659)”.

**Contract**: sekcje znalezione przez Grep `^### US-48`, `^### US-50`, `^### Karty na ekranie`.

#### 2. Glosariusz

**File**: `context/domain/glossary.md`

**Intent**: „Przejście postaci” tylko w Wykonaj; nowy wiersz „Błędne pole (kodowania)”; gumka bez linii.

**Contract**: tabela „Karty na ekranie”.

### Success Criteria:

#### Automated Verification:

- Formatowanie: `npx prettier --check context/domain/glossary.md context/foundation/prd.md`

#### Manual Verification:

- PRD i glosariusz nie mówią już, że postać idzie po polach w Zapisz

---

## Testing Strategy

### Unit Tests:

- `src/lib/connect-play`, `shadows`, `clock`: gumka bez linii, odłożenie po ostatniej.
- `src/lib/coding/play.test.ts`: wszystkie błędne pola, zachowanie znaczników po poprawce, przejście po błędnych polach.

### Manual Testing Steps:

1. Cienie: wejść, sprawdzić gumkę; narysować i usunąć linię.
2. Kodowanie Zapisz: wpisać kilka błędnych strzałek, ✓, poprawiać strzałkami.

## References

- GitHub: https://github.com/drpc1/printo-kids/issues/659
- Poprzednia zmiana: `context/changes/coding-on-screen/plan.md`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Reguły i widoki (już w drzewie roboczym)

#### Automated

- [x] 1.1 Testy jednostkowe: `npm test`
- [x] 1.2 Lint: `npm run lint`
- [x] 1.3 Typy: `npx astro check`

#### Manual

- [ ] 1.4 Cienie: gumka nieaktywna bez linii, po usunięciu ostatniej linii odłożona
- [ ] 1.5 Kodowanie Zapisz: po złym ✓ postać stoi, wszystkie błędne pola w ramce, pierwsze zaznaczone

### Phase 2: Testy e2e

#### Automated

- [x] 2.1 E2E: `npx playwright test coding-on-screen shadows-on-screen clock-on-screen --project=chromium`

### Phase 3: PRD i glosariusz

#### Automated

- [x] 3.1 Formatowanie: `npx prettier --check context/domain/glossary.md context/foundation/prd.md`

#### Manual

- [x] 3.2 PRD i glosariusz nie mówią już, że postać idzie po polach w Zapisz
