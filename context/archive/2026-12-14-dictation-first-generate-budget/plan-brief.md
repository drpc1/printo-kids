# Budżet czasu pierwszego Generuj dyktanda graficznego — Plan Brief

> Full plan: `context/changes/dictation-first-generate-budget/plan.md`

## What & Why

Pierwsze Generuj dyktanda buduje cały katalog obrysów. Zimne, na lat7 i „Wszystkie”, zmierzyliśmy na 2,1–2,5 s CPU na komputerze; na telefonie 4–5× więcej, czyli powyżej reguły PRD „generowanie do 5 s”. Test dyktanda mierzy trzy poziomy łącznie w 15 s, więc tego nie złapie, a jesień (GitHub 564) dołoży kształtów.

## Starting Point

`catalogFor` (`src/lib/dictation/generate.ts:93`) buduje katalog raz na poziom i kategorię, walidując każdą z ok. 950 kombinacji (lat7), choć różnych obrysów jest ok. 350; kombinacje różniące się tylko dziurami dają tę samą sylwetkę i są walidowane od nowa.

## Desired End State

Zimne Generuj lat7 „Wszystkie” poniżej 0,8 s CPU, test z budżetem osobno na każdy poziom, który czerwieni przy celowym zepsuciu, i ten sam zbiór kart co dziś.

## Key Decisions Made

| Decision      | Choice                                                              | Why                                                                |
| ------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Budżet        | 5 s ÷ 5× telefon = 0,8 s średniej z 3 zimnych budowań               | zapas na wolny telefon wymagany przez zadanie                      |
| Mierzone      | `buildDictationCatalog` bez pamięci, `cpuClock()`                   | pamięć procesu uniemożliwia powtórzenie zimnego pomiaru            |
| Optymalizacja | zapamiętanie wyniku po sylwetce, potem klucze liczbowe jeśli trzeba | pomiar: koszt to walidacja duplikatów sylwetek, rozłożona na kroki |
| Lenistwo      | nie                                                                 | losowanie jednostajne wśród różnych obrysów wymaga całego zbioru   |
| Równoważność  | test z naiwnym budowaniem + jednorazowy odcisk wszystkich kategorii | optymalizacja nie może zmienić zbioru kart                         |

## Scope

**In scope:** budżety CPU dyktanda per poziom, tańsze budowanie katalogu, test równoważności.

**Out of scope:** reguły i wygląd karty, inne karty, kodgen, rozgrzewanie w UI.

## Architecture / Approach

`catalogFor` zostaje pamięcią nad wyeksportowanym `buildDictationCatalog`; w nim wynik walidacji sylwetki jest pamiętany po sygnaturze, `total` i `passing` liczą kombinacje jak dotąd.

## Phases at a Glance

| Phase                   | What it delivers                                     | Key risk                                  |
| ----------------------- | ---------------------------------------------------- | ----------------------------------------- |
| 1. Budżet CPU na poziom | testy budżetu per poziom, eksport budowania          | próg zbyt luźny lub zbyt wrażliwy na szum |
| 2. Tańsze budowanie     | pamięć po sylwetce (+ klucze liczbowe), równoważność | zmiana `passing`/kolejności kart          |

**Prerequisites:** brak. **Estimated effort:** ~1 sesja, 2 fazy.

## Open Risks & Assumptions

- Zapamiętanie samo może dać mniej niż 3×; wtedy klucze liczbowe w `outline.ts`.
- Czynnik 5× dla telefonu to założenie z zadania, nie pomiar.

## Success Criteria (Summary)

- Test czerwieni na jednym poziomie przy celowym zepsuciu.
- Zimne Generuj lat7 „Wszystkie” < 0,8 s CPU; zbiór kart bez zmian.
- test, lint, astro check, build zielone.
