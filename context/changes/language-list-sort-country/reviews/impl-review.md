<!-- IMPL-REVIEW-REPORT -->
# Implementation Review: Lista języków alfabetycznie, z krajem wariantu w nawiasie

- **Plan**: brak `plan.md`; przegląd względem `context/changes/language-list-sort-country/change.md` (GitHub 767)
- **Scope**: cała zmiana (niezacommitowany diff względem `origin/main`)
- **Reviewed phases**: none
- **Date**: 2026-12-27
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warning, 2 observations

Przegląd zrobiony przez autora zmiany, w tej samej sesji, bez osobnych agentów.

Sprawdzenia: `npm test` 3178/3179, 0 błędów; `npm run depcruise`, `npm run lint`, `npx astro check` bez błędów; e2e `language.spec.ts` (`chromium`, `phone-360`) 13 przeszło, 13 pominiętych. Wyglądu listy nie oglądano na zrzucie ekranu.

## Verdicts

| Dimension | Verdict |
|-----------|---------|
| Plan Adherence | PASS |
| Scope Discipline | PASS |
| Safety & Quality | PASS |
| Architecture | PASS |
| Pattern Consistency | WARNING |
| Success Criteria | PASS |

## Findings

### F1 — Reguła przełącznika w PRD jest nieaktualna

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — szybka decyzja, poprawka oczywista
- **Dimension**: Pattern Consistency
- **Location**: context/foundation/prd.md:1723
- **Detail**: Dopisane zdanie mówi o liście języków, a ta sama reguła mówi o przycisku „z kodem drugiego języka” i „drugim języku”. Przycisk pokazuje kod języka strony i otwiera listę. Błąd był przed zmianą.
- **Fix**: Przepisać początek reguły: przycisk z kodem języka strony otwiera listę języków.
- **Decision**: FIXED

### F2 — Za długa linia komentarza

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — szybka decyzja, poprawka oczywista
- **Dimension**: Pattern Consistency
- **Location**: src/lib/language-switch.ts:13
- **Detail**: Po zmianie zdania komentarz nie jest przełamany jak reszta.
- **Fix**: Przełamać komentarz.
- **Decision**: FIXED

### F3 — Jedyne użycie `toSorted` w `src`

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — szybka decyzja, poprawka oczywista
- **Dimension**: Safety & Quality
- **Location**: src/lib/language-switch.ts:27
- **Detail**: `toSorted` wymaga Safari 16. Tailwind 4 i tak wymaga Safari 16.4, więc nie zawęża to obsługiwanych przeglądarek.
- **Fix**: Można zamienić na `[...available].sort(…)`; nie jest to konieczne.
- **Decision**: SKIPPED
