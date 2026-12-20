<!-- IMPL-REVIEW-REPORT -->
# Implementation Review: Nowe obiekty szablonów w Przyrodzie i Domach i budowlach

- **Plan**: context/changes/szablony-przyroda-domy/plan.md
- **Scope**: Full plan (fazy 1–3 w całości; faza 4 bez punktu 4.3, wydruk próbny na stagingu czeka na merge)
- **Reviewed phases**: 1, 2, 3
- **Date**: 2026-12-06
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warnings, 3 observations

## Verdicts

| Dimension | Verdict |
|-----------|---------|
| Plan Adherence | PASS |
| Scope Discipline | PASS |
| Safety & Quality | PASS |
| Architecture | PASS |
| Pattern Consistency | PASS |
| Success Criteria | PASS |

Kryteria automatyczne (uruchomione w Fazie 4): lint, depcruise, `npm test` (2257/2258, 0 błędów), `astro check`, build; e2e Chromium 424 OK, 2 specy padły w pełnym biegu i przeszły po ponownym uruchomieniu (`size-order-on-screen-layout`, `sudoku-colors`; nie dotykają zmienionych plików).

## Findings

### F1 — Dokumenty zmiany mówią o wiatraku, kod ma bramę zamku

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: plan.md:5,49,51; plan-brief.md:7,50; plan.md Progress 1.4
- **Detail**: Plan i brief nadal wymieniają wiatrak jako planowany obiekt. W kodzie i PRD jest brama zamku (wiatrak odpadł po makiecie, bo w czerni nie był czytelny; użytkowniczka wybrała bramę). Progress 1.4 jest odhaczony bez zapisu, co zastąpiło wiatrak, i nie ma śladu decyzji o żołędziu (bez zwężenia pod czapką, bez białych kropek).
- **Fix**: Zamienić „wiatrak” na „brama zamku” w plan.md:5,49,51 i plan-brief.md:7,50 i dopisać w planie jedną linię z decyzjami (wiatrak → brama zamku; żołądź tylko w wariantach bez talii i bez białych kropek).
- **Decision**: FIXED — Fix now (plan.md i plan-brief.md: brama zamku zamiast wiatraka, sekcja „Decyzje w trakcie”)

### F2 — PRD: łańcuch „Revised” nie ma wpisu o GH #555

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: context/foundation/prd.md:936
- **Detail**: Poprzednie zmiany katalogu (GH #124, S-54) dopisywały wpis w łańcuchu „Revised”. Plan Fazy 4 tego nie wymagał, a liczba 51 i tabela są zaktualizowane.
- **Fix**: Zostawić albo dopisać krótki wpis „Revised 2026-12-06 (GH #555)”.
- **Decision**: SKIPPED

### F3 — Komentarze nagłówkowe wskazują ścieżkę, która zniknie po archiwizacji

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: src/lib/symmetry/objects/przyroda.ts:3-5, budowle.ts:3-5
- **Detail**: Nagłówki odsyłają do `context/changes/szablony-przyroda-domy/mockup-drawings.json`. Po `/10x-archive` ścieżka będzie nieaktualna. Tak samo mają zima.ts i zwierzeta.ts, więc to zgodne ze wzorcem.
- **Fix**: Poprawić ścieżkę przy archiwizacji zmiany.
- **Decision**: SKIPPED — do poprawy przy archiwizacji

### F4 — Higiena narzędzi zmiany

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: context/changes/szablony-przyroda-domy/check-mockup.mts (~316), emit-objects.mts (~150), preview-*.png
- **Detail**: check-mockup.mts zawsze nadpisuje mockup-measure.txt; emit-objects.mts zostawia katalog tymczasowy przy wyjątku w trakcie porównania; trzy podglądy PNG mają razem 766 KB (około 2 razy więcej niż w archiwum seasons). Brak danych osobowych w plikach. Skrypty nie są objęte lintem (eslint ignoruje context/**/*.mts).
- **Fix**: Bez zmian.
- **Decision**: SKIPPED
