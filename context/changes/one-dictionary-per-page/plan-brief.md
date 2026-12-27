# Tylko słownik języka strony: skrót planu

> Pełny plan: `context/changes/one-dictionary-per-page/plan.md`
> Research: `context/changes/one-dictionary-per-page/research.md`

## What & Why

Każda strona pobiera dziś teksty wszystkich języków. Niemiecki i hiszpański powiększyły `/maze` razem o 5,1%, a portugalski i francuski dołożyłyby po ok. 4 KB gzip. Po zmianie strona pobiera tylko teksty swojego języka.

## Starting Point

`src/i18n/t.ts` importuje cztery słowniki naraz. Wyspy React działają tylko w przeglądarce (`client:only`), więc nie ma ryzyka różnic między serwerem a przeglądarką.

## Desired End State

Rodzic widzi te same teksty i te same wydruki, a strona ładuje mniej danych. Kolejny język nie powiększa stron pozostałych języków.

## Key Decisions Made

| Decyzja                                     | Wybór                                                   | Dlaczego                                                    | Źródło   |
| ------------------------------------------- | ------------------------------------------------------- | ----------------------------------------------------------- | -------- |
| Skąd przeglądarka bierze teksty             | Serwer wpisuje je w stronę (propozycja, czeka na zgodę) | Bez dodatkowego żądania i czekania; prototyp działa         | Research |
| Rozdzielenie serwera i przeglądarki         | Alias `#dictionaries` w `package.json`                  | `t()` zostaje synchroniczne wszędzie                        | Research |
| Prośba o tekst innego języka w przeglądarce | Błąd z nazwą języka                                     | Testy to wykryją, a rodzic nie zobaczy tekstu w złym języku | Plan     |
| Liczba faz                                  | Jedna                                                   | Części nie działają osobno                                  | Plan     |

## Scope

**In scope:** źródło słowników, `Layout.astro`, domyślny tekst okna dialogowego, reguła depcruise, testy, dokumentacja, pomiar.

**Out of scope:** tłumaczenia, rejestr języków, słowniki stron, dzielenie słownika między strony, naprawa czerwonego `main`.

## Architecture / Approach

Worker wybiera słownik z adresu → wpisuje go w `<head>` → `t()` w przeglądarce czyta go synchronicznie. Node i skrypty nadal używają wszystkich słowników.

## Phases at a Glance

| Faza                       | Co daje                          | Główne ryzyko                                                               |
| -------------------------- | -------------------------------- | --------------------------------------------------------------------------- |
| 1. Jeden słownik na stronę | Cała zmiana z ochroną i pomiarem | Miejsce, które prosi o tekst innego języka; znane jest jedno (`dialog.tsx`) |

**Prerequisites:** zielony `main`; żadna sesja nie prowadzi równolegle fazy 3 portugalskiego ani francuskiego.
**Estimated effort:** jedna sesja.

## Open Risks & Assumptions

- Teksty (ok. 5,6 KB gzip) idą z każdą odsłoną. Od czwartej z rzędu suma jest większa niż dziś przy czterech językach. Osobny plik tego unika kosztem endpointu i jednego żądania.
- Safari na iPhonie wymaga ręcznego sprawdzenia.

## Success Criteria (Summary)

- `/maze` ok. 7% mniejsza, `/how-it-works` ok. 10% mniejsza (gzip, HTML i JS).
- Próbny piąty język nie zmienia rozmiaru pozostałych stron (poniżej 200 B).
- Teksty, wydruk i miniatury bez zmian.
