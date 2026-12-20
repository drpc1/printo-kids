<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Głośnik czyta polecenie karty na ekranie (GitHub 683)

- **Plan**: context/changes/gh683-glosnik-polecenia/plan.md
- **Scope**: Phase 1 of 3
- **Reviewed phases**: 1
- **Date**: 2026-12-20
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warning, 5 observations

## Verdicts

| Dimension           | Verdict                                                       |
| ------------------- | ------------------------------------------------------------- |
| Plan Adherence      | PASS                                                          |
| Scope Discipline    | WARNING (benign extra: `tests/e2e/speech-mock.ts`, test only) |
| Safety & Quality    | WARNING                                                       |
| Architecture        | PASS                                                          |
| Pattern Consistency | PASS                                                          |
| Success Criteria    | PASS (automated green; manual 1.7–1.9 pending)                |

Plan items 1–7 all MATCH (commit 7eb06092). Re-run on review: `npm test` 2607 pass, `npm run lint` 0 errors, `npm run depcruise` clean, `npx astro check` 0 errors, build + e2e (3 specs, all projects) 67 passed. Manual 1.7 (iPhone) deferred to staging by the user; 1.8 and 1.9 not yet confirmed.

## Findings

### F1 — A voice list that arrives late is not tested

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: tests/e2e/speech-mock.ts:56, tests/e2e/play-speaker.spec.ts:127,134
- **Detail**: The mock's `getVoices()` returns the list at once and never fires `voiceschanged`. Real Chrome returns `[]` first, which is why the hook subscribes to `voiceschanged` and rereads the list for 3 s (Critical Implementation Details). If that subscription broke, the speaker would vanish in Chrome and CI would stay green. The two fixed `waitForTimeout(3500)` in the "no voice" tests prove nothing with today's synchronous mock and cost 7 s.
- **Fix**: Add a mock option where `getVoices()` returns `[]` until the test fires `voiceschanged` (and one where the list only shows up after a delay, with no event), plus a test that the speaker then appears. Keep the fixed wait only where it is needed.
- **Decision**: FIXED — mock option `late` + `voicesArrive`; tests for Chrome (`voiceschanged` after the rereads) and Safari (reread, no event); the two fixed waits in the no-voice tests removed. Break-check: no subscription → the Chrome test red, no rereads → the Safari test red.

### F2 — `getVoices()` on every render, with no guard

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/hooks/useInstructionSpeech.ts:30, :77-87
- **Detail**: The `useSyncExternalStore` snapshot filters the whole voice list on every `PlayShell` render (Safari lists 100+ voices). A browser whose `getVoices()` throws, or that has `speechSynthesis` without `SpeechSynthesisUtterance`, would break the game view or the tap over an optional feature.
- **Fix**: Wrap the voice read in try/catch returning "no voice", and treat a missing `SpeechSynthesisUtterance` as no synthesis.
- **Decision**: FIXED — `synthesis()` is `null` without `SpeechSynthesisUtterance`; the voice list is read through `polishVoice()` in try/catch (a failure counts as no Polish voice), both for the snapshot and for `speak`. No new test (defensive guard); the per-render filter stays.

### F3 — Timeout reset while the voice may still talk

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/hooks/useInstructionSpeech.ts:62-70, :90
- **Detail**: After the fallback timer (3 s + 120 ms per character, ~12 s for Zapisz) resets the state, `stop()` returns early, so it would not cancel a voice that is still talking. The next tap goes through cancel-then-speak, which per the plan can give silence on iOS. This is unlikely given the margin.
- **Fix**: No change now; watch for it in the iPhone check (1.7).
- **Decision**: SKIPPED — no change; watch for it in the iPhone check (1.7).

### F4 — The button's comment overstates the keyboard behaviour

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: src/components/PlaySpeakButton.tsx:6-7
- **Detail**: "Enter and Space never press it" is wrong: `stopPropagation` keeps the keys from the game, but a speaker focused with Tab is still pressed by Enter or Space, exactly like `PlayExitButton`. The behaviour is right; only the comment is off.
- **Fix**: Reword to "keeps Enter and Space to itself (they never reach the game)", as in `PlayExitButton`.
- **Decision**: FIXED — comment reworded: the button keeps Enter and Space to itself, as the exit arrow does.

### F5 — "Focus stays on the view" is tested only with a mouse

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: tests/e2e/play-speaker.spec.ts (beforeEach skips all but `chromium`)
- **Detail**: `preventDefault` on pointerdown (the "Cała plansza" pattern) keeps `click` on touch, but the Enter-after-speaker test runs only with a mouse on desktop Chromium.
- **Fix**: Leave it to the manual phone check; Enter matters only with a keyboard.
- **Decision**: SKIPPED — left to the manual phone check.

### F6 — Phase 2: two layout tests count every `button[aria-pressed]`

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence (next phase)
- **Location**: tests/e2e/money-on-screen-layout.spec.ts:63, tests/e2e/sudoku-on-screen-layout.spec.ts:93
- **Detail**: Once Kto ma więcej and Sudoku pass `speech` (with the mock, or on a desktop with a Polish voice), their palette counts will include the speaker.
- **Fix**: In phase 2, exclude the speaker as `coding-on-screen-layout.spec.ts` does (`:not([aria-label='${SPEAKER}'])`).
- **Decision**: DEFERRED — fix in phase 2 (queued in `follow-ups/review-fixes.md`).
