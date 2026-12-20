<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Kodowanie na ekranie (S-68)

- **Plan**: context/changes/coding-on-screen/plan.md
- **Scope**: Phase 1 of 4
- **Reviewed phases**: 1
- **Date**: 2026-12-16
- **Verdict**: APPROVED
- **Findings**: 0 critical, 0 warnings, 1 observation

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

Przegląd objął zmiany przygotowane do commita (przed commitem fazy):

- `src/lib/coding/play.ts`
- `src/lib/coding/play.test.ts`
- `src/lib/coding/card.ts`
- `src/lib/coding/layout.ts`
- `package.json`

Każdy punkt kontraktu planu ma zgodną implementację, a każdy przypadek testowy z planu ma swój test. Zgodnie z planem dłuższa droga do mety na Poziomie 4 jest złym sprawdzeniem (test `play.test.ts:473`).

Odstępstwa od planu są drobne i nie zmieniają jego sensu:

- `codingCommands` w `card.ts` liczy polecenia pól i druk korzysta z niego bez zmiany wyglądu;
- `tapPicture` i `playInProgress` przyjmują kartę;
- strzałki w Wykonaj zatrzymują się na pierwszym i ostatnim obrazku, bez zawijania;
- wpis z klawiatury wyłącza stempel.

Wyniki sprawdzeń automatycznych na tych samych przygotowanych plikach, z tej samej sesji:

| Sprawdzenie                              | Wynik                                        |
| ---------------------------------------- | -------------------------------------------- |
| `npm test`                               | 2548 pass, 0 fail                            |
| `npm run lint`                           | 0 błędów; jedno stare ostrzeżenie w archiwum |
| `npx astro check`                        | 0 błędów                                     |
| `npm run depcruise`                      | brak naruszeń                                |
| sprawdzenie celowym błędem (dwa łamania) | testy czerwone, plik przywrócony             |

## Findings

### F1 — Górna granica liczby 1–9 opiera się na kratce 10×10

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/lib/coding/play.ts:19
- **Detail**: `CODING_MAX_COUNT = 9` zakłada, że bieg w jednym kierunku ma najwyżej 9 kroków, bo Poziom 4 ma kratkę 10×10. Żaden test tego nie pilnuje. Gdyby poziom dostał większą kratkę, dobra odpowiedź „10 →” nie dałaby się wpisać.
- **Fix**: W `play.test.ts` dodać test, że każde polecenie z `codingCommands` na kartach z silnika mieści się w 1…`CODING_MAX_COUNT`, a każdy poziom z `grouped` ma kratkę co najwyżej 10×10.
- **Decision**: FIXED — test „every \"n →\" command fits the number palette 1–9” w `src/lib/coding/play.test.ts`; przy `CODING_MAX_COUNT = 8` test jest czerwony
