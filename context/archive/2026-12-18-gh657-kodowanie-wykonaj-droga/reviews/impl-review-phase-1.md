<!-- IMPL-REVIEW-REPORT -->
# Implementation Review: Kodowanie na ekranie, Wykonaj: dziecko prowadzi drogę po planszy

- **Plan**: context/changes/gh657-kodowanie-wykonaj-droga/plan.md
- **Scope**: Phase 1 of 4
- **Reviewed phases**: 1
- **Date**: 2026-12-19
- **Verdict**: NEEDS ATTENTION
- **Findings**: 0 critical, 1 warning, 1 observation

## Verdicts

| Dimension | Verdict |
|-----------|---------|
| Plan Adherence | PASS |
| Scope Discipline | PASS |
| Safety & Quality | PASS |
| Architecture | PASS |
| Pattern Consistency | PASS |
| Success Criteria | WARNING |

Evidence: `node --test` coding, number-maze and grid-path 120/120; `npm test` 2600 pass, 0 fail; `npm run lint` 0 errors; `npm run depcruise` and `npx astro check` clean; break-check (obstacle filter removed in `freeNext`) turned two tests red; number-maze e2e on screen 9/9. Plan Contract met: `route`, `wrongFrom`, `tapRoute`, `routeTarget`, `doneFields`, `gridTapTarget`, `CodingFollowCheck` is `{ mode: "wykonaj" }`, new test file registered in `package.json`. The `number-maze` helpers keep their old exports as re-exports.

## Findings

### F1 — Phase 1 alone leaves Wykonaj without interaction and its e2e red

- **Severity**: ⚠️ WARNING
- **Impact**: 🔬 HIGH — architectural stakes; think carefully before deciding
- **Dimension**: Success Criteria
- **Location**: src/components/CodingPlayBoard.tsx (no touch on the grid), tests/e2e/coding-on-screen.spec.ts, tests/e2e/coding-on-screen-layout.spec.ts
- **Detail**: After this phase the board does not react to touch, so Wykonaj on screen cannot be played, and `coding-on-screen*.spec.ts` still expect picture tapping. CI job `e2e` runs on every PR to `main` and must be green, and `main` is the staging environment. A PR with phase 1 alone cannot go green, and merging it would leave staging with a dead Wykonaj until phase 2.
- **Fix A ⭐ Recommended**: Keep the phase commits separate but open one PR after phase 2 (phase 4 rewrites the e2e; the Wykonaj specs need at least the minimal update in the same PR)
  - Strength: `main` and staging never see a non-playable Wykonaj; phase boundaries and reviews stay as planned.
  - Tradeoff: The first PR is larger and the e2e update for Wykonaj moves from phase 4 into the PR of phases 1–2.
  - Confidence: HIGH — the repo gate requires `e2e` green on PRs to `main`.
  - Blind spot: Have not run the Wykonaj e2e to see exactly which tests fail.
- **Fix B**: Merge phase 1 alone with the Wykonaj e2e tests skipped until phase 2
  - Strength: Smaller PRs.
  - Tradeoff: Staging has a dead Wykonaj meanwhile and skipped tests are easy to forget.
  - Confidence: MEDIUM — depends on how long phase 2 takes.
  - Blind spot: Release timing of `prod`.
- **Decision**: FIXED via Fix A: one PR after phase 2, queued in follow-ups/review-fixes.md

### F2 — `useWalkReplay` is still used by Zapisz, contrary to the plan's assumption

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/components/CodingPlay.tsx:85, src/hooks/useWalkReplay.ts
- **Detail**: Phase 2 says to delete `useWalkReplay` if nothing imports it, assuming Zapisz does not use it. `CodingPlay` still calls it for a Zapisz check (it has no steps, so the frame and praise show at once). Phase 2 has to remove that call and the replay props from `CodingPlayBoard`, not just the Wykonaj walk.
- **Fix**: Note it in Phase 2 (remove the hook call, the `replay` prop and the `walking`/`done` flags for both modes) when phase 2 starts.
- **Decision**: ACCEPTED: handled in phase 2, queued in follow-ups/review-fixes.md
