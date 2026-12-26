<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: English version (S-72), faza 7b

- **Plan**: context/changes/english-version/plan.md
- **Scope**: Phase 7 of 7, tylko §4 (włączenie) i §5 (dokumenty); §1–§3 sprawdził `impl-review-phase-7a.md`
- **Reviewed phases**: none
- **Date**: 2026-12-26
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warning, 2 observations

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | WARNING |

Przegląd zrobiony w tej samej sesji co kod, bez osobnych recenzentów. Faza 7 ma niepotwierdzone kroki ręczne, stąd `Reviewed phases: none`.

## Doprecyzowania planu (bez wpływu na zakres)

- Żaden język nie jest już w przygotowaniu, więc mechanizm sprawdza nowa funkcja `languagesOn(hostname, registry)` na sztucznym wpisie, a testy adresu, przełącznika i `hreflang` podają listę bez angielskiego.
- `tests/e2e/language.spec.ts` nie miał asercji stanu „w przygotowaniu”; zmienił się tylko komentarz.
- Plan wskazywał numery linii w `glossary.md`; wiersze są dziś w `glossary/wersje-jezykowe.md` i `glossary/obiekty-i-symbole.md`.

## Findings

### F1 — Angielski włącza się przed próbnymi wydrukami

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Success Criteria
- **Location**: context/changes/english-version/plan.md, Progress 4.6–4.8, 5.4, 7.5, 7.6
- **Detail**: Flaga `inProduction` jest włączona w `main`, a próbne wydruki (16 kart po angielsku, Safari / Chrome iOS / Brave iOS, polskie karty po fazie 3, funty) i lista wydania na stagingu nie są potwierdzone. Testy dopasowania druku liczą szerokość szacunkiem.
- **Fix**: Zrobić je przed wydaniem `main` → `prod`; merge do `main` zmienia tylko staging.
- **Decision**: ACCEPTED (zadanie 7b: wpisać w opisie PR, nie odhaczać)

### F2 — Arkusz tłumaczeń mówił, że na produkcji angielskiego nie ma

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: scripts/translation-review.mjs
- **Detail**: Zdanie we wstępie arkusza przestało być prawdą.
- **Fix**: Poprawić zdanie w skrypcie i przebudować arkusz.
- **Decision**: FIXED

### F3 — „Share feedback” prowadzi do polskiego formularza

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/i18n/messages/en/common.ts (`footer.feedbackUrl`)
- **Detail**: Angielska wersja ma osobny formularz, ale jego tytuł i pytania są jeszcze po polsku. Po wydaniu zobaczą go rodzice na `/en/`.
- **Fix**: Użytkowniczka uzupełni tłumaczenie formularza przed wydaniem (ten sam adres, bez zmian w kodzie).
- **Decision**: ACCEPTED (decyzja użytkowniczki: przed wydaniem)
