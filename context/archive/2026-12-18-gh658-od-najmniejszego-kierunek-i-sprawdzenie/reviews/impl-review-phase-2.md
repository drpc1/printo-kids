<!-- IMPL-REVIEW-REPORT -->
# Implementation Review: Od najmniejszego na ekranie: kierunek i ✓ (GitHub 658)

- **Plan**: context/changes/gh658-od-najmniejszego-kierunek-i-sprawdzenie/plan.md
- **Scope**: Phase 2 of 4
- **Reviewed phases**: 2
- **Date**: 2026-12-19
- **Verdict**: APPROVED
- **Findings**: 0 critical, 0 warnings, 1 observation

## Verdicts

| Dimension | Verdict |
|-----------|---------|
| Plan Adherence | PASS |
| Scope Discipline | PASS |
| Safety & Quality | PASS |
| Architecture | PASS |
| Pattern Consistency | PASS |
| Success Criteria | PASS |

## Findings

### F1 — Niestabilny test układu „phone-360 w poziomie, łatwy”

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: tests/e2e/size-order-on-screen-layout.spec.ts:78
- **Detail**: Dolna krawędź ramki rzędu 3 (obwiednia zawiera obrazek poza komórką) czasem wychodzi o ułamek piksela poza okno (`inside` z tolerancją 0,5 px). Na kodzie bez zmiany fazy 2: 2 błędy na 50 uruchomień; ze zmianą: 2 na 40. Zależy od wylosowanej karty, nie od tej fazy.
- **Fix**: Osobne zgłoszenie: poznać obrazek, którego obrys wychodzi poza komórkę, albo poszerzyć tolerancję testu.
- **Decision**: SKIPPED (poza zakresem fazy 2)

## Zgodność z planem

- Pas znaku (`GUTTER`), trzy kropki rosnące na linii dolnej, `aria-hidden`, `pointerEvents="none"`, kolor `var(--muted-foreground)`, `sizeOrderBoardAspect` i `viewBox` uwzględniają pas, `CELL` i pola obrazków bez zmian, `data-direction-mark` gotowy dla e2e fazy 4.
- Układ: pola ≥ 56 px na wszystkich projektach (poza opisaną wyżej niestabilnością).

## Success criteria

- `npx playwright test size-order-on-screen`: 24 przeszło, 1 niestabilny test z F1; `npm run lint` 0 błędów; `npx astro check` 0 błędów; `npm run depcruise` bez naruszeń
- Ręczne 2.3 i 2.4: oczekują na sprawdzenie po merge'u na stagingu
