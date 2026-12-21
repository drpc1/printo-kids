<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Wielojęzyczność - fundament (F-04)

- **Plan**: context/changes/i18n-foundation/plan.md
- **Scope**: Phase 2 of 5
- **Reviewed phases**: 2
- **Date**: 2026-12-21
- **Verdict**: NEEDS ATTENTION
- **Findings**: 0 critical, 2 warnings, 5 observations

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | WARNING |
| Architecture        | WARNING |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

Bramki (commit 28c7e586):

- `npm test`: 2702 pass, 0 fail, 1 skipped.
- lint: 0 errors.
- depcruise, `astro check` i build: czyste.
- smoke: 22 z 22.
- e2e Chromium (chromium, phone-360, pixel-7, tablet-768): 1384 passed, 1 failed. Błąd dotyczył `math-crossword.spec.ts:81` na phone-360 (Poziom 5, pod obciążeniem). Powtórzony sam 6 razy: 6 z 6 przechodzi.
- Break-check: `parseLanguagePath` i `localizedPath` zepsute, testy czerwone, pliki przywrócone.
- 2.5 i 2.6 sprawdzone w przeglądarce na lokalnym podglądzie.

Dryf względem planu: brak. Adaptacje są nieszkodliwe:

- język jako pierwszy parametr `cardSummaries`;
- `languageHead.lang`;
- przycinanie końcowego slasha;
- skrypt tylko na aliasie i tylko gdy jest inny dostępny język;
- `rest + search` w rewrite.

Nic z faz 3–5 nie weszło. Wszystkie linki wewnętrzne idą przez `localizedPath`.

## Findings

### F1 — Smoke sprawdza `lang="pl"` także w `hreflang="pl"`

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: scripts/smoke.mjs:79, scripts/smoke.mjs:85
- **Detail**: `actual.body.includes('lang="pl"')` przechodzi także przy złym `<html lang>`, bo strona ma `<link … hreflang="pl">`. Sprawdzenie `en-GB` jest szczelne (hreflang to `"en"`).
- **Fix**: Sprawdzać `<html lang="pl"` (i dla spójności `<html lang="en-GB"`).
- **Decision**: FIXED (sprawdzenie `<html lang="pl"` i `<html lang="en-GB"`, smoke 22/22)

### F2 — `%` w adresie z prefiksem daje 500

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/middleware.ts:15
- **Detail**: `context.url.pathname` jest już zdekodowane, więc `/pl/100%25` daje `rest = "/100%"`, a `next("/100%")` rzuca w `findRouteToRewrite` („Invalid URL encoding”). Wynik to 500 z pustą treścią i bez `X-Robots-Tag`. Potwierdzone na podglądzie: `/pl/100%25` daje 500, `/100%25` daje 404.
- **Fix**: Rozbierać surową, zakodowaną ścieżkę (`new URL(context.request.url).pathname`), żeby rewrite dostał `rest` zakodowane; przypadek `/pl/100%25` → 404 w smoke.
- **Decision**: FIXED (middleware rozbiera surową, zakodowaną ścieżkę z `context.request.url`; smoke `/pl/100%25` → 404)

### F3 — Faza 3 nie wymienia zamiany `DEFAULT_LANGUAGE` w ProfileCorner

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Architecture
- **Location**: src/components/ProfileCorner.tsx:585, plan.md Phase 3
- **Detail**: Faza 2 zostawia `profileCardGroups(DEFAULT_LANGUAGE, …)` z zapowiedzią „hook w fazie 3”. Changes Required fazy 3 tego nie wymienia. Bez tego linki podsumowania profilu na `/en/…` prowadzą na `/pl/…`.
- **Fix**: Dopisać w fazie 3 planu zamianę na `useLanguage()` i przypadek e2e: link podsumowania profilu na `/en/` zaczyna się od `/en/`.
- **Decision**: FIXED (dopisane do fazy 3 planu: Changes Required 3 i przypadek e2e; follow-ups/review-fixes.md)

### F4 — Stare polskie przekierowania z prefiksem dają 404

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: astro.config.mjs redirects
- **Detail**: `/pl/labirynt` i `/en/labirynt` dają 404. `/labirynt` nadal daje 301. Stare linki nie miały prefiksu, a plan zakłada 404 dla `/en/labirynt`.
- **Fix**: Bez zmiany; zgodne z planem.
- **Decision**: ACCEPTED (zgodne z planem; stare linki nie mają prefiksu)

### F5 — Bramka produkcji otwiera angielski na każdym innym hoście

- **Severity**: OBSERVATION
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Safety & Quality
- **Location**: src/i18n/languages.ts `availableLanguages`, src/lib/production-host.ts
- **Detail**: Angielski znika tylko na `PRODUCTION_HOSTNAME`. Gdyby produkcja dostała własną domenę, pokazałaby `/en/…`, `hreflang="en"` i skrypt przeniesienia, zanim język jest gotowy.
- **Fix A ⭐ Recommended**: Komentarz przy `PRODUCTION_HOSTNAME`: nowa domena produkcji musi trafić tutaj (także do analityki, która ma tę samą zależność).
  - Strength: Zero zmian zachowania; ta sama zależność już istnieje dla analityki.
  - Tradeoff: Opiera się na pamięci przy dodaniu domeny.
  - Confidence: HIGH — dziś jest jeden host produkcji, podglądy gałęzi są wyłączone.
  - Blind spot: Brak.
- **Fix B**: Zamknąć bramkę: angielski tylko na localhost i przy `ENVIRONMENT === "staging"`.
  - Strength: Nowa domena produkcji nie odsłoni języka przez pomyłkę.
  - Tradeoff: `availableLanguages` potrzebuje zmiennej środowiska; w przeglądarce (przełącznik w fazie 3) jej nie ma, więc listę musi podać serwer.
  - Confidence: MEDIUM — zmienia kontrakt używany przez fazę 3.
  - Blind spot: Inne lokalne hosty (np. IP w sieci przy teście na telefonie).
- **Decision**: FIXED via Fix A (komentarz w src/lib/production-host.ts)

### F6 — Przeniesienie może na chwilę pokazać polską stronę

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/layouts/Layout.astro:31-38
- **Detail**: `location.replace` jest asynchroniczne. Na wolnej sieci może mignąć polska strona. Na produkcji skryptu dziś nie ma.
- **Fix**: Bez zmiany teraz; sprawdzić w e2e fazy 3 (`language.spec.ts`) i na telefonie.
- **Decision**: ACCEPTED (sprawdzić w fazie 3; follow-ups/review-fixes.md)

### F7 — Krok smoke `/en/maze` nie przejdzie na produkcji

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: scripts/smoke.mjs:88-93
- **Detail**: Smoke z `BASE_URL` na produkcji dostałby 404 na `/en/maze`. CI uruchamia smoke tylko na localhost.
- **Fix**: Komentarz przy kroku, że smoke biegnie poza hostem produkcji.
- **Decision**: FIXED (komentarz przy kroku smoke)
