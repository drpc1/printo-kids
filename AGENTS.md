# Repository Guidelines

PrintoKids is an Astro 7 SSR app (React 19 islands, TypeScript, Tailwind 4, Cloudflare adapter) that generates a solvable A4 maze, previews it, and prints it. Product and stack lock: @context/foundation/prd-index.md (summary, hard rules, map of where each card lives in the PRD) and @context/foundation/tech-stack.md. The full PRD `context/foundation/prd.md` is about 285 KB and is deliberately not imported: find a section by heading with Grep (`^### US-`, `^### Karta `), then Read only that range. Do not Read it whole.

## Hard rules

- MVP has no accounts, payments, AI, or backend jobs. Keep maze and optional child-profile data on-device: profiles, card settings and the remembered language (`printo-kids:language`, written only by the language switch) are never sent anywhere, except the speaker sentence in the next rule, which can reveal a card's level and mode. The one third-party script is Cloudflare Web Analytics, a page-view counter loaded on production only (@src/lib/analytics.ts); the browser sends it page-view data such as the page URL and IP, and the app passes it no profile or settings data. Do not add other third-party scripts.
- The speaker of the game view (GitHub 683) reads the card's fixed instruction with the browser's own speech synthesis (`speechSynthesis`), in a voice of the instruction's language (`pickVoice`, @src/lib/play/speech-voice.ts), which is the page's language because every instruction is translated. With a network voice (when the device has no local voice for the instruction's language) the browser sends that sentence to its voice service, and the sentence can reveal the card's level and mode; the app passes it no profile, name or other settings. On "Zegar" (Odczytaj, 24 h) a second speaker reads the word of the part of the day ("rano") the same way, never the hour or the child's answer.
- The page's language comes from its address (`/pl/…`, `/en/…`); an address without a prefix is the Polish alias. Polish and English are live on production. A language in preparation (`inProduction: false` in @src/i18n/languages.ts, today German, Spanish, Portuguese and French) works locally, in e2e and on staging, and gives 404 on the production host, with no switch or `hreflang` to it there (`availableLanguages`).
- Never commit `.env` or `.dev.vars`.
- Merge Tailwind classes with `cn()` from `@/lib/utils` (@src/lib/utils.ts). Do not concatenate class strings.
- Do not add Next.js `'use client'` (or similar) directives. `astro/no-set-html-directive` is an ESLint error (@eslint.config.js).

## Commands

Run from the repo root on Node 22.14.0 (@.nvmrc). Scripts: @package.json.

- `npm run dev` — Cloudflare workerd local server
- `npm run lint` / `npm run lint:fix` — ESLint with type-checked rules
- `npm run format` — Prettier (Astro + Tailwind plugins, @.prettierrc.json)
- `npm run build` / `npm run preview` — production SSR build and preview
- `npm test` — Node's built-in test runner (`node --test`) on the files named in the `test` script (@package.json)
- `npm run smoke` — HTTP check of the product page against a running server (`BASE_URL`, default `http://localhost:4321`)
- `npm run depcruise` — dependency rules for `src` and `tests` (@.dependency-cruiser.cjs). `depcruise:html`, `depcruise:graph`, `depcruise:graph:archi` and `depcruise:focus` write reports; the HTML files stay untracked.

Husky lint-staged runs `eslint --fix` on `*.{ts,tsx,astro}` and `prettier --write` on `*.{json,css,md}`.

## Reading files

Bulk reads in the first steps are what fills a session's context, not the files loaded at the start. This section overrides the 10x skills where they say to read files fully or never to use `limit`/`offset`.

- Search first (Grep), then Read only the range you need. Read a whole source file only when you are about to change it or it is short (under ~150 lines).
- In a session for one phase, read from `plan.md` the sections before the first phase, that phase, Testing Strategy and its part of `## Progress`; skip the other phases. Open `research.md` and `decisions.md` by heading, for a question the phase raises. Read a document whole when it is the subject of the session: the research when writing the plan, the plan when reviewing the plan.
- Do not join several whole files in one `cat`, and do not send several such commands in one step. Keep the output of a command under ~8,000 characters (`grep -n`, `sed -n`, `git diff --stat` before the full diff). For tests, lint and builds, print the failures and the summary; never cut the output so that a failure is hidden.
- Do not read again what is already in the context, unless the file has changed since.
- Look at a rendered card or page at half size first (an A4 preview about 600 px wide); a full-size A4 image costs about four times as much. Open full size, or a crop at full resolution, only to judge a detail the small one does not show, such as line thickness or small print.
- Planning and implementation run in separate sessions. When the plan is approved, stop and give the user a short brief for a new session (change id, phase, branch) instead of starting `/10x-implement` in the same one, unless the user asks to go on here. The plan file carries everything the next session needs; if it does not, fix the plan.
- When a question needs a sweep of many files and only the conclusion matters, give it to a read-only search subagent (Explore in Claude Code) and ask for conclusions with `file:line`. It keeps the main context small but does not lower total usage, so do not use it for a few files.

## Structure and conventions

- `src/pages/` routes and `src/pages/api/` endpoints; `src/layouts/` Astro layouts; `src/components/` Astro + React; `src/components/ui/` shadcn new-york (@components.json); `src/lib/` helpers.
- Interface texts go through `t()` from `src/i18n/` (@src/i18n/t.ts). Polish (`src/i18n/messages/pl.ts`) is the source of keys, and every language in the registry needs all of them: the completeness test `src/i18n/messages.test.ts` turns red otherwise. The browser gets the dictionary of the page's language only: `src/layouts/Layout.astro` writes it into the HTML and `t()` reads it there through `#dictionaries` (`imports` in @package.json; the server, tests and scripts get all of them from `src/i18n/dictionaries.ts`). So in the browser call `t()` with the language of the page (`useLanguage()`), any other one throws, and never import a dictionary into `src` code (depcruise rule `dictionaries-only-through-t`). That dictionary is in the HTML of every page, so a text only `.astro` markup reads (descriptions, „Jak to działa”) goes into the page dictionary (`src/i18n/messages/pl-pages.ts`) and is read with `pageText()` (@src/i18n/page-text.ts); the depcruise rule `page-texts-only-on-server` keeps TypeScript modules from importing it.
- Name things in the domain language before you write code, tests or copy: term, meaning, name in code and how not to name it are in `context/domain/glossary.md`, a short index of parts in `context/domain/glossary/` (about 150 KB in all, deliberately not imported). Find a term with Grep across that folder (e.g. `^\| Zegar `), or Read only the part the index names for your task. Do not Read them all.
- Writing to the PRD: `context/foundation/prd.md` holds the rule in force, not its history. Dates, GitHub numbers, measurements, rejected variants and "after the mockup X was dropped" go into the change folder `context/changes/<id>/`, which is archived with the change. In the PRD keep at most a short reference "(decyzja RRRR-MM-DD, GitHub N)". When a change replaces a rule, rewrite the rule; do not add a dated paragraph next to it. A new card or user story also gets a row in `context/foundation/prd-index.md`.
- Import with `@/*` → `./src/*` (@tsconfig.json). Use Astro for static content and layout; React only when interactivity is required. Add shadcn pieces with `npx shadcn@latest add [name]`.
- API routes export uppercase `GET` / `POST`. Put shared DTOs in `src/types.ts`. Extract React hooks to `src/hooks/` (`@/hooks` in @components.json).
- A card generator page is a React island on `CardPage` (@src/components/CardPage.tsx) and `useCardPage` (@src/hooks/useCardPage.ts): it passes its settings controls, its sheet and what Generuj does, and does not copy the profile corner, the bar, Generuj or Drukuj. Its rules, layout in millimetres and SVG stay in its own module. The maze is a card like the others: its level lives in `cards.labirynt` of `CardSettingsMap` and the page reads it through `useCardSettings`. A stored top-level `level` (older profiles and last-used parameters) is read once into `cards.labirynt` by `parseStoredCards` and is not written again.
- Full SSR: `output: "server"` in @astro.config.mjs. Deploy with `npx wrangler deploy` (@wrangler.jsonc); see Branches and releases.

## Branches and releases

- `main` is the working branch and the staging environment: Workers Builds deploys the Worker `printo-kids-staging` from it (build variable `CLOUDFLARE_ENV=staging`, which turns on `X-Robots-Tag: noindex`). Pull requests go to `main`.
- `prod` is production: Workers Builds deploys the Worker `printo-kids` from it. Nothing is pushed to `prod` directly; its ruleset requires a pull request, `ci`, `smoke` and `e2e`, and only merge commits.
- Release: test staging with the checklist in `.github/PULL_REQUEST_TEMPLATE/release.md` (not imported; Read it only when preparing a release), open a PR `main` → `prod` titled "Wydanie RRRR-MM-DD" (`?template=release.md`), merge with a merge commit (no squash), then tag `vRRRR.MM.DD` (`.2` for a second release the same day).
- Urgent fix: branch from `prod`, PR into `prod`, then merge `prod` into `main` so the fix is not lost on staging.
- Environments are chosen at build time with `CLOUDFLARE_ENV` (one build per environment); do not pass `--env` to `wrangler deploy`. Non-production branch builds are off in both Workers, so there are no PR previews.

## Tests and CI

`npm test` is the product check (Node's built-in runner). Time budgets in tests (such as a card in under 5 s) measure CPU time with `cpuClock()` from @src/lib/cpu-clock.ts, not `performance.now()`: `node --test` runs files side by side and a build may run next to it, which wall-clock budgets fail on. Windows counts CPU time in ~16 ms steps, so time a budget under ~200 ms over many runs together and check the mean (as the `VerifiedCard.require` gate in `src/lib/card-contract.test.ts` does). `scripts/smoke.mjs` is the HTTP check of the product page, not that suite. Push and pull request to `main` and `prod` run @.github/workflows/ci.yml: job `ci` runs `npm run lint`, `npm run depcruise`, `npm test`, `npx astro check`, and `npm run build` (the build does not need Supabase secrets), a separate job `smoke` runs that HTTP check, and a job `e2e` runs Playwright on the Chromium projects (`chromium`, `phone-360`, `pixel-7`, `tablet-768`; WebKit `iphone-13` stays in the on-demand `e2e-phone.yml`). All three jobs fail the run when red. When every changed path is under `context/`, jobs `ci`, `smoke`, and `e2e` are skipped and count as success. A path outside `context/`, either side of a rename, or a failure while counting paths runs all three. Locally, `playwright.config.ts` reuses whatever already listens on port 4321 (`reuseExistingServer`), so a dev server from another checkout is tested instead of this code; set `E2E_PORT` to a free port to build and serve the current tree. Commit-message convention is unset.

## UI

- Screen colors are the role utilities from `src/styles/global.css` (`background`, `foreground`, `muted-foreground`, `primary`, `primary-foreground`, `card`, `destructive`, `border`, `ring`). A new color is a new token there; hexes inside the tweakcn block stay legal.
- Pages and components do not add hex colors, `--pk-*`, `bg-cosmic`, or Tailwind palette color classes. Arbitrary layout values such as `print:h-[297mm]` and `ring-[3px]` are not color literals and are not banned by this sentence.
- `@page` stays in `src/components/GeneratorShell.astro` (shell of the generator pages; the maze is at `/maze`, `/` becomes the card catalog). Inter and Lora stay names in the theme and are not loaded from a view.
- Base controls (button, dialog, switch, input) live in `src/components/ui`, the shadcn catalog. Check that catalog before writing a new one; add a missing one with `npx shadcn@latest add`. Controls of the card pages built from those pieces (`LevelChoice`, `CategoryChoice`, `SudokuChoice`, `SettingToggle`) live next to the cards in `src/components`.

## Mutation testing

Repo uses Stryker for selective mutation testing on risk-critical modules.
Run it only for code covered by the current change or a risk from test-plan.md,
prefer narrowed scope with --mutate "path/to/file.ts:start-end", and do not chase
100% mutation score. Survived mutants should be reviewed one by one: add an
assertion only when the mutant represents a user-visible or business-relevant bug.
Each scope has its own config in `stryker/` and a script `npm run mutate:<scope>` (add `-- --mutate "file:start-end"` to narrow it); how to repeat a run and the results are in `context/archive/2026-10-27-critical-paths-mutation-testing/reviews/stryker-results.md`, `context/archive/2026-10-31-gh224-stryker-on-new-maze/reviews/stryker-results.md` (scope `maze`), `context/archive/2026-11-10-m5-stryker-new-cards/reviews/stryker-results.md` (scopes `odd-one-out`, `money`, `pattern-lines`, `copy-drawing`; run one scope at a time and keep the computer awake), `context/archive/2026-11-23-stryker-m7-cards/reviews/stryker-results.md` (scopes `coding`, `shadows`, `size-order`, `number-maze` and a narrow `copy-drawing` for S-55; `shadows` takes hours, so narrow it to `card.ts`) `context/archive/2026-12-15-stryker-m8-on-screen-2/reviews/stryker-results.md` (scopes `on-screen-clock`, `on-screen-number-maze`, `on-screen-math-crossword`), `context/archive/2026-12-15-coding-on-screen/reviews/stryker-results.md` (scope `on-screen-coding`), `context/archive/2026-12-26-clock-read-on-screen/reviews/stryker-results.md` (scope `on-screen-clock` narrowed to `clock/read-play.ts`), `context/archive/2026-12-28-count-on-screen/reviews/stryker-results.md` (scope `on-screen-count`), `context/archive/2026-12-31-maze-shapes/reviews/stryker-results.md` (scope `maze` narrowed to the maze shapes) and `context/foundation/test-plan.md` §5a.
