<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: „Policz” (S-79)

- **Plan**: context/changes/count-card/plan.md
- **Scope**: Phase 1 of 3
- **Reviewed phases**: 1
- **Date**: 2026-12-27
- **Verdict**: NEEDS ATTENTION
- **Findings**: 0 critical, 1 warning, 1 observation

Przegląd zrobiła ta sama sesja, która pisała kod, bez dwóch subagentów ze skilla (nie było prośby o subagentów).

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | WARNING |

## Sprawdzone komendy

- `npm test`: przechodzi.
- `npm run depcruise`: przechodzi.
- `npm run lint`, `npx astro check`, `npm run build`: nie uruchomiły się lokalnie. Zasady kontroli aplikacji Windows (błąd 4551) blokują `@astrojs/compiler-binding-win32-x64-msvc`. Zastępczo: ESLint zmienionych plików bez wtyczek Astro i Prettiera (czysto), `tsc --noEmit` (błędy tylko w `src/middleware.ts`, typy wirtualne Astro). Pełny wynik daje CI na PR.
- Po przeglądzie: CI na PR drpc1/printo-kids#779 przeszło (pełny lint, `astro check`, build), a użytkowniczka zaakceptowała podgląd (1.3).

## Findings

### F1 — Pola poziomów nie były powiązane testem z geometrią strony

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/lib/count/levels.ts
- **Detail**: `field` (98 i 118 × 52,75, 180 × 175) powtarza to, co wynika z `COUNT_SHEET`. `layoutCountSheet` sprawdza tylko margines strony, więc po zmianie ramki w fazie 3 obrazki mogłyby wyjść poza nią bez błędu.
- **Fix**: Test w `layout.test.ts` porównujący pola z geometrią.
- **Decision**: FIXED

### F2 — Losowanie z ziarnem dla testów leży w module produkcyjnym

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: src/lib/count/test-random.ts
- **Detail**: Inne karty powtarzają `seeded` w testach; tu jest jeden plik dla czterech testów i podglądu. Nie trafia do bundla, bo nie importuje go kod aplikacji.
- **Fix**: Zostawić.
- **Decision**: ACCEPTED
