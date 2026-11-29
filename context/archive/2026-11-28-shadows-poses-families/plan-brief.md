# Nowe rodziny póz Poziomu 4 karty Cienie — Plan Brief (wersja 2)

> Full plan: `context/changes/shadows-poses-families/plan.md`
> Research: `context/changes/shadows-poses-families/research.md`

## What & Why

Poziom 4 karty „Cienie” dostaje cztery nowe rodziny póz z arkuszy użytkowniczki: koty (druga rodzina obok `kot`), bałwanki, rakiety i stracharze. Obrazki zostają takie, jakie narysowała: wycięte z tła rastry, a cień to ich czarna sylwetka. Wektorowe przerysowanie (wersja 1) odpadło, bo było zbyt uproszczone.

## Starting Point

Poziom 4 ma pięć rodzin wektorowych (kot, pies, królik, ptak, miś); cień i porównanie cieni liczy się z kształtów wektorowych na siatce 64×64. Karta rastrowych obrazków używa już „Kto ma więcej” (PNG w `public/money/`).

## Desired End State

Poziom 4 losuje z dziewięciu rodzin; nowe pokazują oryginalne rysunki z czarnym cieniem tego samego kształtu, cienie w rodzinie różnią się o co najmniej 0,025, a wydruk to jedna strona A4.

## Key Decisions Made

| Decision   | Choice                                                       | Why (1 sentence)                      | Source |
| ---------- | ------------------------------------------------------------ | ------------------------------------- | ------ |
| Obrazki    | Oryginały z arkuszy jako PNG z przezroczystym tłem           | Użytkowniczka odrzuciła przerysowanie | Plan   |
| Cień       | Czarna kopia obrazka, porównanie z maski 64×64 z kanału alfa | Ten sam próg 0,025 co dla wektorów    | Plan   |
| Maski      | Liczone skryptem, zapisane jako dane w kodzie                | Karta nic nie liczy z obrazków        | Plan   |
| Koty       | Druga rodzina, 7 póz z arkusza, więcej od użytkowniczki      | Arkusz ma 7 kotów, nie rysuję nowych  | Plan   |
| Liczba póz | Rodzina 6–8 póz zamiast sztywnych 8                          | Poziom 4 bierze 6                     | Plan   |
| PR         | Jeden PR z czterema rodzinami                                | Decyzja użytkowniczki                 | Plan   |
| Kolejność  | Arkusz kontrolny do akceptacji, potem kod                    | Wycięcia trzeba obejrzeć              | Plan   |

## Scope

**In scope:** skrypt wycinania i masek, format obrazka rastrowego, rysowanie i wczytywanie obrazków, cztery rodziny, testy, PRD, wydruk i przegląd.

**Out of scope:** przerysowanie na wektory, nowe rysunki mojego autorstwa, Poziomy 1–3, pozostałe arkusze, zmiana progu i generatora.

## Architecture / Approach

`ShadowPicture` dostaje opcjonalne pole `raster` (obrazek, cień, maska). `shadowMask` dekoduje maskę, `ShadowsSheet` rysuje `<image>`, a strona wczytuje obrazki z góry jak karta „Kto ma więcej”. Pliki PNG leżą w `public/shadows/`.

## Phases at a Glance

| Phase                | What it delivers                                         | Key risk                            |
| -------------------- | -------------------------------------------------------- | ----------------------------------- |
| 1. Wycinanie i maski | Skrypt, PNG obrazków i cieni, maski, arkusz kontrolny    | Stykające się bałwanki, resztki tła |
| 2. Karta z rastrami  | Format, maska, rysowanie, preload, 4 rodziny, testy, PRD | Obrazki nie wczytane przy druku     |
| 3. Wydruk i przegląd | A4, e2e, impl-review                                     | Cienie za podobne na papierze       |

**Prerequisites:** pliki arkuszy z sesji (nie w repo), akceptacja arkusza kontrolnego przed Fazą 2.
**Estimated effort:** ~3 sesje, jeden PR.

## Open Risks & Assumptions

- Koty mają 7 póz, więc karta z kotami pokazuje zawsze 6 z tych samych 7, dopóki użytkowniczka nie doda rysunków.
- Pozy z arkuszy różnią się bardziej niż „ogon w górze / w dół”, więc Poziom 4 będzie łatwiejszy niż dziś; wydruk oceni.
- Safari może ładować obrazki późno; wczytanie z góry musi je obejmować przed drukiem.

## Success Criteria (Summary)

- Poziom 4 pokazuje obrazki z arkuszy z cieniami tego samego kształtu, test katalogu przechodzi.
- Wydruk to jedna strona A4, a cienie da się odróżnić.
