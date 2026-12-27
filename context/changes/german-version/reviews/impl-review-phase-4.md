<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Wersja niemiecka (S-73, GitHub 701)

- **Plan**: context/changes/german-version/plan.md
- **Scope**: Phase 4 of 6
- **Reviewed phases**: 4
- **Date**: 2026-12-27
- **Verdict**: APPROVED
- **Findings**: 0 critical, 3 warnings, 2 observations

Zmiany przed commitem, przeciw a4392d09. Przegląd bez subagentów, przez autora zmian. Kod aplikacji zmienił się tylko w układzie polecenia bez postaci (F5).

Sprawdzone:

- `npm test` (po scaleniu `main`): 3171 zielonych, 0 błędów, 1 pominięty (pominięty w kodzie). `npx astro check`: 0 błędów. `npm run lint`: 0 błędów, 1 ostrzeżenie w starym pliku archiwum.
- Smoke na `npm run preview`: zielony, razem z `/de/` i 16 stronami kart.
- E2e zmienionych plików na czterech projektach: 262 zielone, 0 błędów (reszta pominięta, bo dotyczy innego rozmiaru ekranu). Pełne e2e biegnie w CI.
- Druk do PDF: 63 niemieckie arkusze, każdy na jednej stronie (`decisions.md`, „Próbny wydruk”).
- Dwie celowo zepsute wersje. Czerwone były: funty zamiast euro, waluta strony silniejsza niż zapisana, głośnik biorący obcy głos, zdanie z kartki zamiast zdania z ekranu, angielskie słowo w grze i na liście poziomów, za długi tytuł w katalogu, za długi przycisk w oknie wyjścia, za szeroki tekst w dymku i w linii, za szeroki róg profilu, inne zdanie katalogu i jednej karty w smoke.

Plan a wykonanie:

- §1: zgodne. Wspólne testy kart, druku i głośnika biorą niemiecki z tabeli języków. Telefon i gry są w `translated-phone.spec.ts`, który chodzi po tabeli, więc S-74–S-76 dostaną te testy za darmo. W `german.spec.ts` jest tylko waluta.
- §2: zgodne.
- §3: część na papierze (4.4, 4.5) i głośnik na telefonach (4.6) czekają na użytkowniczkę.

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

### F1 — Test marginesu byłby niestabilny na labiryncie

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: tests/e2e/english-print.spec.ts
- **Detail**: Podpis mety stoi równo z marginesem, gdy meta wypada w skrajnej kolumnie. Pomiar daje wtedy ułamek piksela poniżej 10 mm i test czerwieniałby losowo.
- **Fix**: Tolerancja 0,2 mm.
- **Decision**: FIXED

### F2 — Komentarz w teście rogu mówił nieprawdę

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: tests/e2e/language.spec.ts
- **Detail**: Link do wszystkich kart jest ikoną, więc jego długość nie zależy od języka. Wyszło to, gdy test nie poczerwieniał przy długim napisie.
- **Fix**: Komentarz mówi o kodzie na przełączniku. Test był potem czerwony na za szerokim rogu.
- **Decision**: FIXED

### F3 — Test sprawdza margines tylko po bokach

- **Severity**: 🔍 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: tests/e2e/english-print.spec.ts
- **Detail**: Pole tekstu w przeglądarce ma pusty pas nad literami, więc jego góra nie mówi, gdzie zaczyna się druk. Dłuższy tekst rośnie na boki. Górę i dół pilnują testy układu i wydruk na papierze.
- **Fix**: brak, zapisane w komentarzu testu.
- **Decision**: ACCEPTED

### F4 — Pliki `english-*.spec.ts` sprawdzają już wszystkie języki

- **Severity**: 🔍 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: tests/e2e/english-cards.spec.ts, tests/e2e/english-print.spec.ts
- **Detail**: Nazwa plików została po S-72. Zmiana nazwy teraz przeszkodziłaby sesjom innych języków.
- **Fix**: zmienić nazwy po S-76.
- **Decision**: SKIPPED

### F5 — Polecenie bez postaci wchodziło w margines przy szerokiej czcionce

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Safety & Quality
- **Location**: src/lib/sheet/plain-instruction.ts
- **Detail**: Sześć testów druku padło w CI na Linuksie. To błąd druku, a nie testu: układ zakładał zbyt wąskie litery i nie znał odstępu między literami dziedziczonego z ekranu.
- **Fix**: Reguła z dymka: osobna linia na zdanie, potem mniejsza czcionka do 5,5 mm, szerokość liczona dla DejaVu Sans. Szczegóły w `decisions.md`, „Próbny wydruk”. Test marginesu bez zmian.
- **Decision**: FIXED (wybór użytkowniczki)
