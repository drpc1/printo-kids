<!-- IMPL-REVIEW-REPORT -->
# Implementation Review: Sezonowe ikony i kategoria „Ubrania” w „Który nie pasuje”

- **Plan**: context/changes/gh588-sezonowe-ikony/plan.md
- **Scope**: Full plan (phases 1–3; manual items 2.6, 3.6, 3.7 pending by design)
- **Reviewed phases**: 1, 2, 3
- **Date**: 2026-12-11
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warning, 4 observations

## Verdicts

| Dimension | Verdict |
|-----------|---------|
| Plan Adherence | PASS |
| Scope Discipline | PASS |
| Safety & Quality | WARNING |
| Architecture | PASS |
| Pattern Consistency | PASS |
| Success Criteria | PASS |

Checks run: npm test (2367 pass), lint 0 errors, astro check 0, depcruise clean, build OK. All 16 icons in code are identical to icons-traced.json; counts 12/9/10/10/11/8 = 60 match code, test and PRD; no change to generator, renderers, package.json or components. The agent's note about 87 files in `git diff origin/main` comes from a stale local origin/main; the real range is 476fa42d~1..HEAD (6 commits).

## Findings

### F1 — emit-icons.mts is not idempotent

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: context/changes/gh588-sezonowe-ikony/emit-icons.mts:1-38
- **Detail**: The one-off script appends the 8 seasonal icons to four category files and overwrites `ubrania.ts`. Running it again duplicates 8 icons; only the id-uniqueness test would notice.
- **Fix**: Add a guard at the top that throws when `ICONS` already contains the first icon id.
- **Decision**: FIXED (guard on the first icon id, throws when the icons are already in the catalog)

### F2 — check-icons.mts fails after emission

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: context/changes/gh588-sezonowe-ikony/check-icons.mts
- **Detail**: Candidate ids now clash with the catalog, so the script reports "id clashes" on a clean tree.
- **Fix**: Note at the top that it runs before emission, or skip the candidates' own ids.
- **Decision**: SKIPPED

### F3 — duplicated minimum-5 test

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: src/lib/odd-one-out/icons.test.ts:126-140
- **Detail**: The new "at least 5 icons" test duplicates the older ">= itemCount-1" test and pins `widest === 6`, which breaks on a level change although the ≥5 assertion would stay right.
- **Fix**: Drop the new test or merge them.
- **Decision**: FIXED (removed the duplicate test, the older itemCount-based test stays)

### F4 — PRD sentence carries detail that belongs in the change folder

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Scope Discipline
- **Location**: context/foundation/prd.md:1263
- **Detail**: The rule gained a sentence on no date windows and on line-drawn bałwanek and bocian. AGENTS.md prefers rules in the PRD and history in the change folder; this one is a rule (no windows, two exceptions to full silhouettes), so it is borderline.
- **Fix**: Keep.
- **Decision**: SKIPPED (kept: it is a rule, not history)

### F5 — glossary diff is wide

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Scope Discipline
- **Location**: context/domain/glossary.md
- **Detail**: 95 changed lines, 3 substantive; Prettier realigned the table after the new term widened the first column.
- **Fix**: Keep (lint-staged would do the same on any commit).
- **Decision**: SKIPPED (Prettier realignment, same on any commit)
