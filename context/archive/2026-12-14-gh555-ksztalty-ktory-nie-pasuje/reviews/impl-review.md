<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Więcej kształtów w regule kształtu „Który nie pasuje”

- **Plan**: context/changes/gh555-ksztalty-ktory-nie-pasuje/plan.md
- **Scope**: Full plan
- **Reviewed phases**: 1, 2
- **Date**: 2026-12-14
- **Verdict**: APPROVED
- **Findings**: 0 critical, 0 warnings, 2 observations

Przegląd zrobiony bez agentów równoległych (zmiana ma 6 plików kodu); plan nie ma sekcji Progress, więc fazy to „Faza 1: makieta” i „Faza 2: wdrożenie”.

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | WARNING |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

Success Criteria: `npm test` 2381 z 2382 zielone (1 pominięty), `npm run lint` 0 błędów, `npx astro check` 0 błędów, `npm run depcruise` bez naruszeń.

## Findings

### F1 — Księżyc zmieniony we wspólnym kształcie sudoku

- **Severity**: ⚠️ OBSERVATION
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Scope Discipline
- **Location**: src/lib/sudoku/shapes.ts (moon)
- **Detail**: Plan zakładał użycie istniejących kształtów; na prośbę użytkowniczki księżyc przerobiono na sierp z dwóch okręgów (wariant G), więc zmienia się też w sudoku 9×9 i „Od najmniejszego”. Decyzja jest w change.md. Zmiany nie obejrzano w widoku sudoku i „Od najmniejszego” na wydruku ani w przeglądarce; testy (obwiednia, ścieżka zamknięta, punkty w kwadracie) przechodzą.
- **Fix**: Obejrzeć księżyc na sudoku 9×9 i „Od najmniejszego” na stagingu przy checklistcie wydania.
- **Decision**: ACCEPTED (do sprawdzenia na stagingu)

### F2 — Brak wpisu knownBad dla pary kwadrat + romb

- **Severity**: ⚠️ OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: src/lib/odd-one-out/engine.ts
- **Detail**: Nowy problem `confusable-shapes` jest pinowany testem w `rules.test.ts` i testem generatora, ale nie ma go wśród `CardSpec.knownBad`.
- **Fix**: Dopisać wiersz z kwadratem i rombem do `knownBad` z `expectedCode: "confusable-shapes"`.
- **Decision**: FIXED (knownBad w engine.ts)
