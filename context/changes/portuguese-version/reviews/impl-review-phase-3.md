<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Wersja portugalska (S-75, GitHub 703)

- **Plan**: context/changes/portuguese-version/plan.md
- **Scope**: Phase 3 of 6
- **Reviewed phases**: 3
- **Date**: 2026-12-27
- **Verdict**: APPROVED
- **Findings**: 0 critical, 2 warnings, 4 observations

Zmiany przeciw fa9fc674. Przegląd bez subagentów, przez autora zmian.

Sprawdzone:

- 55 tekstów z tabeli w `decisions.md` i 59 z `print-fit/texts.mts` jest w słowniku identycznych (porównanie skryptem). Nowe są tylko 4 polecenia „Policz”; mieszczą się w dymku i bez postaci.
- Wszystkie pliki z `npm test`, w dwóch częściach naraz: 3501 testów, 3500 zielonych, 0 błędów, 1 pominięty w kodzie. `npx astro check`, `npm run depcruise`, `npm run build`: 0 błędów. `npm run lint`: 0 błędów, 1 ostrzeżenie w starym pliku archiwum.
- Celowe usterki dały czerwone testy: polskie miniatury w zestawie `pt` (cały zestaw i sam labirynt), „thalita” jako całe słowo, wybór głosu bez regionu.
- `npm run thumbnails` dopisało 16 plików `pt`, a pozostałe cztery języki się nie zmieniły.
- 16 kart po „Gerar”, katalog i „Como funciona” na 360 i 1280 px: nic nie wystaje. Lista pięciu języków mieści się na 360 px.
- Rozmiar (gzip, HTML i JS): `/maze` 165 901 → 165 944 B, `/how-it-works` 111 855 → 111 885 B. „Przed” to staging z tym samym `main`. `paths.*.js` 790 → 816 B. Próg 5% z planu dotyczył czasu, gdy strona pobierała wszystkie słowniki; dziś nowy język dodaje ok. 0,03%.
- E2E: cały zestaw na czterech projektach CI (serwer z buildu tej fazy), w dwóch częściach: 704 zielone i 1 czerwony (F1), potem reszta razem z poprawionym `language.spec.ts`: 1174 zielone, 0 błędów. Pozostałe są pominięte w kodzie na danym projekcie.

Plan a wykonanie: §1–6 zgodne. Różnice: `countryShort: "PT"` w rejestrze i import słownika w `dictionaries.ts` zamiast w `t.ts`, bo tak wygląda dziś kod. Poza planem: `TWO_LINES.pt` w teście układu, głos `pt` w `tests/e2e/speech-mock.ts`, AGENTS.md, polecenia „Policz” i dostosowanie skryptu pomiaru do nich.

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

## Findings

### F1 — Test przełącznika miał wpisaną listę czterech języków

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: tests/e2e/language.spec.ts:190
- **Fix**: Dopisany „Português (PT)” i poprawiony komentarz o ostatnim wierszu.
- **Decision**: FIXED

### F2 — AGENTS.md nie wymieniał portugalskiego jako języka w przygotowaniu

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: AGENTS.md, „Hard rules”
- **Fix**: „today German, Spanish and Portuguese”. Reszta dokumentów zostaje dla fazy 6.
- **Decision**: FIXED

### F3 — Polecenia „Policz” i pytanie 5 czekają na użytkowniczkę

- **Severity**: 👁 OBSERVATION
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Plan Adherence
- **Location**: context/changes/portuguese-version/decisions.md
- **Detail**: Cztery polecenia „Policz” to szkic. Gdy urządzenie ma tylko głos brazylijski, głośnik nim czyta, zgodnie z rekomendacją planu.
- **Fix**: Potwierdzić przy krokach 3.6–3.8.
- **Decision**: ACCEPTED (użytkowniczka, 2026-12-28: polecenia „Policz” w nowym brzmieniu, czytanie głosem brazylijskim)

### F4 — „Policz” w fazie 2 potrzebuje portugalskich wpisów

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/i18n/messages/pt/catalog.ts, pt/pages.ts, public/thumbnails/pt, src/lib/plain-instruction-cards.test.ts
- **Fix**: Dodaje je ta z dwóch zmian, która wejdzie na `main` druga.
- **Decision**: ACCEPTED

### F5 — Wspólne testy e2e kart, euro i smoke nie obejmują jeszcze portugalskiego

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: tests/e2e/translations.ts, tests/e2e/euro-money.spec.ts, scripts/smoke.mjs
- **Fix**: Faza 4, zgodnie z planem.
- **Decision**: ACCEPTED

### F6 — Nazwy portugalskich głosów są z listy Readium, nie z urządzeń

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/lib/play/speech-voice.ts
- **Detail**: Nieznana nazwa nie wyłącza głośnika, zmienia tylko kolejność głosów.
- **Fix**: Odsłuch na telefonach w fazie 4.
- **Decision**: ACCEPTED
