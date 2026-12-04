# Sekwencje na ekranie (S-64) — Plan Brief

> Full plan: `context/changes/sequences-on-screen/plan.md`
> Research: `context/changes/sequences-on-screen/research.md`

## What & Why

Dziecko rozwiązuje kartę Sekwencji na ekranie urządzenia rodzica: wstawia stuknięciem kształty i liczby w puste pola ciągów, sprawdza ✓, a za dobre rozwiązanie chwali je postać (PRD US-47, FR-057). Ekran zdejmuje koszt rysowania kształtów i przejmuje sprawdzanie, które dziś robi rodzic.

## Starting Point

Wspólna powłoka widoku gry (`PlayShell`, przyciski palety, ✓, pochwała, wyjście) jest w `main` od S-61 („Kto ma więcej”). Karta Sekwencji niesie odpowiedź w każdym rzędzie (`values` i `gaps`), więc sprawdzenie to porównanie wartości. S-63 nie jest potrzebne.

## Desired End State

Obok Drukuj stoi „Rozwiąż na ekranie”. Widok pokazuje ciągi karty z kolorami z paska; paleta to kształty tej karty i gumka, a przy zaznaczonym polu z liczbą pod paletą pojawia się pasek 5 kolejnych liczb. ✓ przy pełnej karcie, złe pola wskazane bez dobrej odpowiedzi, pochwała i „Nowa karta”. Mieści się bez przewijania na telefonie w pionie i w poziomie oraz na tablecie.

## Key Decisions Made

| Decision           | Choice                                                                     | Why (1 sentence)                                                                         | Source   |
| ------------------ | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | -------- |
| Powłoka            | `PlayShell` bez zmian, reguły w `src/lib/sequence/play.ts`                 | Wzorzec S-61; S-62 też powłoki nie rusza.                                                | Research |
| Zależność od S-63  | Brak; prerequisite w roadmapie → S-61                                      | S-64 potrzebuje tylko powłoki z S-61.                                                    | Research |
| Kształty w palecie | Tylko kształty tej karty, kolejność katalogu, kredka z karty               | Brakujący kształt widać w rzędzie, a pozostałe kształty karty to naturalne zmyłki.       | Plan     |
| Liczby (OQ 28)     | Pasek 5 kolejnych liczb po zaznaczeniu pola, dobra w losowym miejscu, 1–20 | Mieści się bez przewijania, zmyłki to typowe pomyłki o jeden; pełne 1–20 się nie mieści. | Plan     |
| Liczby a stempel   | Liczby tylko „pole, potem liczba”                                          | Każde pole z liczbą ma inną odpowiedź, stempel nic nie daje.                             | Plan     |
| Pole 56 px         | Większy obszar stuknięcia pustego pola; 56 px dla palety, paska i ✓        | Ciąg zostaje jednym rzędem jak na kartce; sąsiednie puste pola ok. 40 px jak sudoku 9×9. | Plan     |
| Przeciąganie       | Nie w S-64; pozycja w roadmapie „Po tym kamieniu”, po teście z dzieckiem   | PRD wyklucza je w M-8; decyzja nie ginie.                                                | Plan     |
| Klawiatura         | Strzałki, 1–9 (kształt albo liczba paska), Backspace, Enter                | Spójnie z sudoku i „Kto ma więcej”.                                                      | Plan     |
| Zły wynik          | Wariant startowy: `WrongCellMark` na złych polach                          | Open Questions 23 nierozstrzygnięte; S-57 podmieni wszystkie karty.                      | Research |

## Scope

**In scope:**

- Reguły gry z testami, plansza, paleta z paskiem liczb, integracja na stronie Sekwencji
- E2E przebiegu i układu (telefony, tablet, poziom)
- PRD (US-47, NFR 56 px, OQ 28), słownik, roadmapa (prerequisite, przeciąganie), zdanie w opisie karty

**Out of scope:**

- Zmiany powłoki i innych kart na ekranie; przeciąganie; pełna paleta 1–20; wpisywanie liczb z klawiatury
- Tag „Interaktywna” i wiersz „Karty na ekranie” (S-66), Stryker (S-59), wariant złego wyniku (S-57)

## Architecture / Approach

`SequenceGenerator` otwiera `SequencePlay` z kartą strony. `SequencePlay` trzyma stan z `src/lib/sequence/play.ts` (wartości pustych pól, zaznaczone pole, stempel, okna paska liczb losowane raz na grę, złe pola) i składa `PlayShell` z `SequencePlayBoard` (SVG rzędów), paletą i ✓. Rysunek kształtu wydzielony z druku do `SequenceShapeGlyph`, wspólny dla druku, planszy i palety.

## Phases at a Glance

| Phase                                 | What it delivers                                  | Key risk                                                        |
| ------------------------------------- | ------------------------------------------------- | --------------------------------------------------------------- |
| 1. Słownik, PRD, roadmapa i reguły    | Decyzje zapisane, `sequence/play.ts` z testami    | Konflikty scalania z S-62 w słowniku, roadmapie, `package.json` |
| 2. Widok gry                          | Działający widok na stronie, e2e przebiegu        | Druk Sekwencji zmienia się przy wydzieleniu rysunku             |
| 3. Układ, „Jak to działa”, domknięcie | E2E układu bez przewijania, zdanie w opisie karty | Poziom 4 w poziomie na telefonie (pasek + paleta + ✓) na styk   |

**Prerequisites:** S-61 w `main` (jest). Przed każdym PR scalić `main` (S-62, S-66 mogą wejść w trakcie).
**Estimated effort:** ~3 sesje, 3 PR-y.

## Open Risks & Assumptions

- Pasek 5 liczb to świadome odstępstwo od papieru (zgadywanie 1 z 5); ✓ nie ocenia pól w trakcie, więc zgadywanie wielu pól naraz jest trudne. Potwierdzi test z dzieckiem.
- Układ w poziomie na `phone-360` może wymagać mniejszych przycisków w granicy 56 px; mierzy faza 3.

## Success Criteria (Summary)

- Dziecko rozwiązuje kartę Sekwencji każdego poziomu na telefonie bez przewijania i dostaje pochwałę za dobre rozwiązanie.
- Druk Sekwencji i inne widoki gry działają jak przed zmianą (e2e zielone).
