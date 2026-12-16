# Stryker dla gry na ekranie, część druga (S-71) — Plan Brief

> Full plan: `context/changes/stryker-m8-on-screen-2/plan.md`

## What & Why

Sprawdzamy mutacjami Strykera logikę gry na ekranie trzech gotowych kart: Zegar w trybie Połącz (S-67), Labirynt liczbowy (S-69) i Krzyżówka matematyczna (S-70). Chcemy wiedzieć, które błędy widoczne dla dziecka (zła kreska, zła droga, zła liczba, ✓ w złym momencie) nasze testy by przepuściły.

## Starting Point

Gra na ekranie ma testy jednostkowe (`play.test.ts`), ale zakresy Strykera z S-59 pokrywają tylko starsze karty. Reguły kreski są we wspólnym `connect-play/play.ts` bez własnego testu (kryją go testy Zegara i Cieni), a istniejące zakresy `number-maze` i `math-crossword` mutują generatory i reguły karty, nie grę.

## Desired End State

Trzy zakresy z configiem i skryptem `npm run mutate:<zakres>`, wyniki z decyzją dla każdego ocalałego mutanta w `reviews/stryker-results.md`, nowe testy dla luk z realnym ryzykiem, wiersze w `test-plan.md` §5a.

## Key Decisions Made

| Decision                       | Choice                                                           | Why                                                         | Source     |
| ------------------------------ | ---------------------------------------------------------------- | ----------------------------------------------------------- | ---------- |
| Wspólna kreska                 | w zakresie `on-screen-clock`, z testami Zegara i Cieni           | tam leży kod i tam go kryją testy                           | Plan       |
| Klawiatura cyfr i przybliżenie | w `on-screen-math-crossword`                                     | jedyny dziś konsument; osobne zakresy dałyby kilka mutantów | Plan       |
| S-68 (Kodowanie)               | poza tą zmianą; S-71 zostaje otwarty do czasu `on-screen-coding` | karta nie istnieje, czeka na makietę                        | Użytkownik |
| Ocalałe mutanty                | przegląd pojedynczo, asercja tylko przy błędzie widocznym        | AGENTS.md, bez gonienia 100%                                | Plan       |
| Roadmapa                       | nie zmieniamy ręcznie                                            | decyzja użytkownika                                         | Użytkownik |

## Scope

**In scope:** trzy zakresy (configi, skrypty, przebiegi), testy z luk, wyniki, §5a w test-plan, wzmianka w AGENTS.md.

**Out of scope:** Kodowanie na ekranie, zmiany kodu produktu, komponenty React, generatory, edycja roadmapy.

## Architecture / Approach

Faza na zakres: config i skrypt, przebieg w tle (komputer nie śpi), przegląd ocalałych, dopisanie testów, drugi przebieg, wpis do wyników, commit. Na końcu faza dokumentacyjna i pełne bramki.

## Phases at a Glance

| Phase                         | What it delivers                 | Key risk                                         |
| ----------------------------- | -------------------------------- | ------------------------------------------------ |
| 1. `on-screen-clock`          | kreska, gumka, ✓, line-hit       | mutanty zabijane tylko testami Cieni             |
| 2. `on-screen-number-maze`    | droga, ucinanie, porównanie      | czas przebiegu                                   |
| 3. `on-screen-math-crossword` | wpisywanie cyfr, ✓, przybliżenie | `board-zoom.ts` ma wiele mutantów geometrycznych |
| 4. Zamknięcie                 | §5a, AGENTS.md, bramki           | rozjazd wyników z tabelą                         |

**Prerequisites:** `npm ci` i `npx astro sync` (wykonane); S-67, S-69, S-70 gotowe.
**Estimated effort:** ~4 sesje, jedna na fazę.

## Open Risks & Assumptions

- `workerd.exe` jest zablokowany, więc brak lokalnego dev/Playwright; Stryker i `node --test` go nie potrzebują.
- Ocalały mutant może ujawnić błąd w produkcie; wtedy pytamy użytkownika zamiast poprawiać po cichu.
- S-71 w roadmapie zostanie `in-progress`/`planning` do czasu zakresu Kodowania; archiwizacja nie ustawia `done`.

## Success Criteria (Summary)

- Trzy nowe zakresy działają jednym poleceniem i mają opisane wyniki.
- Luki z błędem widocznym dla dziecka zamknięte testami z break-checkiem.
- Bramki zielone, nic nie wypchnięte bez zgody.
