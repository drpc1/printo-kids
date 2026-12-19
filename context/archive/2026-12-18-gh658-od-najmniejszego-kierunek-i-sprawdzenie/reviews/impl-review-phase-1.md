<!-- IMPL-REVIEW-REPORT -->
# Implementation Review: Od najmniejszego na ekranie: kierunek i ✓ (GitHub 658)

- **Plan**: context/changes/gh658-od-najmniejszego-kierunek-i-sprawdzenie/plan.md
- **Scope**: Phase 1 of 4
- **Reviewed phases**: 1
- **Date**: 2026-12-19
- **Verdict**: APPROVED (po poprawce F1)
- **Findings**: 0 critical, 1 warning, 0 observations

## Verdicts

| Dimension | Verdict |
|-----------|---------|
| Plan Adherence | PASS |
| Scope Discipline | WARNING |
| Safety & Quality | PASS |
| Architecture | PASS |
| Pattern Consistency | PASS |
| Success Criteria | PASS |

## Findings

### F1 — Test e2e „✓ waits until every row was moved” łamał się po zmianie reguły

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Scope Discipline
- **Location**: tests/e2e/size-order-on-screen.spec.ts:224-243, 305
- **Detail**: Plan odkładał aktualizację e2e do fazy 4, ale faza 1 zmienia regułę ✓ (`moved.some`), więc oczekiwanie `toBeDisabled` po ruchu we wszystkich rzędzach poza ostatnim kończyło się błędem w jobie `e2e`. PR fazy 1 nie mógłby przejść CI.
- **Fix**: Przenieść do fazy 1 minimalną zmianę tego testu (nazwa, `toBeEnabled`, komentarze); nowe testy znaku i dłoni zostają w fazie 4.
- **Decision**: FIXED (zmiana w tym samym PR; `npx playwright test size-order-on-screen --project=chromium`: 13 przeszło, 3 pominięte)

## Success criteria

- `node --test src/lib/size-order/play.test.ts`: 30/30
- `npm test`: 2568 z 2569, 0 błędów; `npx astro check`: 0 błędów; ESLint i Prettier czyste
- Test sprawdzający regułę po zamianie na `every` poszedł na czerwono (2 testy), plik przywrócony
- Ręczne 1.4 i 1.5: oczekują na sprawdzenie po merge'u (zgodnie z decyzją użytkowniczki)
