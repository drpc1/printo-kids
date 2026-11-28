<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Nowe rodziny póz Poziomu 4 karty Cienie

- **Plan**: context/changes/shadows-poses-families/plan.md
- **Scope**: Phases 1–2 of 3 (commit 36542909; Faza 3 zawiera ten przegląd i wydruk)
- **Reviewed phases**: 1, 2
- **Date**: 2026-11-28
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warnings, 2 observations

Przegląd zrobiony lokalnie na małym diffie (kod: 7 plików, reszta to dane i dokumenty), bez agentów pomocniczych. Bramki z planu uruchomione w tej sesji: `npm test` (2094 pass), `npm run lint`, `npx astro check`, `npm run depcruise`, e2e „Cienie” (17 pass).

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | WARNING |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

## Findings

### F1 — Brak wczytywania obrazków z góry, mimo planu

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Plan Adherence
- **Location**: src/components/ShadowsGenerator.tsx (brak efektu), plan.md Faza 2 pkt 4
- **Detail**: Plan wymagał wczytania obrazków rodziny przed rysowaniem i drukiem, jak `moneyImagePaths` w `MoneyGenerator.tsx:57`. Nie zrobiłem tego: podgląd ładuje te same obrazki, ale Drukuj jest aktywne od razu po „Generuj", więc na wolnym łączu druk tuż po wygenerowaniu mógłby pominąć jeszcze niewczytany obrazek.
- **Fix**: Dodać w `ShadowsGenerator` efekt, który przy poziomie 4 wczytuje wszystkie obrazki i cienie rodzin rastrowych (`new Image().src`), jak karta „Kto ma więcej" robi z banknotami.
  - Strength: Zgodne z planem i istniejącym wzorcem; obrazki są w cache zanim padnie pierwsze Generuj.
  - Tradeoff: Jednorazowo ok. 4,4 MB przy wejściu na Poziom 4.
  - Confidence: MED — wzorzec działa dla pieniędzy, nie mierzyłem czasu na wolnym łączu.
  - Blind spot: Safari na iOS może ograniczać cache, wydruk w Safari to osobny test (3.2).
- **Decision**: FIXED — efekt w ShadowsGenerator wczytuje 66 obrazków przy Poziomie 4 (SHADOW_RASTER_PATHS); sprawdzone: 66 PNG pobranych przed pierwszym Generuj

### F2 — Cień rastrowy ma inny odcień niż cienie wektorowe

- **Severity**: ℹ️ OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: scripts/shadows-cutout.mjs (kolor 17,17,17), src/components/ShadowsSheet.tsx
- **Detail**: Cienie wektorowe rysują się kolorem `--foreground` (ciemny brąz), cienie rastrowe są czystą czernią #111. Karta bierze jedną rodzinę, więc nie widać różnicy na jednej karcie.
- **Fix**: Zostawić (czarny cień jest zgodny z PRD „czarne cienie").
- **Decision**: SKIPPED — zostaje jak jest

### F3 — Skrypt wycinania zależy od kolejności wykrytych rysunków i współrzędnych

- **Severity**: ℹ️ OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Architecture
- **Location**: scripts/shadows-cutout.mjs (`cuts`, `noses`, `rotate`, `flip`, `drop`)
- **Detail**: Poprawki (cięcia bałwanków, czubek rakiety, odbicie kota, obrót rakiety) są wpisane jako numer rysunku i piksele arkusza. Nowy arkusz użytkowniczki wymaga ręcznego dobrania tych wartości; skrypt opisuje to w nagłówku.
- **Fix**: Zostawić; przy dodawaniu nowych póz dostroić konfigurację.
- **Decision**: SKIPPED — zostaje jak jest
