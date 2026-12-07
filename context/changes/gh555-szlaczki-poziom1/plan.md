# Szlaczki Poziom 1: większa pula wzorów — plan wdrożenia

## Overview

Pula wzorów Poziomu 1 karty Szlaczki ma 5 wzorów (linia prosta, fala, zygzak, górki, miseczki), a karta ma 4 rzędy bez powtórzeń wzoru, więc kolejne karty są prawie takie same (GitHub 555, punkt C). Rozszerzamy pulę do 11: 5 obecnych plus 6 wybranych na makiecie: `pointed`, `waveFlat`, `arcFlat`, `saw` (gotowe w `patterns.ts`) oraz `fin` i `bell` (nowe). Wzory wybiera użytkowniczka na podglądach PNG przed kodem.

## Current State Analysis

- Poziom 1: `pool` z 5 wzorami, 4 rzędy, krok 40–52 mm, wysokość/krok 0,2–0,42, `maxHeight` 20 mm, tryb `dots` (`src/lib/pattern-lines/levels.ts:45-60`).
- Generator losuje wzory z puli przez `shuffled` bez powtórzeń, dopóki pula starcza (`src/lib/pattern-lines/generate.ts:50-60`). Pula większa niż liczba rzędów daje więcej zestawów bez zmiany generatora.
- `patterns.ts` ma 29 wzorów (`PATTERNS`). Poziom 2 używa m.in. `arcFlat`, `waveFlat`, `trapez`, `saw`, `pointed`; `zigFlat` jest tylko na Poziomie 3.
- Testy już obejmują każdy wzór każdej puli: kształt jednostki (`patterns.test.ts`), znane id, brak powtórzeń i pula ≥ liczba rzędów (`levels.test.ts:57-67`), 400 losowań z regułami kropek i brakiem skrzyżowań w trybie `dots` (`generate.test.ts:100-126`).
- PRD, „Karta szlaczków”: tabela poziomów podaje pulę Poziomu 1 słowami; Poziom 1 ma „proste wzory”, ścieżka kropek się nie krzyżuje.

## Desired End State

Pula Poziomu 1 ma 11 wzorów (5 obecnych + 6 zaakceptowanych), a PRD i testy to odzwierciedlają. Każdy nowy wzór przechodzi reguły kropek na parametrach Poziomu 1 i jest czytelny dla 3–4 lat na zaakceptowanym podglądzie. Z 11 wzorów po 4 daje ponad 7900 uporządkowanych zestawów (było 120).

### Key Discoveries:

- `src/lib/pattern-lines/levels.ts:45-60` — zmiana puli to zmiana jednej tablicy, bez dotykania silnika.
- `src/lib/pattern-lines/generate.test.ts:100-126` — każdy wzór puli jest już testowany na 400 losowaniach, więc nowy wzór z błędną geometrią wywali test.
- `src/lib/pattern-lines/patterns.ts:152-158` — `PatternDef` ma `sharp`, `span`, `fixedRatio`, `count`: wzory dopasowują się do poziomu bez nowych pól.
- `context/archive/2026-11-09-pattern-lines-card/mockup-v6.mts` — działająca makieta kart szlaczków (SVG) do wzorowania podglądów.

## What We're NOT Doing

- Wzorów z kątami prostymi (`stairs`, `bricks`, `pipes`, `house`, `tunnel`), pętli i spiral na Poziomie 1 (decyzja użytkowniczki).
- Zmian Poziomów 2–4, trybów, liczby rzędów, kroku i wysokości Poziomu 1 ani generatora.
- Pozostałych punktów #555 (A, B, D) w tej zmianie.
- Czytania arkuszy Gemini z Pobranych jako źródła: nowe wzory rysujemy z opisu, a arkusz może być punktem odniesienia, jeśli użytkowniczka go wskaże.

## Implementation Approach

Makieta przed kodem. Skrypt poza produktem renderuje kandydatów na parametrach Poziomu 1 (krok 40–52 mm, ratio 0,2–0,42) w pliku PNG; użytkowniczka wybiera wzory z kandydatów. Dopiero wybrane wchodzą do kodu: nowe jednostki w `patterns.ts`, 11 id w `pool`, zaktualizowane testy i PRD.

## Decyzje w trakcie

- Źródło nowych wzorów: gotowe z `patterns.ts` + kilka nowych (decyzja użytkowniczki).
- Wielkość puli: miało być 10; po makiecie użytkowniczka wybrała 6 wzorów (`fin`, `bell`, `pointed`, `waveFlat`, `arcFlat`, `saw`), więc pula ma 11. `saw` ma pionowe spadki; zostaje z wyboru użytkowniczki mimo reguły „bez kątów prostych”, która dotyczy pozostałych wzorów.
- Wykluczone z Poziomu 1: wzory z kątami prostymi i pętle (decyzja użytkowniczki).

## Faza 1: Makieta

### Overview

Kandydaci do puli Poziomu 1 jako podglądy PNG i wybór 5 przez użytkowniczkę.

### Changes Required:

#### 1. Skrypt podglądu kandydatów

**File**: `context/changes/gh555-szlaczki-poziom1/mockup.mts`, `preview-poziom1.png`

**Intent**: Wyrenderować wiersze kropek dla kandydatów na parametrach Poziomu 1: gotowych spoza puli (`arcFlat`, `waveFlat`, `zigFlat`, `trapez`, `saw`, `pointed`) i 3–4 nowych narysowanych z gładkich łuków i skosów. Obok obecne 5 jako odniesienie.

**Contract**: Skrypt używa `composeRow` i `rowGeometry` z `src/lib/pattern-lines` (te same moduły co produkt), liczy skrzyżowania ścieżki i odstępy kropek jak test w `generate.test.ts` i wypisuje wynik reguł dla każdego kandydata. Wzorem układu jest `mockup-v6.mts` z archiwum.

### Success Criteria:

#### Automated Verification:

- Skrypt uruchamia się i zapisuje podgląd PNG bez błędu
- Każdy kandydat przechodzi reguły kropek na 400 losowaniach

#### Manual Verification:

- Użytkowniczka wybrała wzory z podglądu (lub odrzuciła i zażądała zamienników)

**Implementation Note**: Po akceptacji podglądu zatrzymaj się; kod produktu zaczyna się dopiero po wyborze.

---

## Faza 2: Kod

### Overview

Nowe wzory i pula 11 w `levels.ts` oraz testy.

### Changes Required:

#### 1. Nowe wzory

**File**: `src/lib/pattern-lines/patterns.ts`

**Intent**: Dopisać jednostki wzorów (i id do `PatternId`) dla zaakceptowanych wzorów, które nie istnieją jeszcze w `PATTERNS`.

**Contract**: Nowe `PatternDef` z `id`, polską nazwą, `unit` od x 0 do 1 w granicach y 0–1, w razie potrzeby `sharp`/`span`; zgodne z istniejącym testem jednostek.

#### 2. Pula Poziomu 1

**File**: `src/lib/pattern-lines/levels.ts`

**Intent**: Rozszerzyć `pool` Poziomu 1 z 5 do 11 id (5 obecnych + 6 zaakceptowanych).

**Contract**: `pool.length === 11`, bez powtórzeń, same znane id.

#### 3. Testy

**File**: `src/lib/pattern-lines/levels.test.ts`, `patterns.test.ts`

**Intent**: Przypiąć pulę Poziomu 1 (11 wzorów, 5 obecnych w niej zostaje, żadnej pętli ani wzoru schodkowego; `saw` jest wyjątkiem wybranym przez użytkowniczkę) i, jeśli dodano nowe wzory, ich kształt.

**Contract**: Istniejące testy puli i 400 losowań obejmują nowe wzory bez zmian.

### Success Criteria:

#### Automated Verification:

- Testy szlaczków przechodzą: `npm test`
- Lint przechodzi: `npm run lint`
- Typy przechodzą: `npx astro check`

#### Manual Verification:

- Wygenerowane karty Poziomu 1 w przeglądarce pokazują nowe wzory czytelnie, w 4 rzędach, na jednej stronie A4

**Implementation Note**: Po automatach zatrzymaj się na potwierdzenie ręczne.

---

## Faza 3: Dokumenty i weryfikacja

### Overview

PRD, pełny pakiet i przegląd.

### Changes Required:

#### 1. PRD

**File**: `context/foundation/prd.md` (sekcja „Karta szlaczków”)

**Intent**: Zaktualizować pulę wzorów Poziomu 1 w tabeli i dopisać regułę „bez kątów prostych i pętli” na tym poziomie; krótkie odniesienie „(decyzja RRRR-MM-DD, GitHub 555)”, bez historii.

**Contract**: Tabela poziomów: Poziom 1 ma 11 wzorów z nazwami jak w kodzie.

#### 2. Weryfikacja

**File**: `context/changes/gh555-szlaczki-poziom1/reviews/impl-review.md`

**Intent**: `/10x-impl-review` przed PR-em oraz pełny pakiet CI lokalnie.

**Contract**: `npm run lint`, `npm run depcruise`, `npm test`, `npx astro check`, `npm run build`, e2e Chromium.

### Success Criteria:

#### Automated Verification:

- Pakiet przechodzi: lint, depcruise, test, astro check, build
- E2E Chromium przechodzi dla szlaczków

#### Manual Verification:

- impl-review ma werdykt APPROVED
- Użytkowniczka potwierdza wydruk próbny Poziomu 1 na stagingu po merge

**Implementation Note**: Push i PR dopiero po zgodzie użytkowniczki; PR nie zamyka #555.

---

## Testing Strategy

### Unit Tests:

- Pula Poziomu 1: 11 wzorów, znane id, bez powtórzeń, 5 obecnych zostaje.
- Nowe wzory: jednostka od x 0 do 1, w granicach.
- 400 losowań na wzór: brak skrzyżowań i poprawne odstępy kropek (istniejący test).

### Manual Testing Steps:

1. Wygenerować kilka kart Poziomu 1 i obejrzeć, czy wzory są różne i czytelne.
2. Wydrukować próbną kartę i ocenić, czy małe dziecko poprowadzi kropki.

## Performance Considerations

Brak: generator losuje z puli i sprawdza reguły jak dotąd; limit 5 s nie jest zagrożony.

## References

- Issue: GitHub 555, punkt C
- Poprzedni plan karty: `context/archive/2026-11-09-pattern-lines-card/`
- Pula i poziomy: `src/lib/pattern-lines/levels.ts:45-60`, wzory: `src/lib/pattern-lines/patterns.ts`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Makieta

#### Automated

- [x] 1.1 Skrypt uruchamia się i zapisuje podgląd PNG bez błędu — 05f695bd
- [x] 1.2 Każdy kandydat przechodzi reguły kropek na 400 losowaniach — 05f695bd

#### Manual

- [x] 1.3 Użytkowniczka wybrała wzory z podglądu — 05f695bd

### Phase 2: Kod

#### Automated

- [x] 2.1 Testy szlaczków przechodzą: `npm test` — 5d7b9454
- [x] 2.2 Lint przechodzi: `npm run lint` — 5d7b9454
- [x] 2.3 Typy przechodzą: `npx astro check` — 5d7b9454

#### Manual

- [x] 2.4 Wygenerowane karty Poziomu 1 pokazują nowe wzory czytelnie, w 4 rzędach, na jednej stronie A4 — 5d7b9454

### Phase 3: Dokumenty i weryfikacja

#### Automated

- [x] 3.1 Pakiet przechodzi: lint, depcruise, test, astro check, build — a33b38e3
- [x] 3.2 E2E Chromium przechodzi dla szlaczków — a33b38e3

#### Manual

- [x] 3.3 impl-review ma werdykt APPROVED — a33b38e3
- [ ] 3.4 Użytkowniczka potwierdza wydruk próbny Poziomu 1 na stagingu po merge
