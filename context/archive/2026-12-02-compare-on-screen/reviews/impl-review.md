<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Karta „Kto ma więcej” na ekranie (S-61)

- **Plan**: context/changes/compare-on-screen/plan.md
- **Scope**: Phases 2–3 of 3 (faza 1: reviews/impl-review-phase-1.md)
- **Reviewed phases**: 2, 3
- **Date**: 2026-12-03
- **Verdict**: APPROVED
- **Findings**: 0 critical, 2 warnings, 4 observations

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | WARNING |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

## Findings

### F1 — Pole znaku na telefonie w poziomie tuż przy progu 56 px

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/components/MoneyPlayBoard.tsx (SIGN_FIELD), tests/e2e/money-on-screen-layout.spec.ts
- **Detail**: Przy 780×360 pole 40 jednostek dawało ok. 55,9 px, a test dopuszcza 55,5 px; kruche.
- **Fix**: SIGN_FIELD 43 (pole poniżej wysokości rzędu 45).
- **Decision**: FIXED (SIGN_FIELD = 43, e2e 38 zielonych)

### F2 — Zmiana układu PlayShell dotyka też sudoku

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Safety & Quality
- **Location**: src/components/PlayShell.tsx
- **Detail**: Układ poziomy (1fr auto 1fr, strzałka absolutna) wspólny z sudoku; zamierzony na prośbę autorki (panel wyśrodkowany w wolnym miejscu po prawej).
- **Fix**: Sudoku e2e na czterech projektach Chromium zielone po zmianie; sprawdzone w oknie 1100×600 ręcznie.
- **Decision**: ACCEPTED (zweryfikowane e2e i ręcznie)

### F3 — Pole znaku bez tabIndex i bez czytelnej etykiety stanu

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/components/MoneyPlayBoard.tsx
- **Detail**: Dostępne klawiaturą przez klawisze widoku; zgodne z projektem bez tekstu.
- **Fix**: Zostawić.
- **Decision**: SKIPPED

### F4 — data-answer w DOM podczas gry

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/components/MoneyPlayBoard.tsx
- **Detail**: Atrybut potrzebny e2e; niewidoczny dla dziecka (jak w sudoku).
- **Fix**: Zostawić.
- **Decision**: SKIPPED

### F5 — Roadmapa: status S-61

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: context/foundation/roadmap.md
- **Detail**: Status zostaje in-progress do /10x-archive (done).
- **Fix**: Brak.
- **Decision**: SKIPPED

### F6 — cardKey w e2e przez .first()

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: tests/e2e/money-on-screen.spec.ts:24
- **Detail**: Zależy od kolejności DOM karty i planszy.
- **Fix**: Zostawić (testy stabilne).
- **Decision**: SKIPPED
