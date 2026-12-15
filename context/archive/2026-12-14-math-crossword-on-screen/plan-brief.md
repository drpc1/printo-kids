# Krzyżówka matematyczna na ekranie (S-70) — Plan Brief

> Full plan: `context/changes/math-crossword-on-screen/plan.md`
> Research: `context/changes/math-crossword-on-screen/research.md`
> Decyzje makiety: `context/changes/math-crossword-on-screen/mockup-decisions.md`

## What & Why

Dziecko rozwiązuje krzyżówkę matematyczną na ekranie urządzenia rodzica: stuka puste pole i wpisuje liczbę własną klawiaturą cyfr (US-52, FR-063). To pierwsza karta na ekranie z wpisem liczb wielocyfrowych i z planszą za małą na telefon; klawiatura cyfr posłuży potem Zegarowi w trybie Odczytaj.

## Starting Point

Sześć kart ma widok gry na wspólnym `PlayShell`, z regułami jako czystymi funkcjami w `src/lib/<karta>/play.ts`; najbliższy wzór to Sekwencje. Strona krzyżówki nie ma „Rozwiąż na ekranie”; klawiatury cyfr i przybliżania planszy nie ma w kodzie.

## Desired End State

„Rozwiąż na ekranie” otwiera krzyżówkę jak na kartce. Stuknięcie pustego pola je zaznacza, klawiatura cyfr pod planszą (dwa rzędy, w poziomie siatka z boku) wpisuje do trzech cyfr, „gotowe” kończy wpis, ✓ sprawdza, złe pola mają bordową ramkę, dobre rozwiązanie daje pochwałę. Na telefonie mała kratka (< ok. 40 px) przybliża planszę do ok. 48 px; palec przesuwa, dwa palce przybliżają, lupa i ✓ wracają do całości. Krzyżówka ma tag „Interaktywna”.

## Key Decisions Made

| Decision                    | Choice                                                            | Why (1 sentence)                                      | Source   |
| --------------------------- | ----------------------------------------------------------------- | ----------------------------------------------------- | -------- |
| Małe kratki na telefonie    | Każdy poziom, przybliżanie po stuknięciu, gesty, lupa             | Dziecko gra każdy poziom na urządzeniu pod ręką       | Makieta  |
| Klawiatura cyfr             | Dwa rzędy 1–5 ⌫ / 6–0 ↵, zawsze widoczna; w poziomie siatka 3 × 4 | Niska, plansza nie skacze                             | Makieta  |
| Koniec wpisu                | „Gotowe” albo stuknięcie innego pola, tego samego pola lub tła    | Jawny koniec, pole nie przeskakuje samo               | Makieta  |
| Pole, które ma już liczbę   | Pierwsza cyfra zastępuje liczbę                                   | Poprawka jednym stuknięciem                           | Makieta  |
| Klawisze komputera          | Cyfry, Backspace, Enter („gotowe”, bez zaznaczenia ✓), strzałki   | Gra bez myszy, jak Sekwencje                          | Plan     |
| ✓ przy przybliżonej planszy | Oddala do całości                                                 | Widać wszystkie złe pola                              | Plan     |
| Gesty                       | Własny kod: czyste funkcje w `src/lib/play/board-zoom.ts`         | Bez nowej zależności, testy i Stryker obejmują logikę | Plan     |
| Gdzie reguły wpisu          | `src/lib/play/digit-entry.ts`, wspólne, nie znają karty           | Zegar Odczytaj użyje ich bez kopiowania               | Research |

## Scope

**In scope:** reguły wpisu cyfr i przybliżenia, stan gry krzyżówki, `DigitKeypad`, plansza i widok gry, wpięcie w stronę, klawisze komputera, przybliżanie gestami, e2e reguł i układu, tag „Interaktywna”, zdanie w „Jak to działa”, słownik i roadmapa.

**Out of scope:** klawiatura systemowa, pasek liczb, „dalej”, gra tylko na części poziomów, „Pokaż rozwiązanie” w grze, zapis gry, Zegar Odczytaj, przybliżanie innych kart, Stryker (S-71).

## Architecture / Approach

Czyste funkcje (`src/lib/play/digit-entry.ts`, `src/lib/play/board-zoom.ts`, `src/lib/math-crossword/play.ts`) trzymają reguły; `MathCrosswordPlay` trzyma stan na `PlayShell`; `DigitKeypad` obok `PlayControls` w `controls`; `MathCrosswordPlayBoard` rysuje SVG w warstwie z `transform` i obsługuje gesty pointer events, wołając funkcje przybliżenia. Miejsca zakreskowane liczy jedna funkcja dla arkusza i planszy.

## Phases at a Glance

| Phase                                    | What it delivers                                                 | Key risk                                              |
| ---------------------------------------- | ---------------------------------------------------------------- | ----------------------------------------------------- |
| 1. Reguły gry, wpisu cyfr i przybliżenia | Czyste funkcje z testami, wydzielone miejsca zakreskowane        | Strzałki w siatce 2D niejasne na brzegach             |
| 2. Widok gry i integracja                | Klawiatura cyfr, plansza, widok, „Rozwiąż na ekranie”, e2e reguł | Fokus i klawisze komputera przy klawiaturze ekranowej |
| 3. Przybliżanie, układ, tag i domknięcie | Gesty, e2e układu na 4 projektach, tag, „Jak to działa”          | Pinch na iOS przybliża stronę zamiast planszy         |

**Prerequisites:** S-56 (powłoka gry, złe pole) na `main`; makieta rozstrzygnięta (OQ 32 zamknięte).
**Estimated effort:** ok. 2–3 sesje, 3 fazy, PR po każdej fazie z `/10x-impl-review`.

## Open Risks & Assumptions

- iOS Safari może przybliżać stronę mimo `touch-action: none`; plan blokuje `gesturestart`, potwierdza próba na telefonie.
- Progi 40 px i 48 px są startowe; potwierdza je test z dzieckiem.
- S-67–S-69 zmieniają te same listy (`cards.ts`, testy katalogu, słownik, PRD); drobne konflikty przy scalaniu.

## Success Criteria (Summary)

- Dziecko rozwiązuje krzyżówkę każdego poziomu na telefonie, tablecie i komputerze bez przewijania.
- Złe pola widać po ✓ bez dobrej liczby; dobre rozwiązanie daje pochwałę.
- PR do `main` przechodzi `ci`, `smoke`, `e2e`; S-70 `done`.
