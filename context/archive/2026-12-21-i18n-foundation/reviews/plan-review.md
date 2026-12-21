<!-- PLAN-REVIEW-REPORT -->

# Plan Review: Fundament wielojęzyczności (F-04)

- **Plan**: context/changes/i18n-foundation/plan.md
- **Mode**: Deep
- **Date**: 2026-12-21
- **Verdict**: REVISE → SOUND po poprawkach
- **Findings**: 0 critical, 4 warnings, 4 observations

## Verdicts

| Dimension             | Verdict |
| --------------------- | ------- |
| End-State Alignment   | WARNING |
| Lean Execution        | WARNING |
| Architectural Fitness | WARNING |
| Blind Spots           | WARNING |
| Plan Completeness     | WARNING |

## Grounding

15/15 paths ✓, `pickPolishVoice` ✓, 18/18 Layout users ✓, brief↔plan ✓ (one wording mismatch, F7), Progress 24/24 ✓. Astro 7.3.2 source checked in `C:\Users\agapp\printo-kids\node_modules\astro\dist`.

## Findings

### F1 — One e2e test will fail despite "no changes to expectations"

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: End-State Alignment
- **Location**: Phase 2, criterion 2.4
- **Detail**: `how-it-works.spec.ts:163` checks links with `/^\/[a-z-]+$/`, so `/pl/maze` fails. Seven `toHaveURL(/\/$/)` assertions (`catalog.spec.ts:68,90,106,229,267,612`, `how-it-works.spec.ts:41`) pass only with `/pl/` (trailing slash).
- **Fix**: Pin `("pl","/") → "/pl/"` in the contract, name the one test change and reword 2.4.
- **Decision**: FIXED

### F2 — Wrong 404 path for an unavailable language

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Blind Spots
- **Location**: Critical Implementation Details, Phase 2 §1
- **Detail**: `new Response(null,{status:404})` from middleware makes Astro re-run the middleware on the error path (`core/errors/default-handler.js:65-76`), and the result is an empty 404. A plain `next()` renders Astro's own 404 page (`fetch-state.js:744-748`).
- **Fix**: `next()` without a rewrite, an idempotent middleware, smoke check for a 404 with a body.
- **Decision**: FIXED

### F3 — The switcher next to the corner collides with phone layout tests

- **Severity**: ⚠️ WARNING
- **Impact**: 🔬 HIGH — architectural stakes; think carefully before deciding
- **Dimension**: Architectural Fitness
- **Location**: Phase 3 §2
- **Detail**: On 360 px the corner (`max-w-48`) takes x 152–344 and "Wszystkie karty" x 16–72; `phone-layout.spec.ts:336-391` and `catalog.spec.ts:441-451` check overlap and height. A "Polski · English" list next to the corner pushes it onto the link.
- **Fix A ⭐ Recommended**: One 44 px button with the code of the other language ("EN" / "PL").
- **Fix B**: Language in the profile window.
- **Decision**: FIXED (Fix A)

### F4 — Where canonical and hreflang get the path without the prefix

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Architectural Fitness
- **Location**: Phase 2 §2
- **Detail**: After `next("/maze")`, `Astro.url` is the rewritten path (`core/rewrites/handler.js:25-33`); locals survive and must not be replaced.
- **Fix**: `rest = Astro.url.pathname`, locals mutated only, `App.Locals` in a new `src/env.d.ts`.
- **Decision**: FIXED

### F5 — /en/labirynt gives 404, not 301

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW
- **Dimension**: Blind Spots
- **Location**: Phase 2
- **Detail**: Config redirects are not applied after a rewrite (`core/pages/handler.js:50-51`).
- **Fix**: Write it into "What We're NOT Doing".
- **Decision**: FIXED

### F6 — Plural support with no plural key in the slice

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW
- **Dimension**: Lean Execution
- **Location**: Phase 1 §2–3
- **Fix**: Test plurals on a test-only sample dictionary.
- **Decision**: FIXED

### F7 — Brief contradicts the plan about "flashing" Polish

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW
- **Dimension**: Plan Completeness
- **Location**: brief, Open Risks
- **Fix**: Reword: the script runs in `<head>` before the page shows; the cost is one extra page load.
- **Decision**: FIXED

### F8 — Unclear where the production host constant goes

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW
- **Dimension**: Plan Completeness
- **Location**: Phase 1 §1
- **Fix**: `src/lib/production-host.ts` with `PRODUCTION_HOSTNAME`, imported by `analytics.ts` and `languages.ts`.
- **Decision**: FIXED
