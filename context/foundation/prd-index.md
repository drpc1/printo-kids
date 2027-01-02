# Indeks PRD

Skrót `context/foundation/prd.md` (ok. 285 KB). PRD nie jest ładowany automatycznie. Ten indeks wystarczy do orientacji. Do szczegółów otwórz tylko potrzebną sekcję: `grep -n "^### US-23\|^### Karta „Kto ma więcej”" context/foundation/prd.md`, potem `Read` z `offset` i `limit`. Numery linii się starzeją, więc szukaj po nagłówku.

## Produkt w skrócie

PrintoKids generuje dla rodzica przedszkolaka nową, rozwiązywalną kartę na właściwym poziomie, pokazuje podgląd i drukuje ją jako jedną stronę A4. Od M-8 rodzic może też dać dziecku wybrane karty do rozwiązania na ekranie. Persona to rodzic dziecka w wieku przedszkolnym, a przy ekranie także samo dziecko na urządzeniu rodzica. Nie ma kont, płatności, AI ani backendu. Profile dzieci i ustawienia zostają na urządzeniu.

## Zasady, które obowiązują zawsze

- Każda karta ma dokładnie jedną sprawdzalną odpowiedź, wynikającą z jawnych reguł algorytmicznych, bez LLM. Karta, która łamie reguły, nie jest pokazana.
- Jedna strona A4, margines co najmniej 10 mm, generowanie do 5 s.
- Druk domyślnie czarny i bez odpowiedzi. Kolory to osobny przełącznik rodzica. Bez kolorów rysunki kart „Policz”, „Który nie pasuje”, „Od najmniejszego” i „Sklepik” są w jasnych odcieniach szarości; czarny cień jest tylko w „Cieniach”. Wyjątki drukowane zawsze w kolorze: postać przy poleceniu oraz obrazki kart „Cienie” i „Brakujący element”.
- Druk i generowanie nie wymagają profilu. Dane profili i ostatnie parametry nie opuszczają urządzenia.
- Poziomy nie mają nazw wieku: łatwy / średni / trudny albo Poziom 1…N. Wiek pod opisem poziomu mają tylko labirynt, symetria, sekwencje i dyktando.
- Przeglądarki: Chrome, Edge, Brave, Firefox, Safari, także na telefonie. Generuj i Drukuj się nie zasłaniają.
- Na każdej karcie poza labiryntem postać stoi przy poleceniu i „mówi” je w dymku (US-21).
- Ustawienia karty zapisują się w profilu same, tylko z paska tej karty. Ulubioną postać zmienia się tylko jawnie (US-08).
- Gra na ekranie niczego nie zapisuje i nie ma tekstu do czytania (US-43, „Karty na ekranie”).
- Polecenie gry na ekranie czyta głośnik obok strzałki wyjścia, tylko po stuknięciu i głosem przeglądarki w języku polecenia, czyli języku strony; bez głosu tego języka przycisku nie ma; przy głosie sieciowym przeglądarka wysyła swojej usłudze głosu samo zdanie polecenia (US-43, „Karty na ekranie”, NFR). „Zegar” (Odczytaj, „24 h”) ma drugi głośnik, który tak samo czyta słowo pory dnia (US-53).
- Język strony wynika z adresu (`/pl/…`, `/en/…`); adres bez prefiksu to polski alias. Wybór języka zapisuje tylko przełącznik i zostaje na urządzeniu. Polski i angielski są na produkcji; język w przygotowaniu działa lokalnie i na stagingu, a na produkcji go nie ma (FR-065, BL „Wersje językowe”).

## Mapa: karta → gdzie szukać

Nagłówki w `prd.md`. „BL” oznacza sekcję w `## Business Logic`, „FR” sekcję w `## Functional Requirements`.

| Karta                                                                                                                                                                                           | US               | FR (sekcja)                      | BL                                              |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- | -------------------------------- | ----------------------------------------------- |
| Labirynt                                                                                                                                                                                        | US-01–04, 59     | Generator i druk                 | początek „Business Logic”; „Kształty labiryntu” |
| Symetria                                                                                                                                                                                        | US-06, 07, 09    | Rodzaje kart i symetria          | Karta symetrii                                  |
| Sekwencje                                                                                                                                                                                       | US-10, 11        | Sekwencje i sudoku               | Karta sekwencji                                 |
| Sudoku                                                                                                                                                                                          | US-12–14         | Sekwencje i sudoku               | Karta sudoku                                    |
| Nonogram                                                                                                                                                                                        | US-15, 16        | Nonogram, dyktando…              | Karta nonogramu                                 |
| Dyktando graficzne                                                                                                                                                                              | US-17, 18        | Nonogram, dyktando…              | Karta dyktanda graficznego                      |
| Katalog obiektów i kategorie                                                                                                                                                                    | US-19, 20        | Nonogram, dyktando…              | Katalog szablonów obiektów                      |
| Kto ma więcej                                                                                                                                                                                   | US-23, 24        | Kto ma więcej, Który nie pasuje… | Karta „Kto ma więcej”                           |
| Który nie pasuje                                                                                                                                                                                | US-25, 26        | j.w.                             | Karta „Który nie pasuje”                        |
| Skopiuj obrazek                                                                                                                                                                                 | US-27, 28        | j.w.                             | Karta „Skopiuj obrazek”                         |
| Szlaczki                                                                                                                                                                                        | US-29, 30        | j.w.                             | Karta szlaczków                                 |
| Krzyżówka matematyczna                                                                                                                                                                          | US-31, 32        | Krzyżówka matematyczna           | Karta krzyżówki matematycznej                   |
| Zegar                                                                                                                                                                                           | US-33, 34        | Zegar                            | Karta „Zegar”                                   |
| Kodowanie                                                                                                                                                                                       | US-35, 36        | Kodowanie                        | Karta kodowania                                 |
| Od najmniejszego                                                                                                                                                                                | US-37, 38        | Od najmniejszego                 | Karta „Od najmniejszego”                        |
| Labirynt liczbowy                                                                                                                                                                               | US-39, 40        | Labirynt liczbowy                | Karta „Labirynt liczbowy”                       |
| Cienie                                                                                                                                                                                          | US-41, 42        | Cienie                           | Karta „Cienie”                                  |
| Policz                                                                                                                                                                                          | US-54, 55        | Policz                           | Karta „Policz”                                  |
| Sklepik                                                                                                                                                                                         | US-57, 58        | Sklepik                          | Karta „Sklepik”                                 |
| Brakujący element                                                                                                                                                                               | US-60, 61        | Brakujący element                | Karta „Brakujący element”                       |
| Karty na ekranie (sudoku, Kto ma więcej, Który nie pasuje, Od najmniejszego, Sekwencje, Cienie, Zegar Połącz i Odczytaj, Krzyżówka matematyczna, Kodowanie, Labirynt liczbowy, Policz, Sklepik) | US-43–53, 56, 62 | Karty na ekranie                 | Karty na ekranie                                |

## Tematy przekrojowe

| Temat                                                                        | Gdzie                                       |
| ---------------------------------------------------------------------------- | ------------------------------------------- |
| Katalog postaci, okna sezonowe i wydarzeń                                    | US-03, FR-012, początek „Business Logic”    |
| Własny obrazek rodzica                                                       | US-02                                       |
| Telefon i druk                                                               | US-04, `## Non-Functional Requirements`     |
| Katalog kart, chipy umiejętności, tag „Interaktywna”, strona „Jak to działa” | US-05, BL „Umiejętności kart”               |
| Profil i zapamiętane ustawienia (tabela ustawień każdej karty)               | US-08, BL „Profil i zapamiętane ustawienia” |
| Podpowiedzi w miejscu wyboru, stopka, ponowny druk                           | US-22                                       |
| Postać na kartach                                                            | US-21, BL „Postać na kartach”               |
| Poziomy (numeracja, nazwy)                                                   | BL „Poziomy”                                |
| Wersje językowe (adresy, przełącznik, język polecenia)                       | FR-065, BL „Wersje językowe”                |

## Pozostałe sekcje

- `## Vision & Problem Statement`, `## User & Persona`, `## Success Criteria` (Primary, Secondary, Guardrails): wizja i kryteria sukcesu.
- `## Access Control`: jeden lokalny rodzic, bez kont.
- `## Non-Goals`: zakres wykluczony po kamieniach M-5…M-8.
- `## Po MVP`: odłożone pomysły (obrysy postaci, „Połącz kropki”, „Znajdź różnice”, kolejne karty na ekranie).
- `## Open Questions`: otwarte pytania. Zamknięte są przekreślone (`~~`). Otwarte to m.in. 1, 5, 6, 7, 9, 11, 14, 16, 24, 25, 33, 34, 35, 36.

## Jak utrzymywać indeks

Nowa karta lub US: dopisz wiersz w tabeli „Mapa” i, jeśli to nowa twarda zasada, jedną linię w „Zasady”. Indeks nie powtarza reguł kart, tylko wskazuje, gdzie są.
