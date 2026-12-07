<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Karta „Cienie” na ekranie (S-65)

- **Plan**: context/changes/shadows-on-screen/plan.md
- **Scope**: Phase 2 of 3
- **Reviewed phases**: 2
- **Date**: 2026-12-06
- **Verdict**: APPROVED
- **Findings**: 0 critical, 0 warnings, 2 observations

Przegląd w głównym kontekście (bez agentów): diff fazy 2 (33d99516) to 4 pliki kodu i plan, wszystkie z planu. Bramki: `npm test` 2302/2302, lint bez błędów, `npx astro check` 0 błędów, depcruise czysty (także po scaleniu `main`); build w e2e (`npm run build && npm run preview`); E2E 21/21 na `chromium` (7 nowych testów „Cieni”, regresja „Który nie pasuje” i sudoku). Break-check: zła kreska w `--primary` zamiast `--destructive` → test złego sprawdzenia czerwony, plik przywrócony. Przepływ w przeglądarce (375 × 812, 4 pary): pole stuknięcia 148 × 103 px, bordowe złe kreski, pochwała i „Nowa karta”, konsola bez błędów. Ręczne 2.3 (telefon) użytkowniczka sprawdzi na stagingu po scaleniu.

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | WARNING |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | WARNING |
| Success Criteria    | PASS    |

## Findings

### F1 — Widok czyta stan funkcją aktualizującą, inaczej niż `OddOneOutPlay`

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: src/components/ShadowsPlay.tsx:88, :109, :118
- **Detail**: `OddOneOutPlay` liczy nowy stan z `playState` z ostatniego renderu; dwa zdarzenia szybsze niż render czytają ten sam stary stan i pierwsze przepada. W „Cieniach” kreska to dwa stuknięcia, więc w przeglądarce (zdarzenia wysłane skryptem) kreski nie powstawały; `ShadowsPlay` używa `setState((current) => …)`. Palcem dziecko nie stuka szybciej niż render, więc w innych kartach to nie jest błąd widoczny dla dziecka.
- **Fix**: Zostawić w „Cieniach”; wyrównanie innych widoków gry to osobna, drobna zmiana poza S-65.
- **Decision**: ACCEPTED (zostaje; inne karty poza zakresem)

### F2 — E2E „Drukuj działa po wyjściu” sprawdza tylko aktywny przycisk

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Scope Discipline
- **Location**: tests/e2e/shadows-on-screen.spec.ts (test „leaving”)
- **Detail**: Kontrakt planu mówi „Drukuj działa po wyjściu”; test sprawdza, że Drukuj jest aktywny po wyjściu, a osobny test, że widok gry się nie drukuje, a karta tak. Sam druk karty „Cienie” sprawdzają `shadows.spec.ts` i `shadows-reprint.spec.ts`.
- **Fix**: Bez zmian; pokrycie druku jest w specach karty.
- **Decision**: ACCEPTED
