# Zegar na ekranie (Połącz) — Plan Brief

> Full plan: `context/changes/clock-connect-on-screen/plan.md`
> Research: `context/changes/clock-connect-on-screen/research.md`

## What & Why

Dziecko ma łączyć na ekranie tarcze zegara z zegarami cyfrowymi tej samej godziny (S-67, GitHub 620), tak jak łączy obrazki z cieniami. Mechanika kreski już istnieje w „Cieniach”.

## Starting Point

Logika kreski jest w `shadows/play.ts` i zna kartę tylko przez liczbę par i odpowiedź. Zegar nie ma gry, tagu ani `onPlay`.

## Desired End State

W trybie Połącz przycisk „Rozwiąż na ekranie” otwiera widok gry jak w „Cieniach”; w pozostałych trybach przycisku nie ma. Karta ma tag „Interaktywna”.

## Key Decisions Made

| Decision                    | Choice                                   | Why                                 | Source      |
| --------------------------- | ---------------------------------------- | ----------------------------------- | ----------- |
| Przycisk w Odczytaj/Dorysuj | ukryty                                   | prosto, bez zmiany trybu pod palcem | Plan (user) |
| Tag „Interaktywna”          | tak                                      | karta ma grę                        | Plan (user) |
| Pora dnia przy 24 h         | zostaje w widoku                         | bez niej 24 h jest niejednoznaczne  | Plan (user) |
| Logika kreski               | wspólny rdzeń z fabryką po nazwach stron | brak kopii, stan „Cieni” bez zmian  | Plan        |

## Scope

**In scope:** rdzeń, `clock/play.ts`, plansza i widok, wpięcie, `onScreen`, opis, e2e, roadmapa i PRD.
**Out of scope:** gra w Odczytaj/Dorysuj, Stryker (S-71), zapis gry.

## Architecture / Approach

`createConnectPlay({from,to})` daje reguły; `shadows/play.ts` i `clock/play.ts` są cienkimi adapterami. `ClockPlayBoard` rysuje SVG z `drawDial`; `line-hit.ts` obsługuje gumkę.

## Phases at a Glance

| Phase              | What it delivers                                  | Key risk                                    |
| ------------------ | ------------------------------------------------- | ------------------------------------------- |
| 1. Rdzeń i logika  | refaktor „Cieni” + `clock/play.ts` + testy        | regresja „Cieni” (testy bez zmian ją łapią) |
| 2. Widok i wpięcie | plansza, widok, przycisk w Połącz, tag, e2e, docs | układ 5 wierszy na telefonie 360 px         |

**Prerequisites:** S-65 (zrobione).
**Estimated effort:** 2 fazy, ok. 2 sesji.

## Open Risks & Assumptions

- Wąska plansza (5 wierszy, proporcja ok. 0,6) może wymagać dostrojenia rozmiarów, by pole stuknięcia miało ≥ 56 px.

## Success Criteria (Summary)

- `ci`, `smoke`, `e2e` zielone; S-67 `done`; #620 do zamknięcia.
