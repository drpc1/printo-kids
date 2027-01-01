# Kształty na karcie labiryntu: skrót planu

> Pełny plan: `context/changes/maze-shapes/plan.md`

## What & Why

Karta „Labirynt” zawsze jest prostokątem z kwadratowych pól. Dodajemy wybór „Kształt”, żeby rodzic mógł wydrukować labirynt, który wygląda inaczej: z plastra miodu, sześcianów, w kole albo w sercu.

## Starting Point

Labirynt ma sześć poziomów i jedno ustawienie, poziom. Kod zna tylko wiersze i kolumny kwadratów, a PRD mówi wprost, że obrys zostaje pionowym prostokątem.

## Desired End State

Rodzic wybiera na pasku jeden z sześciu kształtów, dostaje kartę z jedną drogą i drukuje ją na jednej stronie A4. Wybór zostaje w profilu. Kto nic nie zmieni, widzi dzisiejszy labirynt.

## Key Decisions Made

| Decyzja             | Wybór                                                             | Dlaczego                                                                                                   |
| ------------------- | ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Kształty            | Kwadraty, Plaster miodu, Koło, Serce, Sześciany, Duży sześcian    | Sześciany to prośba użytkowniczki; Duży sześcian to propozycja z makiety; oba zostają (decyzja 2026-12-31) |
| Ustawienie          | Jedna lista „Kształt”                                             | Osobne „pole” i „obrys” dałyby dużo słabych połączeń                                                       |
| Poziomy             | Na Poziomie 1 tylko Kwadraty i Plaster miodu, reszta od Poziomu 2 | Na Poziomie 1 droga w Kole ma zwykle 8 pól, a w Sercu 11                                                   |
| Trudność            | Alejka jak na danym poziomie, krótsza droga                       | Poziom nadal mówi, czy dziecko zmieści kreskę                                                              |
| Rysunek sześcianów  | Stałe jasne cienie, w Sześcianach grubsze ściany                  | Bez cieni nie widać sześcianów, a cienkie ściany w nich giną                                               |
| Dzisiejszy labirynt | Bez zmian w kodzie i wyglądzie                                    | Najmniejsze ryzyko dla karty, której rodzice już używają                                                   |
| Kolejność           | Po scaleniu „Sklepiku”                                            | Obie zmiany dotykają tych samych plików                                                                    |

Reguła Poziomu 1 była uzgodniona dla Koła i Serca. Plan obejmuje nią też oba sześciany, bo ich droga na Poziomie 1 ma 13 i 18 pól.

## Scope

**In scope:**

- generator i kontrola pięciu nowych kształtów,
- kartka A4, pasek, profil i teksty w sześciu językach,
- wydruk, próba z dzieckiem i testy mutacyjne.

**Out of scope:**

- trójkąty, dom i kształty sezonowe,
- kolory labiryntu i gra na ekranie,
- „Labirynt liczbowy” i nowa miniatura.

## Architecture / Approach

Nowe kształty to graf: pole ma listę boków, a wspólny bok łączy sąsiadów. Jeden algorytm losuje wszystkie. Karta zapisuje tylko otwarte boki, start i metę, a geometria wynika z poziomu i kształtu. Dzisiejszy labirynt zostaje obok, w swoim kodzie.

## Phases at a Glance

| Faza                      | Co daje                                                         | Główne ryzyko                               |
| ------------------------- | --------------------------------------------------------------- | ------------------------------------------- |
| 1. Reguły i losowanie     | PRD, generator, kontrola, zapamiętany kształt; strona bez zmian | Dużo mechanicznych zmian w testach ustawień |
| 2. Kartka A4              | Rysunek każdego kształtu w marginesach                          | Postać i „Meta” przy skośnych brzegach      |
| 3. Pasek i zapamiętywanie | Rodzic wybiera kształt, 6 języków, e2e                          | Trzecia kontrolka na wąskim telefonie       |
| 4. Próby i domknięcie     | Wydruk, dziecko, testy mutacyjne, dokumenty                     | Dziecko może nie rozumieć sześcianów        |

**Prerequisites:** scalony „Sklepik”, próbny wydruk makiety.
**Estimated effort:** cztery osobne sesje, po jednej na fazę, plus wydruk i próba z dzieckiem. Fazy 1–2: Opus 5.6 (rozumowanie high, potem medium); fazy 3–4: Sonnet 5.6 (medium).

## Open Risks & Assumptions

- Czytelność cieni na drukarce czarno-białej nie jest jeszcze sprawdzona. Pierwsza próba to wydruk makiety w fazie 1.
- Nie wiadomo, czy przedszkolak rozumie, że droga przechodzi przez krawędź sześcianu. Sprawdzi to próba w fazie 4.
- Koło, Serce i oba sześciany są łatwiejsze niż Kwadraty na tym samym poziomie. To świadoma decyzja.

## Success Criteria (Summary)

- Każdy kształt drukuje się na jednej stronie A4 i ma dokładnie jedną drogę.
- Wybór kształtu wraca po odświeżeniu i po zmianie profilu.
- Dziecko bez podpowiedzi znajduje start i metę w nowych kształtach.
