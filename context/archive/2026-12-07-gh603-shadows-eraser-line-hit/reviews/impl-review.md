<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Gumka zdejmuje linię w „Cieniach” po dotknięciu jej środka

- **Plan**: context/changes/gh603-shadows-eraser-line-hit/plan.md
- **Scope**: Full plan (2 of 2 phases)
- **Reviewed phases**: 1, 2
- **Date**: 2026-12-08
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warning, 1 observation

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | WARNING |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

Automated gates (lint 0 errors, astro check 0 errors, depcruise clean, npm test 2352/0 failed, build, e2e "Cienie" 9/9 on `chromium`) ran green on the tree that HEAD contains; the epilogue commit changed only plan.md and change.md. Manual rows 1.4 and 2.7-2.10 were confirmed by the user.

## Findings

### F1 — Tap on a lineless dot also erases the nearest line (not in plan, no e2e)

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Scope Discipline
- **Location**: src/components/ShadowsPlayBoard.tsx:221-226
- **Detail**: The plan left half-row taps unchanged. The implementation sends a half-row tap on a dot without a line through `eraseNearest` while the eraser is picked, so a line passing through that half row can be removed. It is reasoned (otherwise a line crossing a lineless dot's tap field could not be erased there) and noted in the phase 2 commit, but neither plan.md nor an e2e step covers it.
- **Fix**: Add a short addendum to plan.md Phase 2 (Intent of change 1) naming this behaviour, and extend the new e2e test with a tap in the half row of a lineless dot next to a line.
- **Decision**: FIXED

### F2 — PRD sentence about the eraser is hard to parse

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: context/foundation/prd.md:858
- **Detail**: "Stuknięcie kropki bez kreski w pobliżu żadnej kreski i pustego miejsca nic nie robi" reads as a list of two things and does not say that a lineless dot next to a line erases that line (F1).
- **Fix**: Rewrite as: stuknięcie kropki bez kreski zdejmuje najbliższą kreskę, jeśli jest w zasięgu palca; poza zasięgiem żadnej kreski nic nie robi.
- **Decision**: FIXED
