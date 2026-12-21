<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: i18n-foundation (F-04)

- **Plan**: context/changes/i18n-foundation/plan.md
- **Scope**: Phase 5 of 5
- **Reviewed phases**: 5
- **Date**: 2026-12-21
- **Verdict**: NEEDS ATTENTION
- **Findings**: 0 critical, 3 warnings, 4 observations

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | WARNING |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | WARNING |
| Success Criteria    | WARNING |

Automated criteria 5.1–5.3 passed (commit 8383aee4): lint 0 errors, depcruise clean, `npm test` 2722 pass / 0 fail, astro check 0 errors, build ok, smoke all steps, e2e 1396 passed with 1 failure (known math-crossword Level 5 flake, passes 3/3 alone). Manual 5.4–5.6 and 4.4 are pending. 17 planned items MATCH; all 25 glossary code names exist in `src/`.

## Findings

### F1 — Release checklist has no check of the language gate

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: .github/PULL_REQUEST_TEMPLATE/release.md:13-29
- **Detail**: Plan rows 5.5 (staging `/en/maze` works, noindex) and 5.6 (production `/en/maze` 404, no switch, `hreflang` only `pl` + `x-default`) expect someone to check at release, but the template has neither line. The production gate is a hard-coded `PRODUCTION_HOSTNAME`; a new domain would turn English on in production silently.
- **Fix**: Add a staging line (`/en/maze` opens; EN/PL switch goes to the same page and remembers; `/maze` then moves to `/en/maze`) and an "Po merge" line (production `/en/maze` 404, no switch, `hreflang` only `pl` and `x-default`).
- **Decision**: FIXED — staging line and production line added to release.md

### F2 — PRD states M-9 rules as if already built

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Scope Discipline
- **Location**: context/foundation/prd.md:1698-1704 (BL „Wersje językowe”); :176, :224, :401, :527
- **Detail**: Dictionary texts, translated characters, currency by language, clock words, plural forms and alphabetical order "w języku strony" are written in the present tense. The plan defers them to S-72 ("What We're NOT Doing"); the code still has Polish order and `pln`. An agent reading the PRD will take them as shipped.
- **Fix**: Mark those bullets "(od S-72)" and add one sentence to the BL: today only the slice (footer, „Wszystkie karty”, speaker name, switch) goes through the dictionary.
- **Decision**: FIXED — „(od S-72)” on character names, dictation/coding, currency, clock, plural forms and order; sentence on today’s slice

### F3 — Voice order cut short in glossary and test plan

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: context/domain/glossary.md („Głośnik” row); context/foundation/test-plan.md:166
- **Detail**: Both say region, then female, then first in the list. The code and PRD rank unknown before male (`speech-voice.ts`, test "a voice of unknown gender comes before a man's"); read literally, the glossary lets a male voice listed first beat an unknown one.
- **Fix**: Write "potem kobiecy, potem nieznany, potem męski, przy remisie pierwszy z listy" in both places.
- **Decision**: FIXED — female, unknown, male, first in the list in glossary and test-plan

### F4 — Speaker line on `/en/sudoku` assumes a Polish voice

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: .github/PULL_REQUEST_TEMPLATE/release.md:21
- **Detail**: Without a Polish voice on the phone the button is hidden by design; a tester may log that as a failure.
- **Fix**: Add "(telefon z polskim głosem; bez niego przycisku nie ma)".
- **Decision**: FIXED — note on the Polish voice in release.md

### F5 — Odd example and stale decision wording

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: context/foundation/prd.md:1694; context/changes/i18n-foundation/decisions.md:23
- **Detail**: "Stare polskie adresy z prefiksem (`/en/labirynt`)" reads oddly; decisions.md:23 still gives the accessible name as "English"/"Polski", superseded in phase 3 by "EN English"/"PL Polski".
- **Fix**: PRD: "Stare polskie ścieżki z prefiksem (`/pl/labirynt`, `/en/labirynt`) dają 404"; decisions.md: note "EN English" / "PL Polski".
- **Decision**: FIXED — PRD sentence on old paths; decisions.md „EN English” / „PL Polski”

### F6 — Closed roadmap question still says "polskim głosem"

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: context/foundation/roadmap.md:241
- **Detail**: A struck-through, dated record of the 2026-12-20 decision. It is history, not a rule in force, and lies outside the 5.1 grep scope (roadmap ok. :77).
- **Fix**: Leave as history, or append "(od 2026-12-21 głosem języka polecenia, GitHub 699)".
- **Decision**: ACCEPTED — dated history record, left as is

### F7 — The address reveals the remembered language

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: AGENTS.md:7; context/foundation/prd.md:1137
- **Detail**: The stored value is never sent, but the alias redirect puts the language into the requested path (`/en/…`), which the Worker and, once English is in production, the analytics page URL see. Inherent to language-from-address and harmless.
- **Fix**: No change.
- **Decision**: ACCEPTED — inherent to language-from-address, no change
