<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Test plan po M-8 (S-60)

- **Plan**: context/changes/test-plan-m8/plan.md
- **Scope**: Phases 1 and 2 of 3
- **Reviewed phases**: 1, 2
- **Date**: 2026-12-18
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warning, 4 observations (all fixed in the same PR)

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

## Co obejmował przegląd

Dwa niezależne przeglądy komitu 90c6a463 względem `origin/main` (f37f4d9c): zgodność z planem (każda pozycja „Changes Required” faz 1 i 2, kształt tabel §2, Risk Response Guidance i §3 sprawdzony skryptem) oraz prawdziwość nowych twierdzeń (liczby Strykera z S-59 i S-71, istnienie plików testów, warunki pomijania w e2e, issues GitHub). Zmienione pliki: `context/foundation/test-plan.md`, `context/foundation/roadmap.md` (tylko S-60 `planning` i `updated`), folder zmiany.

## Findings

### F1 — Ryzyko 24 cytuje GitHub 622 jako dowód ucinania drogi

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW
- **Dimension**: Success Criteria
- **Location**: `context/foundation/test-plan.md`, wiersz ryzyka 24, kolumna Źródło
- **Detail**: GitHub 622 to cały slice „Labirynt liczbowy na ekranie”, nie zgłoszenie o ucinaniu drogi.
- **Fix**: Usunąć 622 ze źródeł ryzyka 24.
- **Decision**: FIXED

### F2 — Opis 579 i 603 jako „psują się na małych polach”

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW
- **Dimension**: Success Criteria
- **Location**: `context/foundation/test-plan.md`, akapit o prawdopodobieństwie przy ryzykach 22–24
- **Detail**: 579 to ramka złego rzędu schowana pod następnym, 603 to gumka usuwająca kreskę po dotknięciu w dowolnym miejscu jej długości; żadne nie dotyczy małych pól.
- **Fix**: Opisać oba zgłoszenia tym, czym są.
- **Decision**: FIXED

### F3 — #636 jest otwarte, a tabela go cytuje bez adnotacji

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW
- **Dimension**: Success Criteria
- **Location**: `context/foundation/test-plan.md`, ryzyko 22
- **Detail**: Zgłoszenie dalej otwarte; tekst pasuje, ale czytelnik mógłby uznać je za zamknięte.
- **Fix**: Dopisać „otwarty”.
- **Decision**: FIXED

### F4 — „PlayShell nie ma własnego testu” a odwołanie w `print-contract.test.ts`

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW
- **Dimension**: Success Criteria
- **Location**: `context/foundation/test-plan.md`, §5, akapit „Karty na ekranie”
- **Detail**: `src/lib/sheet/print-contract.test.ts:24` odwołuje się do ścieżki `PlayShell.tsx`; żaden test nie sprawdza jego zachowania.
- **Fix**: „nie ma własnego testu zachowania”.
- **Decision**: FIXED

### F5 — „dziesięć testów leaving” liczy specyfikacje, nie testy

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW
- **Dimension**: Success Criteria
- **Location**: `context/foundation/test-plan.md`, §5
- **Detail**: Cztery specyfikacje (sudoku, money, odd-one-out, size-order) mają po dwa testy o „leaving”.
- **Fix**: „testy „leaving” w każdej z dziesięciu specyfikacji”.
- **Decision**: FIXED

## Poza zakresem tego przeglądu

- 2554 testy (2553 przechodzą, 1 pominięty) pochodzą z przebiegu `npm test` na głównym checkoucie z 2026-12-18; `CARD_KINDS` ma 16 rodzajów (sprawdzone).
- Faza 3 (wiersz `on-screen-coding`, S-60 `done`, końcowy przegląd) czeka na S-71 `done` w roadmapie.
