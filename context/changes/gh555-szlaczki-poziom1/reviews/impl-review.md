<!-- IMPL-REVIEW-REPORT -->
# Implementation Review: Szlaczki Poziom 1 — większa pula wzorów

- **Plan**: context/changes/gh555-szlaczki-poziom1/plan.md
- **Scope**: Full plan (fazy 1–3; w Fazie 3 wiersze 3.3 i 3.4 czekają: ten przegląd i wydruk próbny na stagingu)
- **Reviewed phases**: 1, 2, 3
- **Date**: 2026-12-07
- **Verdict**: APPROVED
- **Findings**: 0 critical, 0 warnings, 3 observations

## Verdicts

| Dimension | Verdict |
|-----------|---------|
| Plan Adherence | PASS |
| Scope Discipline | PASS |
| Safety & Quality | PASS |
| Architecture | PASS |
| Pattern Consistency | PASS |
| Success Criteria | PASS |

Zakres zmiany względem bazy gałęzi (`git diff <merge-base>..HEAD`): 10 plików, w tym `levels.ts` (+1/−1), `patterns.ts` (+13/−1), dwa pliki testów i `prd.md` (tabela Poziomu 1 i jedno zdanie reguły). Silnik, generator i pozostałe poziomy nietknięte.

Kryteria automatyczne (uruchomione): testy szlaczków 162/162, `npm test` 2310 z 2311 bez porażek, `npm run lint` 0 błędów (jedno stare ostrzeżenie w archiwum), `npx astro check` 0 błędów, `npm run depcruise` czysto, e2e Chromium dla `patterns.spec.ts` i `patterns-reprint.spec.ts` 11/11. Kontrola celowego zepsucia: usunięcie `saw` z puli i zamiana `bell` na półsinus zaczerwieniają testy (po wzmocnieniu asercji dzwonków w Fazie 2).

## Findings

### F1 — Test czasu „200 kart w 2 s” ma wąski margines na wolnej maszynie

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/lib/pattern-lines/generate.test.ts:49
- **Detail**: Subagent Fazy 2 widział na tej maszynie czerwone budżety czasu dla Poziomów 1, 2 i 4 (Poziom 2 także na stanie sprzed zmiany; Poziom 1 przekroczył o 21 ms). W moich biegach Poziom 1 przechodził. Większa pula nie zmienia kosztu losowania, ale test jest wrażliwy na obciążenie.
- **Fix**: Bez zmian w tej zmianie; obserwować wynik w CI.
- **Decision**: SKIPPED — test czasu nie należy do zakresu, wynik sprawdzi CI

### F2 — Makieta zostawia kopię jednostek `fin` i `bell`

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: context/changes/gh555-szlaczki-poziom1/mockup.mts:34-50
- **Detail**: Definicje `fin` i `bell` istnieją w makiecie i w `patterns.ts`. Tak samo robią archiwa poprzednich zmian (makieta jest narzędziem zmiany, nie kodem produktu), a po archiwizacji skrypt przestanie działać na zmienionych modułach.
- **Fix**: Bez zmian.
- **Decision**: SKIPPED — zgodne ze wzorcem archiwów

### F3 — Gałąź jest za `origin/main` o niezwiązane commity

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Scope Discipline
- **Location**: N/A (git)
- **Detail**: Od utworzenia worktree `origin/main` dostał PR #587 (`shadows-on-screen`). Pliki obu zmian się nie przecinają, więc `git diff origin/main` pokazuje cudze usunięcia, ale `git diff <merge-base>..HEAD` jest czysty.
- **Fix**: Przed PR-em zmergować aktualny `origin/main` do gałęzi (albo pozwolić GitHubowi policzyć PR względem bazy).
- **Decision**: FIXED — merge origin/main przed PR
