# Kodowanie na ekranie, Wykonaj: dziecko prowadzi drogę po planszy — Plan Brief

> Full plan: `context/changes/gh657-kodowanie-wykonaj-droga/plan.md`

## What & Why

W trybie Wykonaj dziecko dziś stuka obrazek, do którego doszłoby ze strzałek, więc całą drogę liczy w głowie, a plansza wygląda jak do prowadzenia postaci, ale nie reaguje na dotyk (GitHub 657). Po zmianie dziecko prowadzi postać po planszy palcem albo stukaniem, a obrazek, na którym droga się kończy, jest jego odpowiedzią.

## Starting Point

Stan Wykonaj trzyma jeden wybrany obrazek (`pick`), plansza nie ma dotykalnych kratek, a po dobrym wyborze odtwarza się chód postaci. W „Labiryncie liczbowym” jest gotowa mechanika drogi dziecka (stuknięcia, prowadzenie palcem, ucięcie, zapas stuknięcia, zła droga), którą można ponownie użyć.

## Desired End State

Dziecko prowadzi postać kratka po kratce zgodnie ze strzałkami pod planszą. Droga nie wchodzi na przeszkody ani na kratkę, na której już była, i ma tyle kroków co strzałek. Strzałki zapalają się według zrobionych kroków. Droga zgodna ze strzałkami od razu daje pochwałę; inna pokazuje pierwszą złą kratkę i bordowy ogon, bez pokazywania dobrej drogi.

## Key Decisions Made

| Decision          | Choice                                                              | Why (1 sentence)                                                                  | Source |
| ----------------- | ------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ------ |
| Tryb drogi        | Swobodna, ocenia dopiero ✓ (bez trybu prowadzonego)                 | Bliższa papierowi i nie ocenia w trakcie, jak „Labirynt liczbowy”.                | Plan   |
| Przeszkody        | Droga nie wchodzi na przeszkody ani na odwiedzoną kratkę           | Droga karty też nie wraca na to samo pole, więc dobra droga zawsze przechodzi.    | Plan   |
| Ocena drogi       | Dobra tylko droga równa drodze karty; błąd: pierwsza zła kratka     | Liczba strzałek zwykle wyklucza inną dobrą drogę; spójne z Zapisz i labiryntem.   | Plan   |
| Postać            | Idzie z końcem drogi; przy „Brak” rusza się sama droga, „Start” stoi | Dziecko widzi, że prowadzi postać; nie trzeba odtwarzać chodu po sprawdzeniu.     | Plan   |
| Strzałki          | Zapalają się według zrobionych kroków, bez oceny                    | Dziecko nie gubi miejsca na liście, a gra nadal nie ocenia w trakcie.             | Plan   |
| Długość i ✓       | Najwyżej tyle kroków co strzałek; ✓ po wszystkich krokach           | Strzałki są licznikiem, a droga nie ucieka poza kartę.                            | Plan   |
| Układ             | Wykonaj: mniejsze pola strzałek, większa kratka (liczby z makiety)  | Pola są tylko do odczytu, a kratkę dotyka palec.                                  | Plan   |
| Wspólny kod       | Helpery geometrii i obsługa wskaźnika wyciągnięte z labiryntu liczbowego | Jedna mechanika w dwóch kartach bez kopiowania.                              | Plan   |

## Scope

**In scope:** reguły drogi w `coding/play.ts`, wspólne helpery, widok i układ Wykonaj, zapalanie strzałek, PRD, glosariusz, e2e, Stryker.

**Out of scope:** ikona z głośnikiem, tryb prowadzony, zmiany w Zapisz i na papierze, gumka w Wykonaj, uznawanie innej drogi do dobrego obrazka.

## Architecture / Approach

W stanie `route` (kratki od startu) zastępuje `pick`; sprawdzenie porównuje `route` z `walk(card)` i zwraca pierwszą kratkę poza drogą karty. `cellsAlong`, stuknięcie z zapasem i obsługa wskaźnika wędrują do wspólnych modułów, z których korzystają „Labirynt liczbowy” i Wykonaj. Odtwarzanie chodu (`useWalkReplay`) przestaje być potrzebne. Dokumenty przepisuję po kodzie.

## Phases at a Glance

| Phase                     | What it delivers                                                  | Key risk                                                          |
| ------------------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------- |
| 1. Reguły drogi dziecka   | `route`, `tapRoute`, `doneFields`, wspólne helpery, testy         | Wyciągnięcie helperów nie może zmienić „Labiryntu liczbowego”.    |
| 2. Widok Wykonaj          | Dotyk, postać z palcem, strzałki, zła droga, własny układ         | Wygodna kratka 10×10 na telefonie; zgodność z Zapisz co do piksela. |
| 3. PRD i glosariusz       | US-50, FR-061, tabela i słownik opisują prowadzenie drogi         | Zostawienie śladów starej reguły (stukanie obrazka).              |
| 4. e2e, Stryker, przegląd | Testy przeglądarkowe, mutacyjne, `/10x-impl-review`               | Przepisanie testów Wykonaj na dotyk i prowadzenie palcem.         |

**Prerequisites:** zmiana GitHub 659 (Zapisz bez chodu postaci) wcielona w `main`, bo dotyka tych samych plików; faza 1 startuje od aktualnego `main`.
**Estimated effort:** ok. 4 sesje, po jednej na fazę (każda z osobnym PR).

## Open Risks & Assumptions

- Drzewo robocze współdzielą inne sesje (Zapisz, Sekwencje, Od najmniejszego); zmiana zaczyna się od czystego `main`.
- Na Poziomie 4 sprawdzenie liczy drogę kratka po kratce, więc inna kolejność poleceń prowadząca do tej samej drogi jest dobra tylko wtedy, gdy kratki się zgadzają (porównanie dotyczy kratek, nie poleceń).
- Wartości podłóg układu (pole 32–40 px, kratka od 32 px) są startowe i wymagają makiety na telefonie.
- Strona „Jak to działa” może opisywać stukanie obrazka; sprawdzam w fazie 3.

## Success Criteria (Summary)

- Dziecko w Wykonaj prowadzi postać po planszy zamiast liczyć drogę w głowie.
- Droga nie wchodzi na przeszkody, strzałki pokazują postęp, a zła droga wskazuje pierwszy błąd bez pokazywania dobrej drogi.
- Gra niczego nie zapisuje i nie ma tekstu do czytania; „Labirynt liczbowy” i Zapisz działają jak wcześniej.
