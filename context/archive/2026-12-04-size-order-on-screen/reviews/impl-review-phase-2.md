<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Karta „Od najmniejszego” na ekranie (S-63)

- **Plan**: context/changes/size-order-on-screen/plan.md
- **Scope**: Phase 2 of 3
- **Reviewed phases**: 2
- **Date**: 2026-12-04
- **Verdict**: APPROVED
- **Findings**: 0 critical, 0 warnings, 5 observations

## Verdicts

| Dimension           | Verdict                                                   |
| ------------------- | --------------------------------------------------------- |
| Plan Adherence      | PASS                                                      |
| Scope Discipline    | PASS (poprawka kolejności wierszy S-62/S-63 w roadmap.md) |
| Safety & Quality    | PASS                                                      |
| Architecture        | PASS                                                      |
| Pattern Consistency | PASS                                                      |
| Success Criteria    | PASS (automaty zielone; 2.3 i 2.4 czekają na sprawdzenie) |

## Findings

### F1 — Komentarz o kolorach „w chwili otwarcia widoku”

- **Severity**: OBSERVATION
- **Impact**: LOW
- **Dimension**: Pattern Consistency
- **Location**: src/components/SizeOrderPlay.tsx:23
- **Detail**: Komentarz mówił o migawce, a kod używa żywego propsa (pasek nie jest w widoku, więc kolory nie zmienią się w grze).
- **Fix**: Poprawić komentarz.
- **Decision**: FIXED

### F2 — Etykieta komórki bez miejsca

- **Severity**: OBSERVATION
- **Impact**: LOW
- **Dimension**: Safety & Quality
- **Location**: src/components/SizeOrderPlayBoard.tsx:115
- **Detail**: `aria-label` „Obrazek r.c” nie mówił, jakie miejsce ma obrazek; tylko `aria-pressed`.
- **Fix**: Dodać „, miejsce N” do etykiety.
- **Decision**: FIXED

### F3 — Wielkość kropek i najmniejszego kroku na trudnym w poziomie

- **Severity**: OBSERVATION
- **Impact**: MEDIUM
- **Dimension**: Success Criteria
- **Location**: src/components/SizeOrderPlayBoard.tsx:35
- **Detail**: Na 5×5 promień kropki to ok. 2 jednostki (ok. 3 px na telefonie w poziomie); miejsca 4–5 mogą być trudne do policzenia. Plan zostawia to fazie 3 (czytelność trudnego poziomu).
- **Fix**: Zmierzyć w fazie 3; w razie potrzeby większy promień.
- **Decision**: DEFERRED (faza 3)

### F4 — Bez ostrzeżenia przy nieznanym obrazku

- **Severity**: OBSERVATION
- **Impact**: LOW
- **Dimension**: Architecture
- **Location**: src/components/SizeOrderPlayBoard.tsx:94
- **Detail**: `rowTallestMm(...) ?? TALLEST` cicho wraca do wysokości domyślnej; generator używa tylko znanych obrazków.
- **Fix**: Brak.
- **Decision**: ACCEPTED

### F5 — Test Kolorów nie sprawdza przypadku „wyłączone”

- **Severity**: OBSERVATION
- **Impact**: LOW
- **Dimension**: Success Criteria
- **Location**: tests/e2e/size-order-on-screen.spec.ts:295
- **Detail**: Test sprawdza obecność `--symmetry-*` po włączeniu, nie brak przy wyłączonych.
- **Fix**: Opcjonalnie dodać odwrotną asercję.
- **Decision**: ACCEPTED
