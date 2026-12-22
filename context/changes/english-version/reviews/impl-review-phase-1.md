<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Wersja angielska (S-72, GitHub 700)

- **Plan**: context/changes/english-version/plan.md
- **Scope**: Phase 1 of 7
- **Reviewed phases**: 1
- **Date**: 2026-12-22
- **Verdict**: NEEDS ATTENTION
- **Findings**: 0 critical, 1 warning, 5 observations

Commit 6288991a against 6b0457be. Kryteria automatyczne fazy 1: `npm test` 2734 pass / 0 fail, `npx astro check` 0 błędów, `npm run lint` i `npm run depcruise` czyste, `npm run build` przechodzi, e2e `catalog how-it-works english-catalog language` 54 passed (146 pominiętych z założenia projektu), smoke zielony. Punkty ręczne 1.7 i 1.8 potwierdziła użytkowniczka 2026-12-22 (w trakcie poprawiła podtytuł i układ tagów miniatur). Polskie teksty: 177 porównań starego i nowego wyniku, 0 różnic.

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | WARNING |
| Scope Discipline    | PASS    |
| Safety & Quality    | WARNING |
| Architecture        | PASS    |
| Pattern Consistency | WARNING |
| Success Criteria    | PASS    |

## Findings

### F1 — Teksty tylko z serwera trafiają do paczki JS każdej strony

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Safety & Quality
- **Location**: src/i18n/messages/pl.ts:13, src/i18n/messages/en.ts:8, src/lib/cards.ts:1-3
- **Detail**: Oba słowniki trafiają do jednego wspólnego fragmentu klienta (`paths.<hash>.js`: 520 B → 36,3 KB, gzip 340 B → 11,7 KB). Importują go skrypt katalogu, `LanguageSwitch`, `PlayShell` i `card-summary`, więc ładuje go każda strona, także na produkcji. Pomiar buildów 6b0457be → 6288991a (gzip): katalog 84,1 → 92,4 KB (+10%), `/maze` 93,1 → 101,4 KB, `/sudoku` 107,4 → 115,6 KB, `/how-it-works` 13,6 → 24,6 KB (+80%). Około 33 z 36 KB to teksty czytane tylko na serwerze: `card.*.description`, `page.*.description` i cały moduł `howItWorks`, w obu językach. Przeglądarka używa tylko tytułów, szablonu nazwy plakietki, `play.readInstruction` i `language.switchLabel`. Plan odkłada decyzję o paczce do porównania buildów przed i po fazie 2, a ten wzrost byłby już w punkcie wyjścia.
- **Fix A ⭐ Recommended**: Słownik tylko serwerowy dla obszarów czytanych w `.astro` (`howItWorks`, opisy kart i stron), poza `MESSAGES` dostępnym dla wysp, z tym samym testem kompletności.
  - Strength: zabiera ok. 33 KB surowo (ok. 10 KB gzip) z każdej strony bez zmiany `t()` ani wysp; liczby fazy 1 zapisane w PR jako punkt odniesienia dla fazy 2.
  - Tradeoff: dwa wejścia do słownika (np. `t` i `tServer` albo osobny typ klucza) i reguła depcruise, która nie pozwala wyspom importować słownika serwerowego.
  - Confidence: MED — moduły obszarów już są; trzeba sprawdzić, że `cards.ts` (importowany przez wyspy) nie potrzebuje opisów, tylko tytułów.
  - Blind spot: faza 2 doda teksty pasków i poziomów, które wyspy muszą mieć; to i tak wraca do pytania o ładowanie słownika języka strony.
- **Fix B**: Zapisać liczby fazy 1 w PR i podjąć decyzję o ładowaniu tylko słownika języka strony na początku fazy 2, przed dodaniem kilkuset kluczy.
  - Strength: jedna decyzja zamiast dwóch; ładowanie per język oszczędza najwięcej po fazie 2.
  - Tradeoff: do tego czasu każda strona niesie +8 KB gzip; skrypt katalogu bierze język z `<html lang>` w czasie działania, a `t()` jest synchroniczne, więc to większa przebudowa.
  - Confidence: MED — pomiar jest pewny, koszt przebudowy niezmierzony.
  - Blind spot: wpływ na czas pierwszego renderu wysp.
- **Decision**: FIXED (Fix A). Słownik stron `src/i18n/messages/{pl,en}-pages.ts` (moduły `pages`, `howItWorks`), `pageText()` w `src/i18n/page-text.ts`, reguła depcruise `page-texts-only-on-server` (sprawdzona celowym importem w `LanguageSwitch.tsx`: błąd). Po zmianie `paths.*.js` 36 299 → 3 656 B, gzip 11 718 → 1 532 B; z tekstów stron w przeglądarce zostało tylko „How it works” ze stopki. `npm test` 2739 pass / 0 fail, `astro check` 0 błędów, depcruise czysty, e2e 54 passed.

### F2 — Angielskie akapity o głośniku opisują stan po fazie 6

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/i18n/messages/en/how-it-works.ts:17-18, :49-50
- **Detail**: `howItWorks.onScreen.speaker` i `howItWorks.data.speaker` mówią o angielskim głosie, zgodnie z planem („głos języka strony”). Do fazy 6 widok gry na `/en/` czyta polskie polecenie polskim głosem, więc na stagingu strona „How it works” opisuje inny głos i inny warunek wysłania zdania do usługi głosu. Angielski nie jest na produkcji, a faza 7 (flaga) idzie po fazie 6, więc dotyczy to tylko stagingu i pracy lokalnej.
- **Fix**: Bez zmiany kodu; przy przełączeniu flagi w fazie 7 sprawdzić, że faza 6 jest zmergowana (już wynika z kolejności faz).
- **Decision**: ACCEPTED. Akapity zostają; w planie (faza 7, „Włączenie”) dopisany warunek: faza 6 zmergowana przed zmianą flagi.

### F3 — Lista kart na ekranie po angielsku bez „and”

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/pages/how-it-works.astro:14-17
- **Detail**: Plan §4 każe łączyć tytuły przez `Intl.ListFormat(tag, { type: "conjunction" })`. Kod łączy przecinkami we wszystkich językach, bo polski e2e (`how-it-works.spec.ts:224`) pinuje listę bez „i”, a polski tekst nie może się zmienić. Po angielsku wychodzi „…, Sudoku, Who has more”.
- **Fix**: Zapisać odstępstwo w planie (notatka przy fazie 1), żeby faza 7 i przegląd tłumaczenia go nie traktowały jako błąd; ewentualna zmiana na „i” / „and” to decyzja z przeglądu tłumaczenia w fazie 7 razem z testem.
- **Decision**: FIXED (w planie). Faza 1, `how-it-works.astro`: przecinki w obu językach jako odstępstwo, „and” / „i” do przeglądu tłumaczenia w fazie 7.

### F4 — Pomocnik e2e bez nagłówka Provenance

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: tests/e2e/thumbnail-tags.ts:1
- **Detail**: Sąsiednie pliki e2e (`speech-mock.ts`, `english-catalog.spec.ts`) zaczynają się od `// Provenance: …`; nowy pomocnik nie.
- **Fix**: Dodać `// Provenance: english-version (phase 1; S-72, GitHub 700)` na początku pliku.
- **Decision**: FIXED. Nagłówek dopisany w pierwszej linii pliku.

### F5 — Nieznany klucz daje mylący błąd liczby mnogiej

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/i18n/message.ts (`formatMessage` / `pluralForm`), src/lib/cards.ts (`cardPageDescription`)
- **Detail**: `t(language, \`page.${id}.description\`)` jest bezpieczne typami (`CardKindId`daje unię kluczy). Gdyby jednak w czasie działania przyszedł nieznany klucz,`formatMessage`dostaje`undefined` i rzuca „A plural message needs a numeric parameter {count}”, co prowadzi w złą stronę. Kolejne fazy dodają więcej kluczy składanych z id (poziomy, tryby).
- **Fix**: `t()` rzuca `Unknown message key: <key>`, gdy słownik nie ma klucza, z testem w `t.test.ts` / `messages.test.ts`.
- **Decision**: FIXED. `messageOf` w `src/i18n/message.ts` rzuca `Unknown message key: <klucz>` (także dla kluczy z `Object.prototype`), używany przez `t()` i `pageText()`; testy w `messages.test.ts` (kontrola na złamanym kodzie: 2 czerwone).

### F6 — Polskie plakietki na `/en/` do fazy 2

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/lib/card-summary.ts:41 (`UNUSED_DETAIL = "domyślne"`, `summaryParts`)
- **Detail**: Tytuły i kolejność w plakietkach i oknie profilu idą już za językiem strony, ale tekst plakietki (poziom, „domyślne”) jest polski, więc nazwa dostępna miniatury na `/en/` łączy angielski tytuł z polską plakietką. Zgodne z planem (faza 2 §5), ale e2e fazy 2 tego nie wymienia.
- **Fix**: W fazie 2 `english-card-page.spec.ts` (albo `english-catalog.spec.ts`) sprawdza angielski tekst plakietki i nazwę dostępną miniatury na `/en/`.
- **Decision**: FIXED (w planie). Faza 2, §6 „E2E strony karty po angielsku”: test sprawdza angielską plakietkę i nazwę dostępną miniatury na `/en/`.

## Triage

2026-12-22: Fixed F1 (Fix A), F4, F5; fixed in plan F3, F6; accepted F2. After the fixes: `npm test` 2741 pass / 0 fail, `npx astro check` 0 errors, `npm run lint` 0 errors (1 old warning in `context/archive`), `npm run depcruise` clean, e2e `catalog how-it-works english-catalog language` 54 passed.
