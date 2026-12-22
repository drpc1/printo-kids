<!-- PLAN-REVIEW-REPORT -->

# Plan Review: Wersja angielska (S-72)

- **Plan**: context/changes/english-version/plan.md
- **Mode**: Deep
- **Date**: 2026-12-21
- **Verdict**: REVISE → SOUND po poprawkach (F1 zaakceptowane jako ryzyko)
- **Findings**: 0 critical, 4 warnings, 2 observations

## Verdicts

| Dimension             | Verdict |
| --------------------- | ------- |
| End-State Alignment   | PASS    |
| Lean Execution        | PASS    |
| Architectural Fitness | WARNING |
| Blind Spots           | WARNING |
| Plan Completeness     | WARNING |

## Grounding

12/12 ścieżek ✓, 7/7 symboli ✓, brief↔plan ✓, Progress 43/43 wierszy ✓

## Findings

### F1 — Domyślna waluta według języka wciąga język do parsowania profili

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Architectural Fitness
- **Location**: Critical Implementation Details; Faza 5 §1
- **Detail**: Plan daje `defaultCardSettings(language, cardId)`. Woła ją też `parseCard` (`card-settings.ts:274`) w łańcuchu `parseStoredCards` ← `child-profiles.ts:310` i `last-used.ts:81`. Te moduły nie znają języka, a woła je również skrypt katalogu (`catalog-badges.ts:25-26`). Karta nieobecna w pamięci zostaje nieobecna (`card-settings.ts:233-237`), więc domyślna wartość językowa jest potrzebna tylko w `cardSettingsOf`.
- **Fix A ⭐ Recommended**: Język tylko w `cardSettingsOf` (przez `useCardSettings` z `useLanguage()`); `parseCard` zostaje przy `DEFAULTS` bez języka.
  - Strength: 16 generatorów i parsowanie profili bez zmian; test `card-settings.test.ts:177` zostaje.
  - Tradeoff: Stary zapis karty pieniędzy bez pola waluty (sprzed gh324) czyta się jako złote także na `/en/`.
  - Confidence: HIGH — wywołania policzone (5 `cardSettingsOf`, 2 `defaultCardSettings`).
  - Blind spot: Nie wiadomo, ile profili w praktyce ma kartę bez waluty.
- **Fix B**: Język przez cały łańcuch parsowania (child-profiles, last-used, catalog-badges).
  - Strength: Każde brakujące pole dostaje walutę języka.
  - Tradeoff: Zmiana sygnatur zapisu i odczytu profili oraz ich testów dla rzadkiego przypadku.
  - Confidence: MEDIUM — catalog-badges i ścieżki zapisu wymagają dodatkowego przejścia.
  - Blind spot: Zapis nadpisze pole walutą języka, na którym akurat jest rodzic.
- **Decision**: ACCEPTED — użytkowniczka rozstrzygnie miejsce domyślnej waluty przy fazie 5

### F2 — Link „Share feedback” na /en/ prowadzi do polskiego formularza

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Blind Spots
- **Location**: Faza 1 (stopka); Desired End State
- **Detail**: `FEEDBACK_FORM_URL` (`SiteFooter.astro:6`) to jeden formularz Google, a plan obiecuje, że każdy widoczny tekst jest po angielsku.
- **Fix**: W fazie 1 adres formularza jako klucz słownika per język (`footer.feedbackUrl`); angielski formularz przygotowuje użytkowniczka, a do tego czasu klucz wskazuje obecny.
- **Decision**: FIXED — Faza 1 §5 (klucz footer.feedbackUrl)

### F3 — Dwie konwencje nazw kluczy, a faza 7 klasyfikuje po przedrostku

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Completeness
- **Location**: Implementation Approach; Faza 3 §1; Faza 7 §1
- **Detail**: Implementation Approach podaje `clock.mode.dorysuj.instruction`, faza 3 `sheet.<karta>.<pole>`. Arkusz przeglądu rozpoznaje druk, głośnik i ekran po przedrostku klucza.
- **Fix**: Jedna reguła: `sheet.*` = drukowane (głośnik może je czytać), `speech.*` = tylko mówione, reszta = ekran; poprawić przykład w Implementation Approach.
- **Decision**: FIXED — reguła przedrostków sheet.* / speech.* w Implementation Approach, Faza 6 §2

### F4 — Faza 5 czeka na makietę, a notatki faz każą iść po kolei

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Completeness
- **Location**: Faza 4 i 5, Implementation Note
- **Detail**: Faza 5 mówi, że fazy 6 i 7 mogą iść przed nią, ale notatki faz 4 i 5 każą czekać po kolei, a `/10x-implement` bierze pierwszą niezrobioną fazę.
- **Fix**: Notatki faz 4 i 5 dopuszczają fazę 6 przed 5; faza 7 wymaga 5 tylko przed przełączeniem flagi; numer fazy podawać jawnie w `/10x-implement`.
- **Decision**: FIXED — notatki faz 4 i 5 dopuszczają fazę 6 przed 5

### F5 — Faza 2 to ok. 60 plików w jednym PR

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Completeness
- **Location**: Faza 2
- **Detail**: Strona karty, pasek, 16 plików poziomów, profil i postacie w jednym PR.
- **Fix**: Dopuścić w notatce fazy 2 dwa PR-y (2a strona karty, pasek, poziomy; 2b profil i postacie) bez zmiany numeracji Progress.
- **Decision**: FIXED — notatka fazy 2: PR 2a i 2b

### F6 — Rozmiar paczek ze słownikami bez mierzalnego kryterium

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Blind Spots
- **Location**: Performance Considerations; Faza 2
- **Detail**: Każda wyspa importuje oba słowniki; plan obiecuje ocenę „na liczbach z buildu”, ale żadne kryterium jej nie wymaga.
- **Fix**: W fazie 2 kryterium: rozmiar paczki strony karty z `npm run build` przed i po, zapisany w PR.
- **Decision**: FIXED — kryterium 2.7 (rozmiar paczki)
