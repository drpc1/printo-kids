<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Wersja hiszpańska (S-74, GitHub 702)

- **Plan**: context/changes/spanish-version/plan.md
- **Scope**: Phase 4 of 6
- **Reviewed phases**: 4
- **Date**: 2026-12-27
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warning, 2 observations

Zmiany przeciw 0af6b6b4. Przegląd bez subagentów, przez autora zmian. Kod aplikacji się nie zmienił.

Sprawdzone:

- E2e: 16 kart po hiszpańsku na czterech projektach CI (64 zielone) oraz druk, telefon, gry, waluta i głośnik (71 zielonych). **Pełny zestaw nie był uruchomiony lokalnie**, robi go CI na PR.
- `npm test`: 3325 zielonych, 0 błędów, 1 pominięty w kodzie. `npx astro check`: 0 błędów. `npm run lint`: 0 błędów, 1 ostrzeżenie w starym pliku archiwum.
- Smoke na `npm run preview`: zielony, razem z `/es/` i stronami kart.
- Druk do PDF: 67 arkuszy, każdy na jednej stronie (`decisions.md`, „Próbny wydruk”).
- Celowo zepsuta wersja dała dziewięć czerwonych testów i czerwony smoke: funty zamiast euro, głos tylko z Hiszpanii, za duży napis w kółku startu, angielskie słowo na liście poziomów, inne zdanie katalogu.

Plan a wykonanie:

- §1 i §2: zgodne, bez kopiowania plików. Test waluty niemieckiego obejmuje teraz oba języki z euro, więc `german.spec.ts` nazywa się `euro-money.spec.ts`. Test kółka startu działa dla wszystkich języków.
- §3: papier (4.4, 4.5) i głośnik na telefonach (4.6) czekają na użytkowniczkę.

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

### F1 — `main` był czerwony po scaleniu PR 761 i 766

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: src/lib/plain-instruction-cards.test.ts
- **Detail**: PR 761 dodał do testu listę kart z dwiema liniami dla każdego języka, a PR 766 był sprawdzony przed jego scaleniem. Brakowało wpisu `es`, a miniatura krzyżówki miała starą czcionkę. Wydruki były poprawne.
- **Fix**: Wpis `es` i nowa miniatura. Równolegle naprawił to PR 769, więc po scaleniu `main` zostaje jego wersja testu. Przy następnym języku wciągnąć `main` tuż przed scaleniem.
- **Decision**: FIXED

### F2 — Lista obcych słów nie znajdzie polskiej „Mety” ani „ó”

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: tests/e2e/translations.ts
- **Detail**: Obie są poprawne po hiszpańsku, tak jak „color”. Resztki tych słów łapie tylko porównanie ze słownikiem.
- **Decision**: ACCEPTED

### F3 — Głosy hiszpańskie znane tylko z listy

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: tests/e2e/speech-mock.ts
- **Detail**: Testy używają udawanych głosów. Wymowę i region pokaże dopiero krok 4.6.
- **Decision**: ACCEPTED
