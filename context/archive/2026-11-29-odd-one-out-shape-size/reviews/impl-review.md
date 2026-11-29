<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: odd-one-out-shape-size

- **Scope**: Full change (jedna faza)
- **Reviewed phases**: 1
- **Date**: 2026-11-28
- **Verdict**: APPROVED
- **Findings**: 0 critical, 0 warnings, 1 observation

Przegląd własny: zmiana tylko w src/lib/odd-one-out (layout.ts, test), OddOneOutPicture.tsx i skrypcie miniatur; sudoku/shapes.ts bez zmian; npm test 2112/2113 (1 pominięty), lint, depcruise, astro check, e2e odd-one-out 11/11.

### F1 - scripts/build-thumbnails.mjs kończy się błędem w miniaturze „Od najmniejszego”

- **Severity**: OBSERVATION
- **Impact**: LOW
- **Dimension**: Scope Discipline
- **Location**: scripts/build-thumbnails.mjs:1083
- **Detail**: `sudokuShapePath` dostaje nieznany kształt (rysunek z „Cieni” jako obrazek rzędu, od #500). Błąd był przed tą zmianą; miniatura „Który nie pasuje” generuje się wcześniej i jest odświeżona.
- **Fix**: Osobna poprawka skryptu w karcie „Od najmniejszego”.
- **Decision**: ACCEPTED (poza zakresem)
