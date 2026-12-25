<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: English version (S-72)

- **Plan**: context/changes/english-version/plan.md
- **Scope**: Phase 5 of 7
- **Reviewed phases**: 5
- **Date**: 2026-12-25
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warning, 3 observations

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | WARNING |

Przegląd zrobiony w tej samej sesji co kod, bez osobnych recenzentów.

## Doprecyzowania planu (bez wpływu na zakres)

- Zapis bez waluty zostaje bez waluty po odczycie (`StoredMoneySettings`), a uzupełnia ją dopiero `cardSettingsOf(language, …)`. Inaczej zapis innej karty na `/en/…` utrwaliłby w starym profilu funty, których nikt nie wybrał.
- `withCardSettings` też dostaje `language`, bo zaczyna od ustawień widocznych na pasku.
- „Jak to działa” wymienia waluty w tej samej kolejności co pasek, a opis karty w obu językach wymienia funty.
- Suma kupki na poziomie trudnym zostaje do 200, jak w innych walutach (najwyżej 4 banknoty w kupce).
- Funty nie mają plakietki z wartością: duża cyfra stoi na środku banknotu i jest czytelna także w szarości. Ostateczna ocena należy do wydruku 5.4.

## Findings

### F1 — Czytelność kolorowych monet potwierdzi dopiero wydruk

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: public/money/1gbp.png, public/money/2gbp.png
- **Detail**: Cyfra monety jest złota na srebrnym tle, z brązowym konturem, i na kartce ma ok. 3,3 mm. Sprawdzone tylko na ekranie i w PDF.
- **Fix**: Wydruk 5.4 w kolorze i na drukarce czarno-białej. Gdyby £1 i £2 się myliły, dodać plakietkę jak przy dolarach.
- **Decision**: PENDING (wydruk użytkowniczki, 5.4)

### F2 — Zmiana innego ustawienia karty zapisuje też walutę z paska

- **Severity**: 💬 OBSERVATION
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Plan Adherence
- **Location**: src/hooks/useCardSettings.ts (`persist`)
- **Detail**: Pasek karty zapisuje się w całości, jak dotąd. Kto na `/en/money` zmieni tylko poziom, ma od tej chwili zapisane funty, także na `/pl/money`. Zgodne z planem („zapisana zawsze wygrywa”), ale rodzic nie wybrał waluty wprost.
- **Fix**: Zostawić. Zapis waluty tylko po jej wyborze zmieniłby zasadę zapamiętywania paska i wymaga decyzji użytkowniczki.
- **Decision**: ACCEPTED (2026-12-25). Pasek zapisuje się w całości, jak na każdej karcie.

### F3 — Angielska miniatura karty pokazuje kształty złotych

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: scripts/build-thumbnails.mjs, public/thumbnails/en/pieniadze.svg
- **Detail**: Miniatura nie ma znaku waluty, ale piątka jest na niej monetą, a w funtach 5 to banknot. Plan fazy 5 nie obejmuje miniatur.
- **Fix**: W fazie 7 zbudować angielską miniaturę w walucie domyślnej języka.
- **Decision**: FIXED (faza 7a)

### F4 — PRD i słownik domeny nie wymieniają jeszcze funtów

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Scope Discipline
- **Location**: context/foundation/prd.md, context/domain/glossary.md
- **Detail**: Tabela nominałów i lista walut mają trzy waluty. Plan zbiera dokumenty w fazie 7 (§5).
- **Fix**: Faza 7: poza `:66` i `:454` także US-24, FR-033, BL „Karta „Kto ma więcej”” z tabelą nominałów i Open Questions 14.
- **Decision**: PENDING (dokumenty, faza 7 §5)

## Sprawdzenia

- `npm test` (wszystkie 148 plików, w dwóch częściach): 0 błędów. `npx astro check`: 0 błędów. `npm run lint`: 0 błędów. `npm run depcruise`: czysto. `npm run build`: przechodzi. Smoke: zielony.
- E2E na `chromium`, `phone-360`, `pixel-7`, `tablet-768`: `money.spec.ts` i `english-money.spec.ts` 39 przeszło; powiązane pliki (pasek, profil, katalog, gra „Kto ma więcej”, ponowny druk, druk po angielsku) 168 przeszło, 0 błędów. Pełny zestaw e2e uruchamia CI.
- PDF z Chromium na `/en/money`: 3 poziomy, w kolorze i bez, każdy na jednej stronie.
- Skrypt wycinania odtworzył obrazki euro i dolara bez zmian w plikach.

Świadome zepsucie kodu (testy zrobiły się czerwone, kod przywrócony): język strony ważniejszy od zapisanej waluty; złote jako domyślna waluta po angielsku.

Kryterium 5.5: użytkowniczka potwierdziła 2026-12-25, że obrazki banknotów można opublikować. Wydruk 5.4 czeka.
