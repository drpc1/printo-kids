<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Karta „Policz” na ekranie (S-80)

- **Plan**: context/changes/count-on-screen/plan.md
- **Scope**: Phase 1 of 3
- **Reviewed phases**: 1
- **Date**: 2026-12-28
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warning, 1 observation

Przegląd zrobiła ta sama sesja, która pisała kod, bez dwóch subagentów ze skilla (nie było prośby o subagentów).

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | WARNING |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

## Sprawdzone komendy

- `npm test`: 3580 testów, 3579 przechodzi, 0 błędów, 1 pominięty.
- `npm run lint`: 0 błędów, 1 ostrzeżenie w starym pliku z `context/archive/` (spoza tej zmiany).
- `npm run depcruise`: bez naruszeń. `npx astro check`: 0 błędów.
- Celowe psucie reguł w kopii poza repozytorium: 14 z 14 zepsuć wykrytych przez `play.test.ts` (26 testów).
- Pole na kropki przy 400 losowych zapełnieniach na poziom: mieści co najmniej 23 kropki (Poziom 1) i 22 (Poziom 2), a potrzeba najwyżej 10. Najwolniejsze stuknięcie: 6,5 ms.

## US-56 punkt po punkcie

| Zasada                                                             | W `play.ts`                               |
| ------------------------------------------------------------------ | ----------------------------------------- |
| Cztery poziomy, każda „Odpowiedź”; Poziomy 3–4 zawsze wpisywanie   | `startPlay`, `playMode`                   |
| Pasek i pola prowadzą do grupy; strzałka bez celu nieaktywna       | `tapGroup`, `canTurn`, `turnGroup`        |
| Kropki: stawianie, zdejmowanie, bez stykania się; liczy się liczba | `tapDots`, `freePlace`, `answerOf`        |
| Wybór innej z trzech liczb zmienia odpowiedź                       | `chooseNumber`                            |
| Najwyżej dwie cyfry, bez zera na początku, zastępowanie, cofanie   | `acceptsDigit`, `typeDigit`, `eraseDigit` |
| „Dalej” do grupy bez odpowiedzi albo złej                          | `canGoOn`, `goOn`                         |
| Odhaczanie nie zmienia odpowiedzi ani ✓                            | `toggleMark`                              |
| ✓ po wypełnieniu, czeka na zmianę; pierwsza zła na widoku          | `canCheck`, `checkPlay`                   |
| Klawiatura komputera                                               | `pressKey`                                |
| Układ, rozmiary, tag „Interaktywna”, „Jak to działa”               | widok i teksty: faza 2                    |

## Findings

### F1 — Stuknięcie obok kropki działa inaczej, niż zapisał plan

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/lib/count/play.ts (`tapDots`, `freePlace`)
- **Detail**: Plan miał jeden próg: stuknięcie bliżej niż najmniejszy odstęp zdejmuje kropkę. Dziecku, które stawia kropki gęsto, znikałyby one zamiast przybywać. Kod zdejmuje kropkę tylko po stuknięciu w nią, a stuknięcie tuż obok stawia nową w najbliższym wolnym miejscu.
- **Fix**: Zapisać zasadę w US-56 i w „Critical Implementation Details” planu.
- **Decision**: FIXED

### F2 — Nazwy w stanie gry różnią się od planu

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/lib/count/play.ts (`CountPlayState`)
- **Detail**: Odpowiedzi są w `entries` (tekst albo kropki), a nie w `answers`, i doszedł eksport `canGoOn`, którego widok potrzebuje do wyłączenia klawisza „dalej”.
- **Fix**: Zostawić; glosariusz podaje nazwy z kodu.
- **Decision**: ACCEPTED
