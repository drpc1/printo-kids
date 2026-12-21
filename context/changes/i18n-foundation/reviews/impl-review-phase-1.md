<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Fundament wielojęzyczności (F-04)

- **Plan**: context/changes/i18n-foundation/plan.md
- **Scope**: Phase 1 of 5
- **Reviewed phases**: 1
- **Date**: 2026-12-21
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warning, 3 observations

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | WARNING |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

Commit 916ee57d. Plan drift: 9 MATCH, 0 MISSING, 0 DRIFT; `src/i18n/message.ts` and `src/i18n/messages-check.ts` are extra files but justified (shared types and the comparator the plan's liveness case calls for; no import cycle). Gates before commit: `npm test` 2689/2690 pass (1 skipped as before), break-check (key removed from `en.ts` → 3 `astro check` errors and red `messages.test.ts`, restored), `npm run lint` 0 errors (1 old warning in `context/archive/…/verify.mjs`), `npm run depcruise` clean, `astro check` 0 errors.

## Findings

### F1 — `t()` params are not tied to the key, so a missing param throws at render time

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Safety & Quality
- **Location**: src/i18n/t.ts:14, src/i18n/message.ts:37-48
- **Detail**: `params` is an optional `Record<string, string | number>`. `t("pl", keyWithName)` without `{ name }`, or a plural key without a numeric `count`, compiles and throws at runtime: in SSR that is a 500 for the whole page, in an island a crashed component. Latent: no slice text has parameters yet.
- **Fix A ⭐ Recommended**: Derive parameter names per key from `typeof pl` with template-literal types and make `params` required (with those names) when the text has any; keep the runtime throw as a second guard.
  - Strength: The mistake becomes a type error in `astro check`, the same guard as a missing key.
  - Tradeoff: A few lines of type-level code in `t.ts`.
  - Confidence: HIGH — keys are literal types already (`as const`).
  - Blind spot: Plural forms with different parameters per form (see F3).
- **Fix B**: In production `t()` puts the placeholder back instead of throwing; tests keep the throw.
  - Strength: A page never fails because of a text.
  - Tradeoff: A broken text reaches the parent silently.
  - Confidence: MED
  - Blind spot: Needs an environment switch in a pure module.
- **Decision**: FIXED via Fix A — `MessageArgs` w `src/i18n/message.ts`, `t()` wymaga parametrów z polskiego tekstu klucza; sprawdzenie typów w `messages.test.ts` (`@ts-expect-error`), break-check: luźny typ daje 4 błędy `astro check`

### F2 — Key `language.switchLabel` probably unused after the plan review

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/i18n/messages/pl.ts:12, en.ts:9; plan Phase 1 §2
- **Detail**: The key follows the plan ("accessible name of the switcher group"), but after review finding F3 the switcher is one button whose accessible name is the other language's `nativeName`; there is no group.
- **Fix**: In Phase 3 use it as the button's `title` ("Język" / "Language") or delete it from both dictionaries and the plan.
- **Decision**: ACCEPTED — follow-up w fazie 3 (follow-ups/review-fixes.md)

### F3 — Completeness rule requires every plural form to contain every parameter

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/i18n/messages-check.ts:39-45
- **Detail**: Expected params are the union over all source forms and each candidate form must have all of them, `pl` included. A natural `one: "jedno pole"` (without `{count}`) goes red. Defensible, but undocumented.
- **Fix**: Write the rule into the glossary row "Test kompletności".
- **Decision**: FIXED — reguła dopisana w słowniku, wiersz „Test kompletności”

### F4 — `t()` is not tested with a plural key

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: src/i18n/messages.test.ts:108-115
- **Detail**: Plurals are tested through `formatMessage("pl", …)` on the sample (1, 2, 4, 5, 12, 22, 25), not through `t()`, so the `en` → `en-GB` mapping in `tagOf` is not exercised. The app has no plural key yet.
- **Fix**: Add a `t()` plural assertion with the first real plural key (S-72).
- **Decision**: ACCEPTED — follow-up w S-72 (follow-ups/review-fixes.md)
