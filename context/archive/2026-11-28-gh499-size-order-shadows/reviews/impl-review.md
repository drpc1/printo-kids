<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Od najmniejszego: rysunki z katalogu Cienie (GitHub 499)

- **Plan**: context/changes/gh499-size-order-shadows/plan.md
- **Scope**: Full plan
- **Reviewed phases**: 1, 2
- **Date**: 2026-11-28
- **Verdict**: APPROVED
- **Findings**: 0 critical, 2 warnings (both fixed), 1 observation

## Verdicts

| Dimension           | Verdict                                                                                                                                                  |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Plan Adherence      | PASS                                                                                                                                                     |
| Scope Discipline    | PASS (ShadowPicture.tsx wyciągnięty z ShadowsSheet bez zmiany zachowania; e2e size-order dostosowane)                                                    |
| Safety & Quality    | PASS                                                                                                                                                     |
| Architecture        | PASS (depcruise czysty; drawings.ts ma własny typ obwiedni, bez cyklu z layout.ts)                                                                       |
| Pattern Consistency | PASS                                                                                                                                                     |
| Success Criteria    | PASS (npm test 2098 ok, eslint czysty poza wcześniejszymi błędami middleware.ts bez typów astro, astro check 0 błędów, depcruise ok, e2e chromium 42/42) |

## Findings

### F1 — Brak wczytania rastrów przed Drukuj

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW
- **Dimension**: Safety & Quality
- **Location**: src/components/SizeOrderGenerator.tsx
- **Detail**: Cienie ładują obrazy karty z wyprzedzeniem; rastrowy rysunek w „Od najmniejszego” mógłby się nie zdążyć załadować przed drukiem.
- **Fix**: Ten sam efekt z `new Image().src` dla obu plików rysunków karty.
- **Decision**: FIXED

### F2 — Archiwalny preview.mts nie przechodzi `astro check`

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW
- **Dimension**: Success Criteria
- **Location**: context/archive/2026-11-18-size-order-card/preview.mts:113
- **Detail**: Nowy rodzaj `drawing` zawęża `else` do `string` zamiast `SudokuShapeId`; CI uruchamia `astro check`.
- **Fix**: `else if (row.picture.kind === "shape")`.
- **Decision**: FIXED

### F3 — Obwiednia z maski 64×64

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW
- **Dimension**: Safety & Quality
- **Location**: src/lib/size-order/drawings.ts
- **Detail**: Dokładność ok. 1,6% pudełka (≈0,4 mm przy 24 mm); kontur wektora wystaje o ułamek mm. Margines 10 mm i test układu to pokrywają.
- **Fix**: Brak; czytelność w 24 mm potwierdza wydruk autorki (Open Questions 19).
- **Decision**: ACCEPTED
