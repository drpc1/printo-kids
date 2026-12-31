# Karta „Sklepik” (S-82) — skrót planu

> Pełny plan: `context/changes/shop-card/plan.md`
> Framing: `context/changes/shop-card/frame.md`

## What & Why

Dziecko, które zna cyfry, ale jeszcze nie dodaje, nie ma karty o pieniądzach; „Sklepik” ma zacząć od niego i dojść do odliczania dokładnej kwoty przy cenach, które z poziomem stają się coraz bardziej prawdziwe. Umiejętność „Czas i pieniądze” ma dziś tylko dwie karty.

## Starting Point

„Kto ma więcej” ma waluty i rysunek kupki, ale wymaga dodawania na każdym poziomie. „Cienie” mają łączenie w pary. Katalog ma rysunki rzeczy, bez cen i zwykle bez nazw.

## Desired End State

Rodzic otwiera „Sklepik”, wybiera poziom i walutę, ewentualnie kolory, i drukuje jedną stronę A4. Dziecko łączy metkę z kupką, która jest dokładnie tyle warta. Profil pamięta ustawienia, a karta działa w sześciu językach.

## Key Decisions Made

| Decyzja          | Wybór                                                  | Dlaczego                                            | Źródło |
| ---------------- | ------------------------------------------------------ | --------------------------------------------------- | ------ |
| Najłatwiejsze    | Dziecko zna cyfry, nie dodaje                          | Dla niego nie ma dziś karty o pieniądzach           | Frame  |
| Zgadywanie       | Nie przeszkadza                                        | Liczy się samo łączenie, jak w „Cieniach”           | Frame  |
| Poziomy          | 4: ceny do 5, 10, 20 i 50                              | Łagodne przejście od liczenia złotówek do banknotów | Plan   |
| Poziom 1         | Kupki z jedynek i pojedyncze sztuki 2 lub 5            | Dziecko widzi, że jedna moneta może być warta 5     | Plan   |
| Towary Poziomu 1 | Drobiazgi: jedzenie, przybory szkolne, małe zabawki    | Cena do 5 pasuje do nich od razu                    | Plan   |
| Ceny             | Przedział dla każdego towaru, osobno w 4 walutach      | 20 zł to nie to samo co 20 €                        | Plan   |
| Towary na kartce | Wymieszane, najwyżej jeden z rodziny rysunków          | Cienie wyraźnie się różnią                          | Plan   |
| Liczba par       | 4, 4, 5, 5                                             | Większe monety i obrazki dla młodszych              | Plan   |
| Kupka bez pary   | Nie ma                                                 | Tak samo jak w „Cieniach” i „Zegarze”               | Plan   |
| Kolory wyłączone | Towary to czarne cienie, pieniądze czarnym konturem    | Zgodne z zasadą czarnego druku i z „Policz”         | Plan   |
| Polecenie        | „Ile zapłacisz? Połącz cenę z potrzebnymi pieniędzmi.” | Zdanie użytkowniczki                                | Plan   |

## Scope

**In scope:** karta do druku, cztery poziomy, cztery waluty, kolory, profil, miniatury, opis w „Jak to działa”, sześć języków, wpisy w PRD i glosariuszu.

**Out of scope:** grosze i reszta, „Ułóż dokładnie tę kwotę”, wersja na ekranie, „Pokaż rozwiązanie”, nazwy towarów, nowe rysunki, zmiany w „Kto ma więcej”.

## Architecture / Approach

Nowy moduł `src/lib/shop/` (towary, poziomy, reguły, generator, układ) i strona `/shop`. Pary i kolejność według „Cieni”, waluty i rysunek kupki z „Kto ma więcej”, tylko powiększone, cienie towarów według „Policz”.

## Phases at a Glance

| Faza                                | Co daje                                             | Główne ryzyko                                |
| ----------------------------------- | --------------------------------------------------- | -------------------------------------------- |
| 1. Makieta i zasady                 | Wydruk 4 poziomów, cennik do przejrzenia, potem PRD | Część towarów może być nieczytelna jako cień |
| 2. Logika karty                     | Generator, reguły i układ A4 z testami              | Mały wybór towarów na Poziomie 1             |
| 3. Strona, katalog, profil i języki | Karta dostępna w aplikacji na stagingu              | Długie polecenie w dymku w sześciu językach  |
| 4. Wydruk próbny                    | Próba z dzieckiem i poprawki wartości               | Poziom 1 może wymagać zmiany                 |

**Prerequisites:** akceptacja makiety i cennika przed fazą 2.
**Estimated effort:** 4 fazy, każda z osobnym PR; fazy 1 i 4 czekają na wydruk i ocenę użytkowniczki.

## Open Risks & Assumptions

- O umiejętnościach dziecka wiemy z relacji, nie z próby. Na Poziomie 1 dziecko może policzyć monetę 5 zł jako jedną sztukę.
- Ceny w `towary.mts` to moje szacunki, nie dane ze sklepów.
- W dolarach nie będzie cen 39 i 49, bo wymagałyby ponad sześciu banknotów.
- Teksty w pięciu językach poza polskim są startowe.

## Success Criteria (Summary)

- Dziecko, które nie dodaje, samo rozwiązuje Poziom 1.
- Każda cena ma na kartce dokładnie jedną kupkę, a od Poziomu 2 żadna cena nie dziwi rodzica.
- Karta drukuje się na jednej stronie A4 w każdej walucie, w czerni i w kolorze.
