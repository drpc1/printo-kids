<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Kształty na karcie labiryntu

- **Plan**: context/archive/2026-12-31-maze-shapes/plan.md
- **Scope**: Phase 1 of 4 (commit d12ef0b6)
- **Reviewed phases**: 1
- **Date**: 2026-12-31
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warning, 4 observations

Przegląd zrobiła ta sama sesja, która napisała kod, bez osobnych agentów. To słabsze sprawdzenie niż świeże oko.

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | WARNING |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

## Sprawdzone komendy

- `npm test`: 3927 zielonych, 0 czerwonych, 1 pominięty
- `npm run lint`: 0 błędów (jedno zbędne rzutowanie w teście poprawione, potem `eslint` na zmienionych plikach i `lint-staged` przy commicie)
- `npm run depcruise`: bez naruszeń
- `npx astro check`: 0 błędów
- `npm run build`: przeszedł
- E2E poza kryteriami fazy: 13 speców z `/maze` i profilem na `chromium` i `phone-360` (port 4377): 244 zielone, 126 pominiętych, 0 czerwonych. Pozostałe spece i projekty sprawdzi CI.

Celowe zepsucie kodu, za każdym razem czerwone testy: węższe wcięcie Serca, brak tolerancji przy wspólnym boku, brak kodu `shape`, brak kontroli drugiej drogi, wybór najgorszej karty, wszystkie kształty na Poziomie 1, stary `level` kasujący kształt.

`generate.test.ts` i `layout.test.ts` są bez zmian, a w `walls.test.ts` zmienił się tylko typ ustawień. Osobny test sprawdza, że silnik daje te same Kwadraty co `generateMaze` z tym samym ziarnem.

Punkt ręczny 1.11 (wydruk makiety) użytkowniczka odłożyła, a 1.12 (zapis w PRD) czeka na jej ocenę.

## Findings

### F1 — Serce ma szersze wcięcie niż w makiecie

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/lib/maze/cell-grid.ts (`heart`)
- **Detail**: Plan każe brać wzory z makiety i jednocześnie wymaga wcięcia co najmniej 36 mm. Makieta mierzyła 36 mm między środkami pól, więc wolne miejsce było węższe, a na Poziomach 3, 4 i 6 ściany wchodziły w kwadrat 30 mm na postać. Kod liczy 36 mm między ścianami. Serce ma przez to trochę mniej pól przy wcięciu niż na makiecie.
- **Fix**: Zostawić regułę 36 mm; test pilnuje jej na każdym poziomie. Wygląd ocenić na podglądach fazy 2.
- **Decision**: FIXED (w commicie d12ef0b6)

### F2 — Plaster miodu na Poziomie 6 ma o 2 rzędy więcej niż w makiecie

- **Severity**: 👁️ OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/lib/maze/cell-grid.ts (`FIELD_HEIGHT`)
- **Detail**: Makieta miała alejkę zaokrągloną do 12,6 mm. Dokładna szerokość (12,67 mm) dałaby na Poziomie 4 dwa rzędy mniej, więc pole ma 235 mm wysokości zamiast 233. Na Poziomie 6 mieszczą się przez to dwa rzędy więcej (1169 pól zamiast 1112, droga około 440 zamiast 413). Labirynt ma najwyżej 234,5 mm.
- **Fix**: W fazie 2 sprawdzić w teście układu, że znak, labirynt i „Meta” mieszczą się na stronie. Z rachunku zostaje około 10 mm u góry i u dołu.
- **Decision**: FIXED (faza 2)

### F3 — Nazwy i opisy kształtów weszły do słowników już teraz

- **Severity**: 👁️ OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Scope Discipline
- **Location**: src/i18n/messages/\*/levels.ts (`mazeShape.*`)
- **Detail**: Plan wpisuje teksty do fazy 3, ale `MAZE_SHAPES` z fazy 1 ma `labelKey` i `descriptionKey`, a klucz bez tekstu się nie kompiluje. Teksty są w sześciu językach, a strona ich jeszcze nie pokazuje. Nie ma ich w plikach `translation-review.md`.
- **Fix**: W fazie 3 przejrzeć tłumaczenia razem z `bar.shape` i dopisać je do plików przeglądu.
- **Decision**: FIXED (faza 3: teksty przejrzane i dopisane do arkuszy en, de i es; skrypt arkusza zna klucze `mazeShape.*`)

### F4 — Ręcznie wpisany kształt daje pustą kartkę

- **Severity**: 👁️ OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/components/WorksheetGenerator.tsx (właściwość `sheet`)
- **Detail**: Do fazy 2 strona rysuje tylko Kwadraty. Gdyby ktoś wpisał `shape` do pamięci przeglądarki, Generuj nie pokazałby rysunku. Strona sama nigdzie nie ustawia innego kształtu.
- **Fix**: Faza 2 podłącza rysunek w tym samym miejscu.
- **Decision**: FIXED (faza 2)

### F5 — Nowe pliki nie są jeszcze w zakresie Strykera

- **Severity**: 👁️ OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: stryker/maze.config.json
- **Detail**: Zakres `maze` nie obejmuje `shapes.ts`, `cell-grid.ts` i `shaped.ts` ani ich testów.
- **Fix**: Dodać je w fazie 4, zgodnie z planem.
- **Decision**: FIXED (faza 4, `stryker/maze.config.json`; wyniki w `reviews/stryker-results.md`)
