# Od najmniejszego na ekranie: kierunek i ✓ (GitHub 658) — plan wdrożenia

## Overview

Widok gry „Od najmniejszego” (US-46) dostaje sygnał bez tekstu, co robić i w którą stronę: znak rosnących kółek przy rzędach oraz animowaną dłoń na starcie, która pokazuje przeciąganie. Bramka ✓ zmienia się z „ruch w każdym rzędzie” na „ruch w dowolnym rzędzie”.

## Current State Analysis

- `SizeOrderPlay.tsx` składa `PlayShell` z planszą, `controls={null}` i ✓; postać pojawia się tylko w pochwale (`PlayShell.tsx:195-217`). Na papierze polecenie mówi postać w dymku albo zwykła linia (`SizeOrderSheet.tsx`, `sizeOrderPlainInstruction`, `sheet.ts:23`).
- `canCheck` w `src/lib/size-order/play.ts:127` wymaga `!solved && dirty && moved.every(Boolean)`. Bramka `moved` przeszła z poprzedniej wersji (stukanie, ✓ po komplecie miejsc; `context/archive/2026-12-04-size-order-on-screen/plan.md:19`) na przeciąganie bez osobnego uzasadnienia.
- `row-already-ordered` (`card.ts:38-60`) gwarantuje, że żaden rząd nie startuje ułożony (rosnąco ani malejąco), więc rząd nietknięty jest zawsze zły.
- PRD: US-46, wiersz 831 („✓ jest aktywny, gdy w każdym rzędzie coś przesunięto…”), tabela „Karty na ekranie” wiersz 1654.
- Testy: `src/lib/size-order/play.test.ts` (m.in. „is off until every row was moved”, wiersz 116), `tests/e2e/size-order-on-screen.spec.ts` (wiersze 224, 305), `tests/e2e/size-order-on-screen-layout.spec.ts`.

## Desired End State

Dziecko otwiera grę, widzi przy każdym rzędzie znak rosnących kółek (małe → duże) i dłoń, która przeciąga najmniejszy obrazek pierwszego rzędu na początek; dłoń znika po pierwszym dotyku planszy. ✓ włącza się po przesunięciu czegokolwiek w dowolnym rzędzie (i zmianie od ostatniego sprawdzenia). Nadal nie ma tekstu w widoku gry.

### Key Discoveries:

- Rząd na starcie jest zawsze zły, więc bramka `moved.every` niczego nie chroni (frame, tabela hipotez).
- Pola obrazków muszą zachować co najmniej 56 px (`size-order-on-screen-layout.spec.ts`); znak kierunku dokłada szerokość, więc zmienia `sizeOrderBoardAspect`.
- Animacje w widokach gry mają `motion-reduce:animate-none` (np. `CodingPlayBoard.tsx:337`).

## What We're NOT Doing

- Nie zmieniamy reguły karty `row-already-ordered` ani druku: rząd ułożony na starcie to osobna decyzja produktowa (US-37).
- Nie dodajemy tekstu ani postaci z dymkiem do widoku gry.
- Nie zmieniamy sprawdzania (`checkPlay`) ani klawiatury.

## Implementation Approach

Najpierw reguła (czysty moduł `play.ts` z testami i PRD), potem dwa elementy widoku w `SizeOrderPlayBoard` (znak, dłoń), na końcu e2e i dokumentacja. Znak kierunku i dłoń są rysowane w SVG planszy, bez nowych zależności i bez kolorów spoza tokenów (`var(--foreground)`, `var(--muted-foreground)`, `var(--ring)`).

## Faza 1: Bramka ✓

### Overview

✓ aktywny po ruchu w którymkolwiek rzędzie.

### Changes Required:

#### 1. Reguła `canCheck`

**File**: `src/lib/size-order/play.ts`

**Intent**: Zamienić `moved.every(Boolean)` na `moved.some(Boolean)`; zaktualizować komentarze modułu i `canCheck`.

**Contract**: `canCheck(state)` = `!solved && dirty && moved.some(Boolean)`. `checkPlay` bez zmian: nietknięte rzędy wychodzą jako złe, bo ich kolejność nie jest odpowiedzią.

#### 2. Testy jednostkowe

**File**: `src/lib/size-order/play.test.ts`

**Intent**: Zastąpić test „is off until every row was moved” testami: wyłączony na starcie, włączony po ruchu w jednym rzędzie, po sprawdzeniu wyłączony do kolejnej zmiany, Enter na nietkniętej planszy nic nie sprawdza, po złym sprawdzeniu nietknięte rzędy są na liście `wrong`.

**Contract**: bez zmian w eksportach.

#### 3. PRD

**File**: `context/foundation/prd.md`

**Intent**: Przepisać regułę ✓ w US-46 (wiersz ok. 831) i kolumnę „kiedy ✓” w tabeli „Karty na ekranie” (wiersz ok. 1654) na „po przesunięciu w którymkolwiek rzędzie”; krótki odnośnik „(decyzja 2026-12-18, GitHub 658)”, bez historii w treści reguły.

**Contract**: dotyczy tylko wierszy US-46 i „Od najmniejszego” w tabeli.

### Success Criteria:

#### Automated Verification:

- Testy reguł przechodzą: `node --test src/lib/size-order/play.test.ts`
- Pełny zestaw: `npm test`
- Lint i typy: `npm run lint` i `npx astro check`

#### Manual Verification:

- W grze ✓ jest szary na starcie i aktywny po przesunięciu jednego obrazka w jednym rzędzie
- Sprawdzenie po jednym ruchu wskazuje złe rzędy, w tym nietknięte

---

## Faza 2: Znak kierunku przy rzędach

### Overview

Statyczny znak „małe → duże” przy każdym rzędzie.

### Changes Required:

#### 1. Znak w planszy

**File**: `src/components/SizeOrderPlayBoard.tsx`

**Intent**: Dodać po lewej stronie każdego rzędu wąski pas z trzema kółkami rosnącej wielkości na wspólnej linii dolnej (to samo „od najmniejszego” co na papierze). Pas nie jest chwytem, nie przechwytuje dotyku i jest `aria-hidden`.

**Contract**: nowa stała szerokości pasa; `viewBox` i `sizeOrderBoardAspect(rowCount, itemCount)` uwzględniają pas; `CELL` i pola obrazków bez zmian (≥ 56 px). Kolory tylko z tokenów (`var(--muted-foreground)`).

### Success Criteria:

#### Automated Verification:

- Układ widoku: `npx playwright test size-order-on-screen-layout` (pola ≥ 56 px, widok bez przewijania, w tym `phone-360` w poziomie)
- Lint i typy: `npm run lint` i `npx astro check`

#### Manual Verification:

- Znak jest czytelny przy każdym poziomie (3, 4, 5 obrazków) na telefonie w pionie i w poziomie
- Znak nie wygląda jak obrazek do przeciągnięcia

---

## Faza 3: Animowana dłoń na starcie

### Overview

Dłoń pokazuje przeciąganie i znika po pierwszym dotyku.

### Changes Required:

#### 1. Dłoń

**File**: `src/components/SizeOrderPlayBoard.tsx` (ewentualnie nowy mały komponent obok, `SizeOrderHint.tsx`)

**Intent**: Na początku gry dłoń (ikona wektorowa) powoli przesuwa najmniejszy obrazek pierwszego rzędu na początek rzędu, w pętli co kilka sekund. Znika po pierwszym `pointerdown` na planszy albo pierwszym klawiszu i nie wraca w tej samej grze. Przy `prefers-reduced-motion` stoi nieruchoma przy pierwszym rzędzie, obok najmniejszego obrazka.

**Contract**: stan „podpowiedź widoczna” trzyma widok (`SizeOrderPlay`) albo plansza; nowa gra (zmiana `cardKey`) włącza ją od nowa. Animacja przez klasy Tailwind z `motion-reduce:animate-none`, bez nowych zależności; `pointer-events-none`, `aria-hidden`.

### Success Criteria:

#### Automated Verification:

- Lint i typy: `npm run lint` i `npx astro check`
- Dependency rules: `npm run depcruise`

#### Manual Verification:

- Dłoń widać od pierwszej sekundy, znika po dotyku i nie zasłania obrazków do przeciągnięcia
- Przy ograniczonym ruchu w systemie dłoń nie jest animowana

---

## Faza 4: Testy e2e i dokumentacja

### Overview

Pokryć zmiany testami przeglądarkowymi i dokumentacją.

### Changes Required:

#### 1. e2e

**File**: `tests/e2e/size-order-on-screen.spec.ts`

**Intent**: Zmienić test „✓ waits until every row was moved” i Enter z wiersza 305 na regułę „po ruchu w jednym rzędzie”; dodać test: znak kierunku jest w każdym rzędzie, dłoń jest na starcie i znika po dotyku, widok nadal nie ma tekstu.

**Contract**: znaczniki `data-direction-mark` (rząd) i `data-drag-hint` (dłoń) do selektorów testu.

#### 2. Słownik i opis

**File**: `context/domain/glossary.md`, `src/lib/cards.ts`

**Intent**: Dopisać w słowniku „Znak kierunku” i „Dłoń podpowiedzi”; jeśli opis karty na stronie „Jak to działa” wspomina o ✓, dostosować do nowej reguły.

**Contract**: bez zmian w typach.

### Success Criteria:

#### Automated Verification:

- e2e karty: `npx playwright test size-order` (ustaw `E2E_PORT` na wolny port)
- Całość: `npm run lint`, `npm run depcruise`, `npm test`, `npx astro check`, `npm run build`

#### Manual Verification:

- Gra „Od najmniejszego” na telefonie: dziecko bez wyjaśnień przeciąga i układa od najmniejszego

---

## Testing Strategy

### Unit Tests:

- `canCheck`: start, ruch w jednym rzędzie, po sprawdzeniu, Enter na nietkniętej planszy
- `checkPlay`: nietknięte rzędy są złe; rozwiązanie wszystkich rzędów rozwiązuje kartę

### Integration Tests:

- e2e: ✓ po ruchu w jednym rzędzie, zły wynik wskazuje wszystkie złe rzędy, dobry wynik chwali; znak i dłoń; brak tekstu; układ i pola ≥ 56 px

### Manual Testing Steps:

1. Otworzyć „Od najmniejszego” → „Rozwiąż na ekranie” na telefonie.
2. Sprawdzić, czy bez wyjaśnień dziecko rozumie ruch i kierunek.
3. Włączyć ograniczenie ruchu w systemie i sprawdzić brak animacji.

## Performance Considerations

Jedna animacja CSS na jednym elemencie, bez pętli w JS; znika po pierwszym dotyku.

## References

- Frame: `context/changes/gh658-od-najmniejszego-kierunek-i-sprawdzenie/frame.md`
- Zgłoszenie: https://github.com/drpc1/printo-kids/issues/658
- Poprzedni plan: `context/archive/2026-12-04-size-order-on-screen/plan.md`
- `src/lib/size-order/play.ts:127`, `src/components/SizeOrderPlayBoard.tsx`, `src/components/SizeOrderPlay.tsx`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Bramka ✓

#### Automated

- [x] 1.1 Testy reguł przechodzą: `node --test src/lib/size-order/play.test.ts` — cd59cbf6
- [x] 1.2 Pełny zestaw: `npm test` — cd59cbf6
- [x] 1.3 Lint i typy: `npm run lint` i `npx astro check` — cd59cbf6

#### Manual

- [x] 1.4 W grze ✓ jest szary na starcie i aktywny po przesunięciu jednego obrazka w jednym rzędzie
- [x] 1.5 Sprawdzenie po jednym ruchu wskazuje złe rzędy, w tym nietknięte

### Phase 2: Znak kierunku przy rzędach

#### Automated

- [x] 2.1 Układ widoku: `npx playwright test size-order-on-screen-layout` — 9cad7e82
- [x] 2.2 Lint i typy: `npm run lint` i `npx astro check` — 9cad7e82

#### Manual

- [x] 2.3 Znak jest czytelny przy każdym poziomie na telefonie w pionie i w poziomie
- [x] 2.4 Znak nie wygląda jak obrazek do przeciągnięcia

### Phase 3: Animowana dłoń na starcie

#### Automated

- [x] 3.1 Lint i typy: `npm run lint` i `npx astro check` — 4844e8ca
- [x] 3.2 Dependency rules: `npm run depcruise` — 4844e8ca

#### Manual

- [x] 3.3 Dłoń widać od pierwszej sekundy, znika po dotyku i nie zasłania obrazków do przeciągnięcia
- [x] 3.4 Przy ograniczonym ruchu w systemie dłoń nie jest animowana

### Phase 4: Testy e2e i dokumentacja

#### Automated

- [x] 4.1 e2e karty: `npx playwright test size-order` (z `E2E_PORT`) — fe66b2f3
- [x] 4.2 Całość: `npm run lint`, `npm run depcruise`, `npm test`, `npx astro check`, `npm run build` — fe66b2f3

#### Manual

- [x] 4.3 Gra „Od najmniejszego” na telefonie: dziecko bez wyjaśnień przeciąga i układa od najmniejszego
