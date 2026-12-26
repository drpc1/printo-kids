<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Zegar w trybie Odczytaj na ekranie

- **Plan**: context/changes/clock-read-on-screen/plan.md
- **Scope**: Phase 2 of 3
- **Reviewed phases**: 2
- **Date**: 2026-12-26
- **Verdict**: APPROVED
- **Findings**: 0 critical, 2 warnings, 2 observations

Przegląd zrobiła ta sama sesja, która pisała kod, bez osobnych agentów, więc to nie jest niezależna ocena.

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | WARNING |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

## Sprawdzone kryteria

- `npm test`: 3011 zielonych, 0 błędów, 1 pominięty.
- `npm run lint`: 0 błędów, 1 ostrzeżenie w `context/archive/` sprzed tej zmiany. `npx astro check`, `npm run depcruise` i `npm run build`: bez błędów.
- E2E na `chromium`, `phone-360`, `pixel-7` i `tablet-768`: nowa gra i strony angielskie 165 zielonych, regresja z planu 500 zielonych. Pominięte testy są przypisane do innego projektu.
- Celowe psucie kodu: 5 zmian (powrót fokusu, rozmiar „Nowa karta”, zdanie głośnika, pora dnia bez „24 h”, przycisk w Dorysuj) i każda daje czerwony test.

## Plan a kod

| Punkt planu              | Gdzie w kodzie                                                | Stan   |
| ------------------------ | ------------------------------------------------------------- | ------ |
| 1. Plansza               | `ClockReadPlayBoard.tsx`                                      | zgodne |
| 2. Widok gry             | `ClockReadPlay.tsx`                                           | zgodne |
| 3. Wpięcie na stronie    | `ClockGenerator.tsx`, `phone-layout.spec.ts`                  | zgodne |
| 4. Teksty                | `play.ts`, `pages.ts` w `pl` i `en`, `translation-review.mjs` | zgodne |
| 5. Testy zdania głośnika | `screen-instructions.test.ts`, `play-speaker`, `english-play` | zgodne |
| 6. E2E przepływu         | `clock-read-on-screen.spec.ts`, `clock-on-screen.spec.ts`     | zgodne |
| 7. E2E układu            | `clock-read-on-screen-layout.spec.ts`                         | zgodne |
| Poza planem: `PlayShell` | nowa opcjonalna właściwość `nextClassName`                    | F3     |

## Findings

### F1 — Klawiatura komputera milkła po złym sprawdzeniu myszą

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/components/ClockReadPlay.tsx (akcja ✓)
- **Detail**: Po złym sprawdzeniu ✓ gaśnie. Fokus zostawał na wyłączonym przycisku i cyfry z klawiatury nie docierały do widoku. Wykrył to test przepływu.
- **Fix**: Widok zabiera fokus z powrotem przy naciśnięciu ✓.
- **Decision**: FIXED

### F2 — Test układu padał średnio raz na 20 przebiegów

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: tests/e2e/clock-read-on-screen-layout.spec.ts (`expectFits`)
- **Detail**: Układ był dobry. Około 300 osobnych asercji zajmowało blisko 4 s z 5 s limitu, a zajęty komputer dokładał resztę.
- **Fix**: Jedno zapytanie o wymiary każdej grupy elementów i jedna asercja na liście usterek, z tymi samymi warunkami. Limit bez zmian. Po poprawce 40 z 40 przebiegów jest zielonych.
- **Decision**: FIXED

### F3 — `nextClassName` w `PlayShell` nie było w planie

- **Severity**: 🔵 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Scope Discipline
- **Location**: src/components/PlayShell.tsx
- **Detail**: Na niskim ekranie w poziomie ✓ jest mniejsze niż wspólne 80 px. „Nowa karta” staje w tym samym miejscu, więc bez tej właściwości wychodziłaby poza ekran. Inne gry jej nie podają i wyglądają jak dotąd.
- **Fix**: Zostaje, bo zmiana jest opcjonalna i mała.
- **Decision**: ACCEPTED

### F4 — Małe tarcze poniżej 52 px na bardzo niskich telefonach w poziomie

- **Severity**: 🔵 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/components/ClockReadPlayBoard.tsx (`SIZES`)
- **Detail**: Rozmiary z planu (780×360, 740×310, 360×640) trzymają 52 px. Na ekranach rzędu 667×331 i 568×320 mała tarcza jest trochę mniejsza, bo dwie kolumny zabrałyby miejsce dużej tarczy.
- **Fix**: Bez zmian. Duża tarcza jest ważniejsza, a dalej prowadzi też klawisz „gotowe”.
- **Decision**: ACCEPTED

## Czego nie sprawdzono

Gra nie była sprawdzona na prawdziwym telefonie, w Safari ani z dzieckiem. Kryteria 2.5–2.7 są obejrzane tylko w przeglądarce o rozmiarze telefonu, a 2.8 sprawdza tylko test z udawanym głosem, więc zostają nieodhaczone.
