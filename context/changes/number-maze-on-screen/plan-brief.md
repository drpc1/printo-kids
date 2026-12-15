# „Labirynt liczbowy” na ekranie (S-69) — Plan Brief

> Full plan: `context/changes/number-maze-on-screen/plan.md`
> Research: `context/changes/number-maze-on-screen/research.md`

## What & Why

Siódma karta na ekranie (PRD US-51, FR-062, GitHub 622): dziecko prowadzi na urządzeniu rodzica drogę „Labiryntu liczbowego” od startu do mety, sprawdza ✓, a za dobrą drogę chwali je postać. Zapisanie drogi na papierze to dla karty „Liczby” koszt, a nie ćwiczona umiejętność, więc karta spełnia kryterium ekranu.

## Starting Point

Sześć kart ma widok gry na wspólnej `PlayShell` z regułami w `src/lib/<karta>/play.ts`. „Labirynt liczbowy” ma kartę z jedyną drogą (`NumberMazeCard.path`), ale nie ma widoku gry ani `onScreen`.

## Desired End State

„Rozwiąż na ekranie” na `/number-maze` otwiera kratkę z liczbami; dziecko stuka albo prowadzi palcem kolejne kratki, ucina drogę stuknięciem wcześniejszej kratki, a ✓ po dojściu do mety porównuje drogę z drogą karty. Zła droga ma ramkę na pierwszej złej kratce i bordowy ogon; karta ma tag „Interaktywna”; Poziomy 1–6 mieszczą się bez przewijania na telefonie w pionie i w poziomie.

## Key Decisions Made

| Decision            | Choice                                                                    | Why (1 sentence)                                                    | Source                  |
| ------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------- | ----------------------- |
| Złe sprawdzenie     | Wariant C: ramka na pierwszej złej kratce i bordowa droga od niej do mety | Jedno miejsce do poprawy i widać, co wymienić                       | Makieta (użytkowniczka) |
| Sposób prowadzenia  | Stuknięcia i palec, jedna akcja `tapCell`                                 | Palec szybszy na dużych poziomach; reguły nie znają palca           | Makieta + Plan          |
| Mała kratka         | Stuknięcie z zapasem do 1,5 kratki od końca drogi (`tapTarget`)           | Kratka Poziomu 4 ma 38–42 px na telefonie 360 px                    | Makieta                 |
| Wygląd drogi        | Półprzezroczysta linia akcentu pod liczbami i blade tło kratek drogi      | Liczby zostają czytelne                                             | Makieta                 |
| Start i meta        | Ramki i napisy „Start”/„Meta” jak na papierze                             | Część karty, nie polecenie                                          | Makieta                 |
| Klawiatura          | Strzałki prowadzą drogę, Backspace ucina ostatnią, Enter sprawdza         | Szybkie jak palec, bez kursora                                      | Plan (użytkowniczka)    |
| Zła kratka w kodzie | Pierwszy indeks, na którym droga dziecka różni się od drogi karty         | Równoważne z „liczba nie jest następną” dzięki jedynej drodze karty | Research                |
| Dostarczenie        | Trzy fazy, każda z `/10x-impl-review` i własnym PR                        | Małe przeglądy                                                      | Plan (użytkowniczka)    |

## Scope

**In scope:** `src/lib/number-maze/play.ts` i testy; `NumberMazePlayBoard`, `NumberMazePlay`; przycisk na stronie; `onScreen` i zdanie w `cards.ts`; listy kart na ekranie w testach; e2e przepływu i układu; usunięcie makiety z `public/`; słownik i S-69 `done`.

**Out of scope:** Stryker (S-71), `test-plan.md` (S-60), zmiany karty do druku, gumka, cofanie, kursor klawiatury, zapis gry, pole 56 px dla kratki.

## Architecture / Approach

Reguły są czystymi funkcjami nad drogą dziecka (`path`, `dirty`, `solved`, `wrongFrom`). Plansza (jeden SVG) liczy punkt wskaźnika w jednostkach kratki, `tapTarget` wybiera kratkę (z zapasem), `tapCell` przedłuża albo ucina; prowadzenie palcem to ten sam `tapCell` w `pointermove` z przechwyceniem wskaźnika i `touch-none`. `NumberMazePlay` trzyma stan i podaje planszę oraz ✓ do `PlayShell`, która obsługuje wyjście, pytanie „Gra trwa. Wyjść?” i pochwałę.

## Phases at a Glance

| Phase                 | What it delivers                                    | Key risk                                              |
| --------------------- | --------------------------------------------------- | ----------------------------------------------------- |
| 1. Reguły gry         | `play.ts` + testy jednostkowe                       | Przypadki brzegowe zapasu przy krawędzi planszy       |
| 2. Widok gry i strona | Plansza, widok, przycisk, `onScreen`, e2e przepływu | Prowadzenie palcem a gesty przeglądarki; e2e lokalnie |
| 3. Układ i porządki   | E2E układu, bez makiety, słownik, S-69 `done`       | Kratka w poziomie z napisami ok. 34 px                |

**Prerequisites:** PR #629 (makieta) zmerge’owany; US-51 przepisane (commit `d5e4782f`).
**Estimated effort:** ok. 2–3 sesje, trzy PR z CI ok. 12 min każdy.

## Open Risks & Assumptions

- `npm run dev` nie startuje w tym worktree (`spawn UNKNOWN` z miniflare); e2e lokalnie może wymagać innego katalogu, inaczej polegamy na CI.
- Równoległe S-67 i S-70 dopisują karty do tych samych list (`cards.test.ts`, `catalog.spec.ts`, skrypt `test`); drobne konflikty przy scalaniu.
- Poziom 4 nie był sprawdzony na prawdziwym telefonie; zapas i palec mają wyrównać kratkę 38–42 px.

## Success Criteria (Summary)

- Dziecko rozwiązuje „Labirynt liczbowy” na telefonie stuknięciami albo palcem, bez przewijania, na każdym poziomie.
- Zła droga pokazuje miejsce, od którego jest zła, bez zdradzania dobrej drogi; dobra daje pochwałę.
- PR do `main` przechodzi `ci`, `smoke` i `e2e`, a S-69 ma status `done`.
