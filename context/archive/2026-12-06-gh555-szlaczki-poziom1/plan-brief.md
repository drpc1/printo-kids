# Szlaczki Poziom 1: większa pula wzorów — Plan Brief

> Full plan: `context/changes/gh555-szlaczki-poziom1/plan.md`

## What & Why

Poziom 1 Szlaczków losuje 4 rzędy z puli 5 wzorów, więc kolejne karty są prawie identyczne. Powiększamy pulę do 11 wzorów (GitHub 555, punkt C), żeby karty rzadziej się powtarzały.

## Starting Point

Pula to jedna tablica w `levels.ts`: linia prosta, fala, zygzak, górki, miseczki. Generator, reguły kropek i testy każdego wzoru puli już istnieją. Poziom 2 ma gotowe łatwe wzory, których Poziom 1 nie używa.

## Desired End State

Poziom 1 ma 11 wzorów: 5 obecnych i 6 wybranych na podglądzie (`pointed`, `waveFlat`, `arcFlat`, `saw`, `fin`, `bell`). Z 11 wzorów po 4 daje ponad 7900 uporządkowanych zestawów (było 120). PRD opisuje nową pulę.

## Key Decisions Made

| Decision       | Choice                            | Why (1 sentence)                                                     | Source |
| -------------- | --------------------------------- | -------------------------------------------------------------------- | ------ |
| Źródło wzorów  | gotowe z `patterns.ts` + 2 nowe (`fin`, `bell`) | Gotowe są sprawdzone, nowe dają Poziomowi 1 własny zestaw | User   |
| Wielkość puli  | 11 wzorów (5 + 6 wybranych na makiecie) | Użytkowniczka wybrała 6 zamiast 5; powtórki praktycznie znikają | User   |
| Wykluczone     | kąty proste i pętle               | Poziom 1 to proste wzory dla 3–4 lat, ścieżka bez skrzyżowań         | User   |
| Makieta        | podglądy PNG, wybór wzorów przez użytkowniczkę | Jak w poprzednich zmianach; nic nieakceptowanego nie wchodzi do kodu | User   |

## Scope

**In scope:** makieta kandydatów, nowe wzory w `patterns.ts`, pula 11 w `levels.ts`, testy, PRD.

**Out of scope:** Poziomy 2–4, generator, kroki i wysokości, punkty A, B, D z #555.

## Architecture / Approach

Skrypt poza produktem renderuje kandydatów na parametrach Poziomu 1 z prawdziwych modułów `pattern-lines`. Po wyborze wzory wchodzą do kodu, a istniejący test 400 losowań pilnuje reguł.

## Phases at a Glance

| Phase                      | What it delivers                | Key risk                                           |
| -------------------------- | ------------------------------- | -------------------------------------------------- |
| 1. Makieta                 | Podgląd PNG kandydatów, wybór wzorów | Wzór za trudny dla 3–4 lat                         |
| 2. Kod                     | Nowe wzory, pula 11, testy      | Wzór łamie reguły kropek na łagodnych parametrach  |
| 3. Dokumenty i weryfikacja | PRD, pełny pakiet, impl-review  | Przeoczone miejsce z opisem puli 5 wzorów          |

**Prerequisites:** akceptacja podglądów przed Fazą 2.
**Estimated effort:** ~2 sesje.

## Open Risks & Assumptions

- Gotowe wzory z Poziomu 2 mogą na łagodnych parametrach Poziomu 1 wyjść zbyt niskie i płaskie; ocenia to użytkowniczka na podglądzie.
- Nowe wzory nie mają jeszcze rysunku; jeśli arkusz Gemini ma być punktem odniesienia, użytkowniczka wskaże plik.

## Success Criteria (Summary)

- Pula 11 wzorów, `npm test`, lint, `astro check`, build i e2e zielone.
- Użytkowniczka akceptuje podgląd przed kodem i potwierdza wydruk próbny.
