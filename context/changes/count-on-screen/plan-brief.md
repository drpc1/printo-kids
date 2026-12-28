# „Policz” na ekranie: skrót planu

> Full plan: `context/changes/count-on-screen/plan.md`
> Makieta: `context/changes/count-on-screen/makieta.html`

## What & Why

Dziecko rozwiązuje kartę „Policz” na telefonie, tablecie albo komputerze rodzica, bez drukowania. Karta ćwiczy liczenie, a ekran przejmuje sprawdzanie, które dziś robi rodzic (S-80, GitHub 791, US-56, FR-069).

## Starting Point

Karta do druku jest na `main`, z czterema poziomami i trzema „Odpowiedziami”. Powłoka gry, klawiatura cyfr i głośnik działają już na dziesięciu kartach.

## Desired End State

Na stronie „Policz” jest przycisk „Rozwiąż na ekranie”, na każdym poziomie i przy każdej „Odpowiedzi”. Dziecko liczy te same obrazki co na kartce, podaje wynik, sprawdza ✓, a po dobrym rozwiązaniu chwali je postać. Gra niczego nie zapisuje.

## Key Decisions Made

| Decision            | Choice                                                       | Why (1 sentence)                                            | Source  |
| ------------------- | ------------------------------------------------------------ | ----------------------------------------------------------- | ------- |
| Układ Poziomów 1–2  | jeden rząd naraz, nad nim pasek czterech rzędów              | cztery rzędy naraz dałyby na telefonie obrazki po ok. 26 px | Makieta |
| Układ Poziomów 3–4  | całe pole naraz, pod nim pola odpowiedzi                     | dziecko liczy w wymieszanym polu, jak na kartce             | Makieta |
| „Narysuj kropki”    | stuknięcie stawia kropkę, stuknięcie w kropkę ją zdejmuje    | dziecko, które nie zna cyfr, robi to samo co ołówkiem       | Makieta |
| Odhaczanie obrazków | stuknięty obrazek blednie, bez licznika i bez wpływu na ✓    | pomaga pamiętać, co policzone, a policzyć trzeba samemu     | Makieta |
| Poziomy             | wszystkie cztery, na każdym urządzeniu                       | poziom wybiera rodzic; Poziom 4 na telefonie sprawdzi próba | Makieta |
| Zdania głośnika     | dwa nowe: „Postaw tyle samo kropek”, „Wybierz, ile ich jest” | na ekranie dziecko nie rysuje ani nie zakreśla              | Plan    |
| Podział pracy       | trzy fazy, trzy PR                                           | reguły można przejrzeć osobno od wyglądu                    | Plan    |

## Scope

**In scope:** reguły gry, widok w pionie i w poziomie, głośnik, teksty w językach z rejestru, tag „Interaktywna”, testy, mutacje, próba.

**Out of scope:** zmiany w druku i generatorze, podpowiedzi, licznik, zapis gry, gesty, nagrania głośnika, wydruk próbny z S-79.

## Architecture / Approach

Czyste reguły w `src/lib/count/play.ts`, a nad nimi `CountPlay` i `CountPlayBoard` w `PlayShell`. Jeden stan obsługuje trzy sposoby odpowiedzi. Wzorem jest „Zegar” w trybie Odczytaj.

## Phases at a Glance

| Phase              | What it delivers                                            | Key risk                                                   |
| ------------------ | ----------------------------------------------------------- | ---------------------------------------------------------- |
| 1. Reguły gry      | zasady US-56 w kodzie i testach, zapisy w PRD               | próg stawiania i zdejmowania kropek                        |
| 2. Widok gry       | gra na `/count` w układzie z makiety, w językach z rejestru | małe ekrany i zderzenie tekstów z równoległym francuskim   |
| 3. Mutacje i próba | reguły sprawdzone mutacjami, gra na telefonie i z dzieckiem | za małe obrazki Poziomu 4 albo zgadywanie zamiast liczenia |

**Prerequisites:** karta do druku na `main` (jest); telefon do próby; drukarka nie jest potrzebna.
**Estimated effort:** trzy sesje, po jednej na fazę, plus próby użytkowniczki.

## Open Risks & Assumptions

- Obrazki Poziomu 4 mają na telefonie ok. 25–30 px; policzenie i odhaczanie palcem może być trudne.
- ✓ odpowiada od razu, więc przy trzech liczbach do wyboru dziecko może zgadywać.
- Francuski powstaje równolegle: kto wejdzie na `main` drugi, dopisuje brakujące teksty.
- Zdania w językach innych niż polski to propozycje do sprawdzenia.

## Success Criteria (Summary)

- Dziecko rozwiązuje kartę każdego poziomu bez czytania i bez pomocy przy obsłudze.
- Złe odpowiedzi są pokazane bez zdradzania dobrej liczby.
- Druk, pasek i profil działają jak przed zmianą.
