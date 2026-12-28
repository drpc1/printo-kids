<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: „Policz” z rysunkami z „Cieni”

- **Plan**: context/changes/count-shadow-pictures/plan.md
- **Scope**: Phase 2 of 3 (commit 29c29550)
- **Reviewed phases**: 2
- **Date**: 2026-12-28
- **Verdict**: APPROVED
- **Findings**: 0 critical, 0 warnings, 2 observations

Przegląd zrobiony w kontekście sesji wdrażającej, bez subagentów.

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

`npm run lint`, `npm run depcruise`, `npm test` (0 błędów), `npx astro check` (0 błędów), `npm run build` i e2e „Policz” (56 przeszło, 48 pominiętych jak dotąd, `E2E_PORT=4387`) przeszły. Próba zepsucia: z wyłączoną regułą „to samo” dwa testy jednostkowe są czerwone. Obejrzane: osiem wydruków PDF (po jednej stronie) i gra na 360 × 780, w kolorze i bez.

Odstępstwa od planu:

- Kod reguły „to samo” to `same-thing-twice` (w planie `lookalike-pictures`).
- Obrys rysunku wektorowego powiększony o grubość linii (`pictureBounds`), żeby odstępy i margines liczyły to, co się drukuje.
- Skrypty makiet `count-card/preview.mts` i `count-on-screen/makieta.mts` dostały `@ts-nocheck`: rysują stare ikony i wywracały `astro check`.

## Findings

### F1 — Cień rysunku wektorowego jest jaśniejszy niż cień rastrowy

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/components/ShadowPicture.tsx:5
- **Detail**: Cień wektorowy ma kolor `--foreground` (ciemny brąz), rastrowy jest czarny, więc na jednej karcie bez kolorów np. koszulka wychodzi trochę jaśniej. Tak samo jest dziś w „Cieniach” i „Który nie pasuje”.
- **Fix**: Zostawić; zmiana dotknęłaby trzech kart.
- **Decision**: SKIPPED

### F2 — Wydłużone rysunki są drobne na Poziomie 4

- **Severity**: OBSERVATION
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Plan Adherence
- **Location**: src/lib/count/card.ts (`pictureSize`)
- **Detail**: Wielkość to dłuższy bok, więc delfin albo żółw z `morskie-wydluzone` przy 14 mm ma ok. 5 mm wysokości. Reguła wielkości się nie zmieniła.
- **Fix**: Ocenić na wydruku 1:1 i telefonie (pozycje 3.2 i 3.3).
- **Decision**: PENDING
