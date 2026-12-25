<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: English version (S-72), faza 7a

- **Plan**: context/changes/english-version/plan.md
- **Scope**: Phase 7 of 7, tylko §1–§3 i angielska miniatura „Kto ma więcej” (§4 i §5 to faza 7b)
- **Reviewed phases**: none
- **Date**: 2026-12-25
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warning, 2 observations

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

Przegląd zrobiony w tej samej sesji co kod, bez osobnych recenzentów. Faza 7 nie jest sprawdzona w całości, stąd `Reviewed phases: none`.

## Doprecyzowania planu (bez wpływu na zakres)

- §2 nie przeniósł żadnego tekstu: po fazach 1–6 w `src` poza słownikiem zostały tylko nazwy wewnętrzne, dane testów i komentarze. Lista jest na końcu `translation-review.md`.
- `english-cards.spec.ts` pomija przełącznik języka (`lang="pl"`), który nazywa polski po polsku, oraz „zł” i „złoty” jako nazwę waluty. Sudoku przed zmianą poziomu przechodzi na większą planszę, bo 4×4 ma jeden poziom.
- Angielska miniatura w funtach ma inne kupki niż polska (te same ziarno, inne nominały) i znak £ jak czarny rysunek w `MoneyPile.tsx`.

## Findings

### F1 — Arkusz oznaczał słowa pory dnia tylko jako druk

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: scripts/translation-review.mjs (`ON_SCREEN_CAPTIONS`)
- **Detail**: `sheet.zegar.partOfDay.*` rysuje też widok gry „Zegar” (`ClockPlayBoard.tsx`), a kolumna „Gdzie widać” mówiła „druk”.
- **Fix**: Dodać cztery klucze do napisów widocznych na ekranie i przebudować arkusz.
- **Decision**: FIXED

### F2 — „Share feedback” prowadzi do polskiego formularza

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/i18n/messages/en/common.ts (`footer.feedbackUrl`)
- **Detail**: Plan fazy 1 zostawił angielski formularz użytkowniczce. Przed włączeniem angielskiego na produkcji trzeba adresu albo zgody na polski.
- **Fix**: Decyzja w przeglądzie tłumaczenia (punkt 1 arkusza), przed fazą 7b.
- **Decision**: PENDING

### F3 — Grep §2 nie jest skryptem w repo

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: context/changes/english-version/translation-review.md (wyjątki)
- **Detail**: Przeszukanie poszło jednorazowym skryptem (drzewo TypeScript bez komentarzy). Lista wyjątków jest wpisana w `translation-review.mjs`, więc nowy polski napis jej nie zmieni sam. Angielskie strony pilnują `english-cards.spec.ts` i `english-play.spec.ts`.
- **Fix**: Zostawić. Stała reguła byłaby osobną zmianą.
- **Decision**: ACCEPTED

## Sprawdzenia

- `npm test`: 2972 przeszło, 0 błędów. `npx astro check`: 0 błędów. `npm run lint`: 0 błędów (1 ostrzeżenie w `context/archive`, sprzed zmiany). `npm run depcruise`: czysto. `npm run build`: przechodzi.
- Smoke na `npm run preview`: zielony, po 16 stron kart w obu katalogach.
- Pełne e2e na `chromium`, `phone-360`, `pixel-7`, `tablet-768`: 1530 przeszło, 1218 pominiętych przez same specy, 0 błędów.
- `npm run thumbnails`: zmienia się tylko `public/thumbnails/en/pieniadze.svg`.

Świadome zepsucie kodu: „Postać” w angielskim słowniku — `english-cards.spec.ts` zrobił się czerwony, słownik przywrócony.
