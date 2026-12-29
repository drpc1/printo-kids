<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Nowe rysunki w trzech kartach

- **Plan**: context/changes/redraw-flat-pictures/plan.md
- **Scope**: Phase 2 of 2
- **Reviewed phases**: 2
- **Date**: 2026-12-29
- **Verdict**: APPROVED
- **Findings**: 0 critical 0 warnings 2 observations

Przegląd inline, bez subagentów.

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

`npm test` 3790 pass, 0 fail; lint 0 błędów (1 stare ostrzeżenie w archiwum); depcruise czysty;
`astro check` 0 błędów; build OK; e2e kart count, count-on-screen, odd-one-out, size-order
i shadows: 252 pass, 192 pominięte przez projekty. Deliberate-break: płaskie rysunki wpuszczone
do katalogu kart dały 2 czerwone testy. Kartki obejrzane (`karty.png`, `karty-poziom-trudny.png`).
`shadows/families.ts`, `card.ts`, `generate.ts` i `public/shadows/` bez zmian.

## Findings

### F1 — categories.ts i bounds.ts przeniesione z shadows/ do drawings/

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW
- **Dimension**: Plan Adherence
- **Location**: src/lib/drawings/
- **Detail**: Używają ich tylko trzy karty. Dwa historyczne skrypty w count-shadow-pictures dostały `@ts-nocheck`.
- **Fix**: Zostawić.
- **Decision**: ACCEPTED

### F2 — pictureBounds nie dodaje już konturu wektorów

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW
- **Dimension**: Safety & Quality
- **Location**: src/lib/count/card.ts
- **Detail**: Trzy karty mają tylko obrazki PNG, więc poprawka dla wektorów była martwa; test katalogu pilnuje, że każdy rysunek to obrazek.
- **Fix**: Zostawić.
- **Decision**: ACCEPTED
