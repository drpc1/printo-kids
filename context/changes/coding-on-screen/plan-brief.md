# Kodowanie na ekranie (S-68) — Plan Brief

> Full plan: `context/changes/coding-on-screen/plan.md`
> Research: `context/changes/coding-on-screen/research.md`

## What & Why

Rodzic daje dziecku kartę kodowania do rozwiązania na ekranie (US-50, FR-061, GitHub 621).

- W trybie Zapisz dziecko wpisuje strzałkami drogę do mety, a na Poziomie 4 polecenia „n →”.
- W trybie Wykonaj stuka obrazek, do którego prowadzą podane strzałki.

Po ✓ postać idzie po strzałkach dziecka. Dziecko widzi, dokąd naprawdę prowadzi jego zapis, tak jak sprawdza palcem na papierze.

## Starting Point

Karta do druku jest gotowa (S-42), a dziewięć innych kart ma widok gry na wspólnej powłoce `PlayShell`. Wzory reguł, podpięcia strony i testów są w sudoku, „Który nie pasuje”, „Cieniach” i „Labiryncie liczbowym”. Gra nie ma jeszcze animacji sterowanej timerem. Rysunki karty są zamknięte w `CodingSheet.tsx`.

## Desired End State

Na stronie `/coding` jest „Rozwiąż na ekranie”.

**Zapisz:**

- stempel i „pole, potem symbol” działają jak w sudoku; na Poziomie 4 pole ma liczbę i strzałkę;
- zaznaczenie samo przechodzi na następne puste pole;
- po ✓ postać idzie krok po kroku, trzęsie się przed przeszkodą, a jedna ramka wskazuje pole do poprawy;
- dobra droga kończy się pochwałą na mecie.

**Wykonaj:** obwódka obrazka; zły dostaje ramkę, przy dobrym postać idzie do obrazka.

**Całość:** wszystkie poziomy mieszczą się bez przewijania na telefonie w pionie i w poziomie.

## Key Decisions Made

| Decision                      | Choice                                                                                             | Why (1 sentence)                                                         | Source                |
| ----------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | --------------------- |
| Złe sprawdzenie w Zapisz      | Postać idzie po strzałkach dziecka, droga bordowa od pierwszego złego kroku, jedna ramka           | Dziecko widzi skutek swoich strzałek, a dobra droga nie jest pokazana    | Makieta (2026-12-15)  |
| „n →” na Poziomie 4           | Dwie palety zawsze widoczne (1–9, strzałki z gumką), pole z dwiema częściami                       | Obie palety działają jak w sudoku, bez nowej zasady                      | Makieta (2026-12-15)  |
| Pole, potem symbol            | Zaznaczenie przechodzi na następne puste pole, z zawinięciem; Poziom 4 dopiero przy pełnym polu    | Drogę pisze się po kolei, jak w zeszycie                                 | Makieta (2026-12-15)  |
| Meta dłuższą drogą (Poziom 4) | Złe sprawdzenie, ramka na pierwszym polu różnym od karty                                           | Polecenie karty mówi „najkrótszą”                                        | Research (2026-12-16) |
| Rozmiary na Poziomie 4        | Przyciski palet co najmniej 44 px (zamiast 56), pola co najmniej 44 px, kratka co najmniej 24 px   | Tak wyglądała makieta; w poziomie 56 px się nie mieści                   | Plan                  |
| Klawiatura                    | Strzałki i cyfry wpisują w zaznaczone (albo pierwsze puste) pole, Backspace czyści, Enter sprawdza | Pisze się drogę bez osobnego kursora                                     | Plan                  |
| Wykonaj po dobrym ✓           | Postać idzie drogą karty do obrazka, potem pochwała; po złym tylko ramka                           | Oba tryby kończą się tak samo, a chodzenie po złym zdradziłoby odpowiedź | Plan                  |
| Wynik sprawdzenia             | `checkPlay` liczy całe przejście naraz, widok tylko je odtwarza (320 ms na krok)                   | Reguły i testy bez zegara; ograniczony ruch daje od razu stan końcowy    | Research / Plan       |

## Scope

**In scope:**

- reguły `src/lib/coding/play.ts` z testami;
- wspólne rysunki karty;
- plansza, widok, palety, przycisk i znacznik `onScreen`;
- przejście postaci w czasie;
- układ z testem na wszystkich projektach e2e;
- usunięcie makiety z `public/`;
- słownik, indeks PRD i roadmapa.

**Out of scope:**

- Stryker (S-71) i `test-plan.md` (S-60);
- zmiany karty do druku i generatora;
- strzałki klawiatury jako kursor;
- chodzenie po złym wyborze w Wykonaj;
- mniejsze przyciski poza Poziomem 4.

## Architecture / Approach

Czyste reguły (`play.ts`) dają stan i `CodingCheck`: kratki przejścia, pole każdego kroku, powód zatrzymania, pierwszy zły krok i pole z ramką. `CodingPlay` trzyma stan i podaje `PlayShell` planszę (`CodingPlayBoard`, jeden SVG z kratką, polami i drogą), palety i ✓. Hook `useWalkReplay` odsłania kroki co 320 ms, a przy ograniczonym ruchu od razu. Pochwała przychodzi po końcu przejścia. Strona `CodingGenerator` wpina grę tak jak `ShadowsGenerator`.

## Phases at a Glance

| Phase                 | What it delivers                                                         | Key risk                                                                    |
| --------------------- | ------------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| 1. Reguły gry         | `play.ts` z testami obu trybów                                           | Dobre / złe sprawdzenie na Poziomie 4 (dłuższa droga, brzeg w środku „n →”) |
| 2. Widok gry i strona | Grywalny widok z wynikiem od razu, tag „Interaktywna”, e2e przepływu     | Wspólne rysunki nie mogą zmienić wydruku                                    |
| 3. Przejście postaci  | Postać idzie krok po kroku, pochwała po dojściu                          | Pierwsza animacja z timerem: sprzątanie, ograniczony ruch, blokada wpisu    |
| 4. Układ i porządki   | Progi rozmiarów, układ w poziomie, test układu, makieta usunięta, `done` | Poziom 4 przy 9 i więcej polach w poziomie (makieta wychodziła poza ekran)  |

**Prerequisites:** S-62 i S-64 gotowe (powłoka gry, tag „Interaktywna”); US-50 w PRD w obecnym brzmieniu.
**Estimated effort:** ~4 sesje, jedna na fazę, każda z własnym PR do `main`.

## Open Risks & Assumptions

- Progi 44 / 44 / 24 px mogą okazać się za ciasne na `phone-360` w poziomie przy 18 polach. Wtedy test układu pokaże, co ustąpić. Zmiana progu wraca do użytkowniczki.
- Na prawdziwym telefonie układu nie mierzono; potwierdzi to staging w fazie 4.
- Liczby 1–9 obejmują każde polecenie Poziomu 4, bo bieg na kratce 10×10 ma najwyżej 9 kroków. To wniosek z wymiaru kratki, a nie z testu generatora.

## Success Criteria (Summary)

- Dziecko rozwiązuje kartę kodowania na telefonie w obu trybach i na każdym poziomie bez przewijania.
- Po złym ✓ widzi, dokąd prowadzą jego strzałki, i jedno pole do poprawy; po dobrym jest pochwała.
- `ci`, `smoke` i `e2e` zielone na każdym PR fazy.
