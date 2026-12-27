<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Wersja hiszpańska (S-74, GitHub 702)

- **Plan**: context/changes/spanish-version/plan.md
- **Scope**: Phase 3 of 6
- **Reviewed phases**: 3
- **Date**: 2026-12-27
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warning, 3 observations

Zmiany przeciw 6c6cd286. Przegląd bez subagentów, przez autora zmian.

Sprawdzone:

- 54 teksty z `print-fit/texts.json` są w słowniku identyczne (porównanie skryptem). Doszło `smallHours`: „de la madrugada”.
- `npm test`: 3322 zielone, 0 błędów, 1 pominięty w kodzie. `npx astro check`, `npm run depcruise`, `npm run build`: 0 błędów. `npm run lint`: 0 błędów, 1 ostrzeżenie w starym pliku archiwum.
- Trzy celowe usterki dały czerwone testy: polska miniatura labiryntu w zestawie `es`, głos bez zdejmowania akcentów, brak „Google español de Estados Unidos” na liście kobiecej.
- `npm run thumbnails` dopisało 16 plików `es`, a `pl`, `en` i `de` się nie zmieniły.
- 17 stron `/es/…` i `/es/` na 360 i 1280 px po „Generar”: nic nie wystaje. Lista czterech języków mieści się na 360 px.
- E2E zależne od listy języków (`language`, `clock-read-on-screen-layout`, `play-speaker`) na czterech projektach CI: 77 zielonych, 163 pominięte w kodzie. **Pełny zestaw e2e nie był uruchomiony lokalnie**, robi go CI na PR.
- Rozmiar paczki (gzip): `paths.*.js` 14 416 → 18 549 B, `/maze` 170 191 → 174 329 B (+2,4%). Próg 5% nie jest przekroczony.

Plan a wykonanie: §1–6 zgodne. Poza planem: głos `es` w `tests/e2e/speech-mock.ts` (wymaga go typ), zdania „Kto ma więcej” i pora dnia w testach, AGENTS.md (F1).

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

### F1 — AGENTS.md wymieniał tylko niemiecki jako język w przygotowaniu

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: AGENTS.md, „Hard rules”
- **Fix**: „today German and Spanish”. Reszta dokumentów zostaje dla fazy 6.
- **Decision**: FIXED

### F2 — Porównanie nazw głosów bez akcentów działa dla wszystkich języków

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/lib/play/speech-voice.ts, `genderRank`
- **Detail**: Listy polska, angielska i niemiecka nie mają akcentów, więc ich nazwy pasują jak dotąd; ich testy przechodzą bez zmian. Nazwy hiszpańskich głosów są z listy Readium, nie z urządzeń.
- **Decision**: ACCEPTED

### F3 — Wspólne testy e2e kart i druku nie obejmują jeszcze hiszpańskiego

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: tests/e2e/translations.ts
- **Fix**: Faza 4, po scaleniu PR 761 z niemieckiego.
- **Decision**: ACCEPTED

### F4 — Dwa słowniki powiększyły `/maze` łącznie o ok. 5% gzip

- **Severity**: 👁 OBSERVATION
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Safety & Quality
- **Location**: src/i18n/t.ts
- **Detail**: Każda faza osobno mieści się w progu, ale od stanu sprzed niemieckiego (165 931 B) strona urosła o 5,1%. Portugalski i francuski dołożą po ok. 4 KB.
- **Fix**: Zdecydować o ładowaniu jednego słownika przed fazą 3 następnego języka. To osobna zmiana.
- **Decision**: FIXED w osobnej zmianie `context/archive/2026-12-27-one-dictionary-per-page/` (decyzja użytkowniczki 2026-12-27)
