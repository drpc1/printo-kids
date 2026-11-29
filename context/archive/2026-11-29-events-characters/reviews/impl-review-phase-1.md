<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Wydarzenia specjalne — piętnaście postaci z oknami dat

- **Plan**: context/changes/events-characters/plan.md
- **Scope**: Phase 1 of 2
- **Reviewed phases**: 1
- **Date**: 2026-11-29
- **Verdict**: APPROVED
- **Findings**: 0 critical 1 warnings 1 observations

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | WARNING |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

## Findings

### F1 — Źródłowe PNG mają czarne tło, nie przezroczyste

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Plan Adherence
- **Location**: context/changes/events-characters/normalize.mjs
- **Detail**: Plan zakładał `scripts/characters-webp.mjs` (sam resize). Trzynaście PNG w `context/ideas/postacie/` nie ma kanału alfa (czarne tło), więc zwykły resize dałby postaci na czarnym kwadracie. Dodano skrypt `normalize.mjs` (flood fill tła od krawędzi, kadr, skala na wysokość 320, wyśrodkowanie, obrys y 96–415 na 512), a webp robione są z jego wyników. Zmierzone `contentLeft/Right` w kodzie zgadzają się z plikami.
- **Fix**: Zostawić skrypt w folderze zmiany (trafia do archiwum, jak w `christmas-characters`); wynik oceniony na zestawieniu `lineup.png`.
- **Decision**: ACCEPTED (plan uzupełniony o ten fakt)

### F2 — Pliki normalizacji dziewięciu postaci fazy 2 są już w commicie

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Scope Discipline
- **Location**: context/changes/events-characters/normalized/
- **Detail**: `normalized/*.png` dla postaci fazy 2 zostały wygenerowane razem z fazą 1, żeby ocenić kadr wszystkich naraz; webp i wiersze katalogu dla nich wejdą w fazie 2.
- **Fix**: Brak.
- **Decision**: ACCEPTED

## Gates

`npm test` 2122/2123 (1 test pominięty), `npm run lint` 0 błędów, `npx astro check` 0 błędów, `npm run build` OK, Playwright chromium (characters, how-it-works) 24/24; deliberate break (miś bez okna listopadowego) czerwony, przywrócony. Pozostają manualne 1.6 i 1.7.
