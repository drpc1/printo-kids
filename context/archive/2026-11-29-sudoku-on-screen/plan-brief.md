# Sudoku na ekranie (S-56) — Plan Brief

> Full plan: `context/changes/sudoku-on-screen/plan.md`
> Frame brief: `context/changes/interactive-cards-sudoku/frame.md`
> Research: `context/changes/sudoku-on-screen/research.md`

## What & Why

Przedszkolak, który nie czyta, rozwiązuje sam, na urządzeniu rodzica, kartę ćwiczącą logikę. Wstawienie odpowiedzi nie kosztuje go rysowania, a karta bez słów przejmuje sprawdzanie, które dziś robi rodzic (frame). S-56 to pierwszy kawałek M-8: sudoku na ekranie, z jakością dotyku i układu na telefonach jako celem.

## Starting Point

Strona `/sudoku` generuje kartę z jednym rozwiązaniem (`givens`, `solution`), ma kolory i postać z paska, a Drukuj daje jedną stronę A4. Klikalna makieta (`/mockup-sudoku.html`) pokazała zachowanie gry i zostaje; w kodzie produktu nie ma jeszcze ani widoku gry, ani obsługi Wstecz, ani własnych animacji.

## Desired End State

Rodzic generuje kartę i stuka „Rozwiąż na ekranie”. Dziecko widzi tę planszę na całym ekranie bez tekstu, wstawia symbole stemplem albo „pole, potem symbol”, sprawdza ✓, po błędzie widzi ramki na złych polach, a po dobrym rozwiązaniu postać wskakuje na planszę i zostaje, lecą gwiazdki, a strzałka daje nową planszę. Rodzic wychodzi strzałką w rogu albo Wstecz (w trwającej grze po pytaniu „Gra trwa. Wyjść?”) i drukuje jak dotąd; nic nie jest zapisywane.

## Key Decisions Made

| Decision                    | Choice                                                                                                                                                 | Why (1 sentence)                                                                     | Source                   |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------ | ------------------------ |
| Sprawdzanie                 | tylko ✓, aktywny przy pełnej planszy i po zmianie                                                                                                      | błąd dopiero na końcu, jak przy sprawdzaniu przez rodzica                            | Frame/PRD                |
| Wstawianie                  | stempel i „pole, potem symbol” naraz; gumka tak samo; szarzenie                                                                                        | test makiety v1 użytkowniczki                                                        | Frame/PRD                |
| Po złym sprawdzeniu         | przerywana ramka na złych polach, w jednym komponencie                                                                                                 | wariant startowy, S-57 podmieni go po teście z dzieckiem                             | PRD/roadmapa             |
| Ramka znika                 | gdy dziecko zmieni to pole                                                                                                                             | widać, ile zostało do poprawy                                                        | Plan                     |
| Pole podane przy stuknięciu | krótki błysk                                                                                                                                           | dziecko widzi, że stuknięcie dotarło                                                 | Plan                     |
| Postać                      | tylko przy pochwale; wskakuje i zostaje na planszy do nowej planszy                                                                                    | rodzic, który przyjdzie później, widzi, że poszło dobrze                             | Frame + Plan             |
| Nowa plansza                | zastępuje kartę strony (to samo co Generuj)                                                                                                            | po wyjściu Drukuj drukuje planszę, którą dziecko ostatnio miało                      | Research (1)             |
| Przycisk na stronie         | na telefonie osobny wiersz pod Generuj i Drukuj, od `sm` w wierszu                                                                                     | trzy przyciski w wierszu 360 px by się ścisnęły                                      | Research (2)             |
| Wyjście                     | strzałka do tyłu w lewym górnym rogu, jedno stuknięcie; w trwającej grze okienko „Gra trwa. Wyjść?” (duże „Zostań”, mniejsze „Wyjdź”); Wstecz tak samo | przytrzymanie było nieintuicyjne; okienko chroni przed przypadkowym wyjściem dziecka | Użytkowniczka 2026-11-30 |
| Esc                         | nie zamyka                                                                                                                                             | wyjście tylko strzałką i Wstecz                                                      | Research (3)             |
| Pole 9×9 przy 360 px        | ≥ 38 px (mniejsze marginesy niż w makiecie)                                                                                                            | makieta dawała ok. 37 px                                                             | Research (4)             |
| „Jak to działa”             | opis sudoku przeredagowany do trzech zdań                                                                                                              | zasada pola `description`                                                            | Research (5)             |
| Ruch                        | przy „ogranicz ruch” bez animacji                                                                                                                      | dostępność                                                                           | Research (6)             |
| Pełny ekran                 | warstwa na całe okno, bez Fullscreen API                                                                                                               | iPhone go nie obsługuje                                                              | Plan                     |

## Scope

**In scope:**

- Słownik, moduł zasad gry `src/lib/sudoku/play.ts` z testami
- Przycisk w `CardPage` (opcjonalny prop) i stan gry w `SudokuGenerator`
- Widok gry `SudokuPlay` w portalu radix `Dialog`, `print:hidden`; pochwała, gwiazdki, nowa plansza, wyjście, Wstecz, klawiatura
- Zdanie na „Jak to działa”; e2e przebiegu i układu na telefonach, tablecie i w poziomie

**Out of scope:**

- Inny wariant złego sprawdzenia (S-57), „Jak poszło” i zapis (S-58), Stryker (S-59), test-plan (S-60)
- Inne karty na ekranie, głos, podpowiedzi w trakcie, przeciąganie, Spacja, Fullscreen API
- Usuwanie makiety; ukrywanie przycisku przy 4×4

## Architecture / Approach

Zasady gry to czysta funkcja (`play.ts`: stan → stuknięcie / klawisz / sprawdzenie → stan), testowana `node --test`. `SudokuPlay` trzyma ten stan i rysuje planszę jednym skalowanym SVG z gotowych kształtów i kredek, w pełnoekranowym portalu poza `#worksheet-home`, więc reguły i testy druku zostają nietknięte. `SudokuGenerator` przekazuje kartę, kolory i postać, a „nowa plansza” woła jego Generuj.

## Phases at a Glance

| Phase                              | What it delivers                                             | Key risk                                                    |
| ---------------------------------- | ------------------------------------------------------------ | ----------------------------------------------------------- |
| 1. Słownik i zasady gry            | hasła w słowniku, `play.ts` z testami, ekran bez zmian       | reguły rozjadą się z makietą — testy na przypadkach z US-43 |
| 2. Widok gry i wejście             | przycisk, pełny ekran, ✓, pochwała, wyjście, e2e przebiegu   | Wstecz / historia i druk w trakcie gry                      |
| 3. Układ na telefonach i tabletach | e2e wymiarów na projektach CI i w poziomie, poprawki, iPhone | poziom na małym telefonie (paleta 9×9 + ✓ obok planszy)     |

**Prerequisites:** PRD v7 i roadmapa M-8 na `main` (PR 528–530); brak blokad dla S-56.
**Estimated effort:** ok. 3–4 sesje w 3 fazach (faza 2 największa).

## Open Risks & Assumptions

- Okienko „Gra trwa. Wyjść?” to jedyny tekst widoku gry (dla rodzica); dziecko, które stuka na oślep, ma trafić w duże „Zostań” — sprawdzi to test z dzieckiem.
- Wstecz w trwającej grze musi ponownie wpisać historię, zanim pokaże okienko; zachowanie gestu wstecz w Brave iOS i Androidzie sprawdzi faza 3.
- iOS: przewijanie i „gumka” strony pod widokiem gry (overscroll) mogą wymagać poprawek, które pokaże dopiero iPhone.
- Na 4×4 ramka prawie wskazuje odpowiedź — świadomie, do rozstrzygnięcia w S-57.

## Success Criteria (Summary)

- Dziecko samo rozwiązuje sudoku na telefonie, tablecie i komputerze bez przewijania i bez tekstu, a rodzic wychodzi z gry tylko celowo.
- Druk i ustawienia karty działają jak przed zmianą; gra niczego nie zapisuje.
- Testy jednostkowe i e2e na projektach CI przechodzą; użytkowniczka potwierdza grę na iPhonie i tablecie.
