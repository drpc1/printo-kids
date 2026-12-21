<!-- PLAN-REVIEW-REPORT -->

# Plan Review: Pory roku na kartach i postaciach: mechanizm i zima

- **Plan**: `context/changes/gh345-seasons-winter/plan.md`
- **Mode**: Deep (jeden podagent weryfikujący 7 twierdzeń + własny skan spójności)
- **Date**: 2026-11-10
- **Verdict**: REVISE → SOUND po poprawkach (naniesione w planie i briefie tego samego dnia)
- **Findings**: 1 critical, 4 warnings, 1 observation

## Verdicts

| Dimension             | Verdict |
| --------------------- | ------- |
| End-State Alignment   | WARNING |
| Lean Execution        | PASS    |
| Architectural Fitness | WARNING |
| Blind Spots           | WARNING |
| Plan Completeness     | WARNING |

## Grounding

18/18 ścieżek ✓, 7/7 symboli ✓, brief↔plan ✓ (po poprawkach), Progress↔kryteria 50/50 ✓. `docs/reference/contract-surfaces.md` nie istnieje (krok pominięty).

## Findings

### F1 — `season` w stanie hooka trafiłby do `localStorage`

- **Severity**: ❌ CRITICAL
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Architectural Fitness
- **Location**: Faza 3, pkt 4–5; Critical Implementation Details
- **Detail**: Plan zakładał, że `parseCard` (chodzi po polach domyślnych) „pominie” `season`. To dotyczy tylko odczytu. `cardSettingsOf` (`card-settings.ts:122-124`), `withCardSettings` (`:127-135`) i `normalizeCard` zachowują dodatkowe klucze, a `writeLastUsedCards`, `updateProfiles` i `profileToCreate` zapisują dane bez parsowania. `remember()` (`useCardSettings.ts:113-118`), `persist` i `newProfileCards` (`:153`) przepuściłyby `season` do magazynu. `switchTo` (`:120-124`) z kolei gubi `season`, więc po przełączeniu profilu silnik dostałby domyślny zakres. Test „JSON bez `season`” nie był wykonalny w `node --test` (brak infrastruktury testów hooków).
- **Fix** (zastosowana): hook trzyma stan w kształcie zapisywanym, a zwraca `{ ...stan, season }` przez czystą funkcję `withSeason` (stan początkowy, wynik `remember`, argument `onSwitch`); `persist` i `newProfileCards` dostają kształt bez `season`. Test: czysta funkcja w `node --test` plus surowy JSON w e2e.
  - Strength: brak ścieżki, którą klucz mógłby przecieknąć; testowalne.
  - Tradeoff: dwa kształty ustawień w hooku.
  - Confidence: HIGH — cytowane linie zweryfikowane.
  - Blind spot: None significant.
- **Decision**: FIXED (rekomendowana poprawka, bez triage użytkowniczki)

### F2 — domyślny zakres „cały katalog” działa w trybie fail-open

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Architectural Fitness
- **Location**: Critical Implementation Details; Faza 3 pkt 3
- **Detail**: Gdyby jakaś ścieżka pominęła `season` (np. wspomniane przełączenie profilu), silnik pokazałby bałwana także poza zimą, bez błędu. Dodatkowo `scripts/build-thumbnails.mjs` (4 miejsca) losuje z całego katalogu, więc nowe szablony przesunęłyby ziarna miniatur.
- **Fix A ⭐ Recommended** (zastosowana): domyślny zakres `none` (bez obiektów sezonowych), pełny katalog tylko jawnie (`any`: walidacja `copy-drawing/card.ts:55` i testy pełnego katalogu)
  - Strength: błąd daje brak zimy, nie zimę w lipcu; miniatury bez zmian.
  - Tradeoff: testy przechodzące po całym katalogu muszą podać `any` jawnie.
  - Confidence: HIGH.
  - Blind spot: pominięcie `any` w teście zimowych obiektów sprawi, że nie będą pokryte (stąd kryterium 4.4).
- **Fix B**: zostawić `any` jako domyślny i dodać tylko test na typie
  - Strength: zero zmian w istniejących testach.
  - Tradeoff: cichy błąd w produkcji.
  - Confidence: MED.
  - Blind spot: ścieżki spoza hooka.
- **Decision**: FIXED via Fix A

### F3 — lista plików Fazy 3 niepełna

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Completeness
- **Location**: Faza 3
- **Detail**: Brakowało drugiego miejsca w `symmetry/engine.ts:83` (kontrola wyczerpania), `dictation/engine.ts:81` (`dictationVariantCount`), `catalog-badges.ts` z wywołaniem w `CardCatalog.astro:40-47` oraz testów `card-summary.test.ts` i `catalog-badges.test.ts`; nie było też opisu zachowania `categoryChoicesFor` bez pory.
- **Fix** (zastosowana): dopisane do pliku listy i kontraktów Fazy 3.
- **Decision**: FIXED

### F4 — `sessionStorage` bez ochrony przed błędem

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Blind Spots
- **Location**: Faza 3 pkt 2
- **Detail**: To byłoby pierwsze użycie `sessionStorage` w kodzie produkcyjnym; sam odczyt właściwości może rzucić `SecurityError` (precedens: `CardCatalog.astro:40-47`, biblioteki mają `try/catch` z wstrzykniętym storage).
- **Fix** (zastosowana): dostęp do `window.sessionStorage` i `getItem`/`setItem` w `try/catch`, przy błędzie pora z daty; kryterium 3.3 rozszerzone.
- **Decision**: FIXED

### F5 — brak ścieżki wydania przed 1 grudnia

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: End-State Alignment
- **Location**: Faza 9; Open Risks w briefie
- **Detail**: Cel „gotowe przed 1 grudnia” wymaga wydania `main` → `prod` (AGENTS.md: lista z `release.md`, PR z merge commitem, tag). Plan kończył się na wydruku.
- **Fix** (zastosowana): kryterium ręczne w Fazie 9, ryzyko terminu w briefie (wąskie gardło: akceptacja makiety).
- **Decision**: FIXED

### F6 — rollback i migracja opisane zbyt optymistycznie

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Blind Spots
- **Location**: Migration Notes
- **Detail**: Stara karta przeglądarki odczyta `pora-roku` jako „Wszystkie”, ale jej następny zapis przepisze wybór. Brakowało też zdania o wycofaniu (usunięcie wpisu zimy w tabeli).
- **Fix** (zastosowana): Migration Notes poprawione.
- **Decision**: FIXED
