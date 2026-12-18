<!-- IMPL-REVIEW-REPORT -->
# Implementation Review: Cienie: gumka bez linii; Kodowanie (Zapisz): wszystkie błędne pola

- **Plan**: context/changes/gh659-on-screen-fixes/plan.md
- **Scope**: Full plan
- **Reviewed phases**: 1, 2, 3
- **Date**: 2026-12-18
- **Verdict**: NEEDS ATTENTION
- **Findings**: 0 critical, 2 warnings, 2 observations

## Verdicts

| Dimension | Verdict |
|-----------|---------|
| Plan Adherence | PASS |
| Scope Discipline | WARNING |
| Safety & Quality | PASS |
| Architecture | PASS |
| Pattern Consistency | WARNING |
| Success Criteria | WARNING |

## Findings

### F1 — Stale comments and dead CSS after removing the Zapisz walk

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Scope Discipline
- **Location**: src/components/CodingPlay.tsx:54-60, src/hooks/useWalkReplay.ts:34, src/styles/global.css:315
- **Detail**: The header of `CodingPlay` still says "✓ checks and the character walks where the arrows lead" and that the frame comes after the walk; `useWalkReplay` mentions "an obstacle right on the first step"; the `play-shake` keyframe (only the blocked character used it) has no user left.
- **Fix**: Reword the two comments for Wykonaj-only walking and delete the `play-shake` keyframe (check first that nothing else references it; `grep` found only the definition).
- **Decision**: FIXED (comments reworded, `play-shake` keyframe removed)

### F2 — Success criteria still open

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Success Criteria
- **Location**: plan.md Progress 1.3, 1.4, 1.5
- **Detail**: `npx astro check` fails on `src/lib/sequence/play.test.ts` and `context/changes/sequence-numbers-on-screen/mockup.mts`, files from another change in the working tree (not touched here), so 1.3 cannot be ticked from this branch alone. Manual checks 1.4 and 1.5 are not done. One e2e test in `shadows-on-screen.spec.ts` ("middle is touched") failed 1 of 3 repeats; hypothesis: it clicks the midpoint of line 0 and crossing lines hit the other line. Not verified on the pre-change code.
  - Fix: Re-run `astro check` once the sequence work is committed or stashed; do 1.4 and 1.5 by hand; confirm the flake on `main` before leaving it.
  - Strength: Closes the plan honestly. Tradeoff: waits on the other change. Confidence: MED. Blind spot: the flake may be caused by this change after all.
- **Decision**: PENDING

### F3 — Import order

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: src/components/ShadowsPlay.tsx:14, src/components/ClockPlay.tsx:14
- **Detail**: `canErase` was inserted between `tapDot` and `tapEraser`; the lists are otherwise in no strict order, so this is cosmetic.
- **Fix**: Leave as is, or place `canErase` after `canCheck`.
- **Decision**: PENDING

### F4 — New rules not covered by the mutation baseline

- **Severity**: 💡 OBSERVATION
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Success Criteria
- **Location**: stryker/on-screen-coding.config.json, context/changes/coding-on-screen/reviews/stryker-results.md
- **Detail**: The recorded Stryker run for `on-screen-coding` covers the walk code that was removed; `nextWrongField`, the `marked` branch of `writeInto` and `canErase` are new. Unit tests cover them, but survivors are unknown.
- **Fix**: Run `npm run mutate:on-screen-coding -- --mutate "src/lib/coding/play.ts:<range of writeInto and checkWrite>"` and review survivors one by one (AGENTS.md: selective, no chase of 100%).
  - Strength: Checks the new correction rule where a child-visible bug would hide. Tradeoff: a run takes a while. Confidence: MED. Blind spot: none significant.
- **Decision**: PENDING
