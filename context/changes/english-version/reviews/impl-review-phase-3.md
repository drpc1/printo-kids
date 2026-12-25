<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Wersja angielska (S-72, GitHub 700)

- **Plan**: context/changes/english-version/plan.md
- **Scope**: Phase 3 of 7
- **Reviewed phases**: 3
- **Date**: 2026-12-24
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warning, 2 observations

Zmiany na gałęzi `claude/english-version-p3` przed commitem, przeciw c1920b72. Przegląd bez subagentów. Kryteria automatyczne: `npm test` 2749 z 2750 (1 pominięty, 0 błędów), `npx astro check` 0 błędów, `eslint .` 0 błędów, `depcruise` bez naruszeń.

Sprawdzenie na zepsutym kodzie: skrypt kończy się błędem, gdy polski tekst w słowniku różni się od tekstu na karcie, gdy klucz `sheet.*` nie jest zmierzony i gdy przekroczenie nie ma przypadku w podglądzie. Brak klucza w `en/sheet.ts` daje czerwony test kompletności. Dwa kolejne uruchomienia skryptu dają te same pliki.

Plan a wykonanie:

- §1: wszystkie teksty z kartki mają klucz `sheet.*` w obu językach, a arkusze ich nie czytają. „Start” i „Meta” / „Finish” mają wspólny klucz (`sheet.label.*`), bo stoją na trzech kartach. Id w kluczach są polskie, jak w `levels.*` i `mode.*` z fazy 2.
- §2: raport obejmuje oba znane polskie przekroczenia, etykiety labiryntu na każdym poziomie (nie tylko na Poziomie 6) i słowo pory dnia względem marginesu oraz sąsiedniej tarczy.
- §3: 16 przypadków, warianty obok siebie, plik SVG dla każdego. Wariant bez sensu w danym przypadku jest pominięty, a powód stoi przy przypadku 13.
- §4: `decisions.md` ma wiersz dla każdego przypadku. Wybory użytkowniczki są wpisane (2026-12-24).
- Kod druku (`src/lib/**`, `src/components/**`) jest bez zmian.

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | WARNING |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

## Findings

### F1 — Reguła 13e2 przepuszczała „Meta” na Poziomie 3

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: scripts/print-fit-report.mjs (`drawMazeLabels`), decisions.md
- **Detail**: Propozycja wyrównywała napis do brzegu dopiero przy zapasie poniżej 0. „Meta” ma w Segoe UI 15,9 mm, a szacunek daje 14,6 mm, więc na Poziomie 3 szacowany zapas 0,0 znaczy w rzeczywistości ok. 0,6 mm za marginesem.
- **Fix**: Wyrównywać przy zapasie poniżej 3 mm i zapisać ten próg w `decisions.md`.
- **Decision**: FIXED

### F2 — Szacunek dymka jest dla zdań dużo za szeroki

- **Severity**: 💬 OBSERVATION
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Architecture
- **Location**: src/lib/sheet/speech.ts (`letterWidthRatio` 0,52)
- **Detail**: W Segoe UI, Arial i Roboto z poleceń naprawdę nie mieszczą się tylko przypadki 3 i 9 (własny obrazek i, w Arial i Roboto, najszersza postać). Pozostałe za szerokie zdania mieszczą się z zapasem ok. 9–24 mm. Propozycje „d” zmienią więc wygląd także tam, gdzie na Windows zmiana nie jest potrzebna. Czcionki iPhone’a nie zmierzono.
- **Fix**: Zostawić 0,52 i regułę łamania; szacunek obniżać najwcześniej po wydrukach z iPhone’a w fazie 4.
  - Strength: tekst na pewno się mieści, także w czcionce, której nie zmierzono.
  - Tradeoff: część zdań złamie się bez potrzeby.
  - Confidence: MEDIUM — pomiar tylko na Windows.
  - Blind spot: San Francisco na iPhonie.
- **Decision**: ACCEPTED — szacunek 0,52 zostaje, a łamanie prawie znika dzięki 6,2 mm w dymku (`decisions.md`, zasady 1–3)

### F3 — Skrypt raportu jest długi i nie działa w CI

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Scope Discipline
- **Location**: scripts/print-fit-report.mjs
- **Detail**: Ok. 1250 linii, większość to dane wariantów i rysunki potrzebne tylko do tej decyzji. Poza planem: pomiar w przeglądarce na stronie i kopia `krab.webp` (31 kB) w `print-fit/`, żeby strona działała bez serwera.
- **Fix**: Po fazie 4 dopasowania pilnują testy, więc wtedy zdecydować, czy skrypt usunąć.
- **Decision**: FIXED — skrypt usunięty w fazie 4: dopasowania pilnują `speech.test.ts` i `plain-instruction-cards.test.ts` dla każdego języka. Zostaje `print-fit/` z wynikiem.

## Kryteria ręczne

3.3 i 3.4 potwierdzone przez użytkowniczkę 2026-12-24: warianty wybrane, angielskie teksty przyjęte.
