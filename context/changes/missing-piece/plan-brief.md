# „Brakujący element” (S-81) — skrót planu

> Skrót sprzed makiety. Po fazie 1 odpadły kawałki z rodziny, a „Sklepik” jest już w `main`; obowiązują „Ustalenia z fazy 1” w `plan.md`.

> Pełny plan: `context/changes/missing-piece/plan.md`
> Framing: `context/changes/missing-piece/frame.md`

## What & Why

Karta do druku: w obrazku brakuje kawałka, a dziecko zakreśla pasujący spośród czterech. Dziecko widzi dziurę, a nie dobry kawałek, więc jedna odpowiedź znaczy, że żaden z trzech błędnych kawałków nie pasuje do obrazka wokół dziury, ani w kolorze, ani w szarości; samo porównanie kawałków ze sobą tego nie zapewnia.

## Starting Point

Kodu i zasad w PRD nie ma. Jest katalog 617 rysunków PNG, z których kod zna tylko czarną maskę i histogram kolorów, oraz pomiar kawałków z framingu. Najbliższym wzorem są „Cienie”: zawsze kolor, a na pasku tylko postać i poziom.

## Desired End State

Rodzic otwiera „Brakujący element”, wybiera poziom i drukuje jedną stronę A4 w kolorze. W każdej zagadce pasuje jeden kawałek, także na drukarce czarno-białej. Na najłatwiejszym poziomie brakuje części, którą dziecko umie nazwać: głowy, koła, ucha kubka.

## Key Decisions Made

| Decyzja             | Wybór                                                                     | Dlaczego                                                              | Skąd                |
| ------------------- | ------------------------------------------------------------------------- | --------------------------------------------------------------------- | ------------------- |
| Kolor               | zawsze, bez przełącznika; reguły także w szarości                         | bez koloru kawałki są za podobne, a część rodziców drukuje w szarości | Frame               |
| Dane o kawałkach    | tabela dozwolonych par, liczona skryptem z PNG                            | kilkadziesiąt KB zamiast kolorów w kodzie; test liczy ją od nowa      | Plan (pomiar)       |
| Siatka łatwa        | 3×3, bez 2×2                                                              | przy 2×2 połówki są lustrzane: zostaje 81 rysunków zamiast 334        | Plan (pomiar)       |
| Łatwa dziura        | tylko z zatwierdzonej listy części                                        | losowa często trafia w miejsce bez nazwy                              | Użytkowniczka, plan |
| Rysunki             | 472 z 617, bez kreskówkowych buzek i póz                                  | styl Montessori; cienkie postacie rzadko dają dobrą dziurę            | Użytkowniczka, plan |
| Kawałki „z rodziny” | tylko z rodzin „jedna rzecz w wersjach”                                   | w rodzinie „plaża” inny kawałek widać od razu                         | Plan                |
| Brzeg błędnego      | wyraźnie gorszy niż dobrego, tolerancja 3% boku; dla rodziny wyższe progi | pierwotna reguła przepuszczała ogon innego lisa i inną gałkę lodów    | Recenzja planu      |
| Tabela a komputer   | `sharp` tylko dekoduje PNG, skalowanie własne                             | ten sam wynik na Windows i na Linuksie, test bez tolerancji           | Recenzja planu      |
| Jakość wycięć       | sesja ogląda rysunki, których karta użyje, użytkowniczka tylko podejrzane | automat nie wykrył smug klucza                                        | Plan, recenzja      |
| Fazy                | makieta i zasady, logika, strona i języki, wydruk                         | wygląd i lista części są zatwierdzone przed kodem                     | Użytkowniczka, plan |

## Scope

**In:** karta do druku, profil i ostatnie parametry, katalog, miniatura, umiejętność „Spostrzegawczość”, „Jak to działa”, sześć języków.

**Out:** gra na ekranie, przełącznik „Kolory”, kategorie, siatka 2×2, kawałki obrócone albo odbite, inny kształt niż kwadrat, zmiany rysunków na innych kartach.

## Architecture / Approach

`scripts/missing-piece-table.mjs` porównuje kawałki w plikach PNG i zapisuje tabelę w `src/lib/missing-piece/`. Generator losuje rysunek, dziurę i trzy błędne kawałki z tabeli, a dziewięć reguł sprawdza kartę niezależnie od niego. Strona to wyspa React na `CardPage`, jak „Cienie”.

## Phases at a Glance

| Faza                       | Co dostarcza                                                   | Główne ryzyko                                   |
| -------------------------- | -------------------------------------------------------------- | ----------------------------------------------- |
| 1. Makieta i zasady        | 1a: kartki 1:1 i lista ok. 100 dziur; 1b: progi i zasady w PRD | obrazek nieostry w dużej wielkości              |
| 2. Logika karty            | reguły, tabela, generator, układ A4 z testami                  | próg przepuszcza zagadkę z dwiema odpowiedziami |
| 3. Strona, katalog, języki | działająca karta w aplikacji                                   | wspólne pliki ze „Sklepikiem”                   |
| 4. Wydruk próbny           | potwierdzone wartości                                          | dziecko nie rozumie, że szuka brakującej części |

**Prerequisites:** faza 3 czeka na scalenie fazy 3 „Sklepika”. **Effort:** pięć sesji faz (faza 1 ma dwie: 1a i 1b) i dwie recenzje, dwa PR-y z kodem.

## Open Risks & Assumptions

- Liczba zagadek, wielkość obrazka, progi, oś trudności i liczba poziomów są otwarte celowo: rozstrzyga je faza 1.
- Jeśli użytkowniczka wybierze wycinanie rysunków od nowa, plan trzeba zmienić przed fazą 2.
- Zmiana pliku PNG albo progu wymaga nowej tabeli; pilnuje tego test.

## Success Criteria (Summary)

- Każdy poziom drukuje się jako jedna strona A4, a w każdej zagadce pasuje dokładnie jeden kawałek, w kolorze i w szarości.
- Użytkowniczka nie znajduje na próbnych kartach zagadki z dwiema rozsądnymi odpowiedziami.
- Dziecko z najłatwiejszego poziomu szuka brakującej części i ją znajduje.
