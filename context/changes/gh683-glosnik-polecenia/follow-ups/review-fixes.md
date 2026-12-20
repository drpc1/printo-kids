# Review fixes

## From impl-review-phase-1 (2026-12-20)

- [ ] F6 (phase 2): `tests/e2e/money-on-screen-layout.spec.ts:63` and `tests/e2e/sudoku-on-screen-layout.spec.ts:93` count every `button[aria-pressed]` as a palette tool. When those cards pass `speech`, exclude the speaker as `coding-on-screen-layout.spec.ts` does (`button[aria-pressed]:not([aria-label='${SPEAKER}'])`), and check the other on-screen layout specs for the same count.
