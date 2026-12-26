<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Wersja niemiecka (S-73, GitHub 701)

- **Plan**: context/changes/german-version/plan.md
- **Scope**: Phase 3 of 6
- **Reviewed phases**: 3
- **Date**: 2026-12-26
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warning, 4 observations

Zmiany przed commitem, przeciw 8b6abc38. Przegląd bez subagentów, przez autora zmian.

Sprawdzone:

- 59 tekstów drukowanych, czytanych, nazw kart i umiejętności jest identycznych z `print-fit/texts.mts` (porównanie skryptem).
- `npm test`: 3163 zielone, 0 błędów, 1 pominięty (pominięty w kodzie, nie przez tę zmianę). `npx astro check`, `npm run depcruise` i `npm run build`: 0 błędów. `npm run lint`: 0 błędów, 1 ostrzeżenie w starym pliku archiwum.
- Pięć celowych usterek dało czerwone testy: waluta, nazwa głosu, `inProduction`, zdanie głośnika, za długie polecenie.
- `npm run thumbnails` dopisało 16 plików `de`, a `pl` i `en` się nie zmieniły.
- 17 stron `/de/…` na 360 px po „Erstellen”: nic nie wystaje poza ekran.
- Rozmiar paczki (gzip): `paths.*.js` 10 130 → 14 267 B, `/maze` 165 931 → 170 054 B (+2,5%), `/how-it-works` 105 253 → 109 387 B (+3,9%). Próg 5% dla `/maze` nie jest przekroczony.

Plan a wykonanie:

- §1–4, 6, 7: zgodne.
- §5: odpada, bo faza 2 nie zmieniła układu.
- Poza planem fazy: głos `de` w `tests/e2e/speech-mock.ts` (typ wymaga głosu dla każdego języka) i jedno słowo w AGENTS.md (F1).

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

### F1 — AGENTS.md mówił, że żaden język nie jest w przygotowaniu

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: AGENTS.md, „Hard rules”
- **Detail**: Plan zmienia dokumenty dopiero w fazie 6, ale zdanie „none today” stało się nieprawdą z wpisem w rejestrze.
- **Fix**: „today German”. Reszta dokumentów zostaje dla fazy 6.
- **Decision**: FIXED

### F2 — Komunikat o wyczerpanym poziomie powtarzałby słowo „Stufe”

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/i18n/messages/de/card-page.ts, `failure.exhaustedLevel`
- **Detail**: `{level}` to „leicht” albo „Stufe 3”, więc dosłowne tłumaczenie dałoby „auf Stufe „Stufe 3“”.
- **Fix**: „Für „{level}“ gibt es keine weiteren Arbeitsblätter.”
- **Decision**: FIXED

### F3 — Wspólne testy e2e kart i druku nie obejmują jeszcze niemieckiego

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: tests/e2e/translations.ts
- **Detail**: Wpis `de` w tabeli języków, smoke `/de/` i próbny wydruk to zakres fazy 4. Do tego czasu niemieckie strony chroni `npm test`, a w przeglądarce tylko `language.spec.ts` i `clock-read-on-screen-layout.spec.ts`.
- **Fix**: Faza 4.
- **Decision**: ACCEPTED

### F4 — Każdy następny słownik dokłada ok. 4 KB gzip na każdej stronie

- **Severity**: 👁 OBSERVATION
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Safety & Quality
- **Location**: src/i18n/t.ts
- **Detail**: Ten język mieści się w progu, ale przy tym samym koszcie trzy kolejne (S-74–S-76) dołożą razem ok. 12 KB, czyli `/maze` urośnie łącznie o ok. 10% względem stanu sprzed niemieckiego.
- **Fix**: Zmierzyć tak samo w fazach 3 następnych języków. Ładowanie jednego słownika to osobna zmiana.
- **Decision**: ACCEPTED

### F5 — Przycisk gumki i inne nazwy dostępne są długie

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: src/i18n/messages/de/play.ts
- **Detail**: „Zifferntastatur” i „Radiergummi” słyszy tylko czytnik ekranu, więc długość niczego nie psuje. Naturalność oceni osoba znająca niemiecki.
- **Fix**: Bez zmian przed fazą 5.
- **Decision**: ACCEPTED
