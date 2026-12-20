<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Kodowanie na ekranie (S-68)

- **Plan**: context/changes/coding-on-screen/plan.md
- **Scope**: Phase 3 of 4
- **Reviewed phases**: 3
- **Date**: 2026-12-17
- **Verdict**: APPROVED
- **Findings**: 0 critical, 0 warnings, 2 observations

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

## Zakres przeglądu

Zmiany przygotowane do commita fazy 3:

- nowy hook `src/hooks/useWalkReplay.ts`;
- zmienione `CodingPlayBoard.tsx`, `CodingPlay.tsx`, `src/styles/global.css` (nowa klatka `play-shake`) oraz `tests/e2e/coding-on-screen.spec.ts`.

## Zgodność z planem

Wszystkie trzy punkty fazy 3 są zrealizowane. Drobne dodatki zgodne z intencją planu:

- Po ostatnim kroku hook czeka jeszcze jedno uderzenie 320 ms, tak jak makieta, a dopiero potem pokazuje ramkę albo pochwałę.
- Sprawdzenie bez kroków kończy się od razu. Dotyczy to złego obrazka w Wykonaj i przeszkody na pierwszym kroku.
- `data-current` istnieje tylko w trybie Zapisz, bo tylko sprawdzenie Zapisz ma `stepField`.
- Postać zatrzymana przez przeszkodę ma `data-blocked`.
- Pola i obrazki mają `aria-disabled` w trakcie przejścia.

Jedna świadoma zmiana względem raportu subagenta: `inProgress` to samo `playInProgress(...)`, bez `walking ||`. Słownik mówi, że przy rozwiązanej planszy wyjście następuje od razu, więc w trakcie przejścia do rozwiązanej karty wyjście nie pyta. Po złym sprawdzeniu gra wciąż trwa i okienko „Gra trwa. Wyjść?” się pokazuje.

## Sprawdzone bez uwag

- Hook ustawia stan w trakcie renderu, chroniony warunkiem `replay.check !== check`, więc nie ma pętli. Interwał sprawdza `current.check === check`, więc nie doliczy kroku do starego sprawdzenia. Timer jest sprzątany przy odmontowaniu, przy zmianie sprawdzenia i po końcu przejścia.
- `useSyncExternalStore` z `matchMedia` zwraca `false` na serwerze, więc hydratacja jest bezpieczna.
- `play-shake` stoi w bloku animacji gry, ma parę `motion-reduce:animate-none` i `transform-box: fill-box`, jak `play-pop` i `play-pulse`. Nie dodaje kolorów.
- Mid-walk asercje e2e mają dość czasu, bo droga na Poziomie 1 ma co najmniej 5 kroków (około 1,9 s). Pozostałe testy czekają na atrybuty, nie na stałe pauzy.

## Sprawdzenia automatyczne

| Sprawdzenie                              | Wynik                                     |
| ---------------------------------------- | ----------------------------------------- |
| `npm test`                               | przechodzi (exit 0)                       |
| `npm run lint`                           | 0 błędów (1 dawne ostrzeżenie w archiwum) |
| `npx astro check`                        | 0 błędów                                  |
| `npm run depcruise`                      | bez naruszeń                              |
| e2e `coding-on-screen.spec.ts`, chromium | 13 pass                                   |

Sprawdzenie celowym błędem: pochwała bez czekania na koniec przejścia i pominięcie ograniczonego ruchu. Nie przeszły 3 nowe testy przejścia, a pliki zostały przywrócone.

## Przeglądarka (360×740)

- Wykonaj, Poziom 4: w trakcie jest `data-walking` i nie ma pochwały. Postać dochodzi do gwiazdki, potem przychodzi pochwała i przycisk nowej karty.
- Zapisz, Poziom 4, „3 →” zamiast „2 →”: w trakcie pole wykonywanego kroku ma pierścień, a paleta i ✓ są wyszarzone. Na końcu postać stoi przed przeszkodą z animacją `play-shake`, a złe pole ma bordową ramkę.
- Ograniczonego ruchu nie da się włączyć w panelu przeglądarki. Ten przypadek pokrywa e2e z `emulateMedia`.

## Findings

### F1 — Fokus spada na stronę, gdy wyłącza się przycisk, który go miał

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/components/CodingPlay.tsx (✓ i paleta `disabled` w trakcie przejścia), src/components/PlayShell.tsx:130
- **Detail**: Gdy ✓ albo przycisk palety ma fokus i staje się `disabled`, przeglądarka oddaje fokus stronie. Klawisze gry działają wtedy dopiero po stuknięciu w widok. Tak samo było przed fazą 3 po złym sprawdzeniu, także w innych grach. `PlayShell` oddaje fokus widokowi tylko przy pochwale.
- **Fix**: Kiedyś w `PlayShell`: oddawać fokus widokowi także wtedy, gdy wyłącza się sterowanie, a nie tylko przy pochwale. To zmiana wspólna dla wszystkich gier, poza zakresem tej fazy.
- **Decision**: ACCEPTED — istniejące zachowanie wszystkich gier, bez zmiany w S-68.

### F2 — Wyjście w trakcie przejścia do rozwiązanej karty nie pyta

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/components/CodingPlay.tsx:208
- **Detail**: Plan mówi, że okienko „Gra trwa. Wyjść?” obowiązuje jak w trakcie gry. Słownik mówi, że przy rozwiązanej planszy wyjście następuje od razu. Wybrano słownik. Żaden test e2e nie przypina wyjścia w trakcie przejścia.
- **Fix**: Bez zmiany. Zachowanie opisuje komentarz widoku.
- **Decision**: ACCEPTED
