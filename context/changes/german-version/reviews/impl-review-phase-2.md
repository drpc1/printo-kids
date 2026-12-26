<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Wersja niemiecka (S-73, GitHub 701)

- **Plan**: context/changes/german-version/plan.md
- **Scope**: Phase 2 of 6
- **Reviewed phases**: 2
- **Date**: 2026-12-26
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warning, 3 observations

Zmiany przed commitem, przeciw a54fc35e. Przegląd bez subagentów, przez autora zmian.

Sprawdzone:

- Pomiar: 59 kluczy (31 `sheet.*`, 7 `speech.*`, 16 nazw kart, 5 umiejętności), 89 tekstów z wariantami, wszystkie się mieszczą. Lista kluczy pochodzi ze słownika, więc nowy klucz bez tekstu przerywa skrypt.
- Dwa kolejne uruchomienia dają te same pliki. Pomiar trwa kilkanaście sekund.
- Celowo zepsute teksty (za długa nazwa, polecenie i podpis, za krótkie dyktando) trafiają do raportu, a skrypt kończy się kodem 1.
- 12 istniejących plików testów układu z niemieckimi tekstami podstawionymi w pamięci: 406 zielonych, 0 błędów. Ze złym tekstem te same testy są czerwone.
- `npx astro check`: 0 błędów.
- `src/`, `tests/` i `scripts/` bez zmian.

Plan a wykonanie:

- §1: funkcje układu są wołane z kodu aplikacji. Nazwy i umiejętności są zmierzone w przeglądarce w kolumnie 148 px. Raport i podgląd powstają z jednego pliku z tekstami.
- §2: zasady języka, lista słów, zasada parametrów i cudzysłowy są w `decisions.md`.
- §3: tabela ma tekst, zapas, kto przyjął i kiedy. Każdy tekst ma status „do sprawdzenia”.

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

### F1 — Za szerokie zdanie przerywało skrypt przed zapisaniem raportu

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: context/changes/german-version/print-fit/measure.mts (`plainToDraw`)
- **Detail**: `layoutPlainInstruction` rzuca błąd, gdy linia jest szersza niż kartka. Pomiar to łapał, a rysunek i pomiar w przeglądarce nie.
- **Fix**: Rysunek układa takie zdanie bez limitu szerokości, a raport podaje przekroczenie.
- **Decision**: FIXED

### F2 — Drugie zdanie sudoku nie ma żadnego zapasu

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: context/changes/german-version/decisions.md, „Na granicy limitu”
- **Detail**: Zdanie ma 52 znaki, czyli cały limit, i przy szerokich postaciach mniejszą czcionkę. Prawdziwe litery są węższe od szacunku o ok. 29 mm, ale czcionki iPhone’a nie zmierzono.
- **Fix**: Bez zmian; to wybór użytkowniczki. Krótsza wersja jest zapisana na wypadek złego wydruku próbnego.
- **Decision**: ACCEPTED

### F3 — Trzy progi są przepisane z testów i komponentów

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Architecture
- **Location**: context/changes/german-version/print-fit/measure.mts (stałe na początku, `isTwoLines`)
- **Detail**: Najmniejsza czcionka dymka, 0,55 przy podpisie sudoku, wielkość napisów labiryntu, obrys kółka i lista kart z dwiema liniami nie są eksportowane z aplikacji, a faza nie może zmieniać `src/`. Komentarze wskazują, skąd pochodzą.
- **Fix**: Bez zmian; w fazie 3 te same reguły sprawdzą testy.
- **Decision**: ACCEPTED

### F4 — Status w `change.md` bez zmian

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Scope Discipline
- **Location**: context/changes/german-version/change.md
- **Detail**: Zlecenie pozwalało zmienić tylko `print-fit/`, `decisions.md` i Progress fazy 2. Status `implementing` z fazy 1 pozostaje prawdziwy.
- **Fix**: Bez zmian.
- **Decision**: ACCEPTED
