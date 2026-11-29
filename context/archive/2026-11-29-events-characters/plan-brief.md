# Wydarzenia specjalne — plan brief

> Full plan: `context/changes/events-characters/plan.md`
> Frame brief: `context/changes/events-characters/frame.md`

## What & Why

Piętnaście postaci wydarzeń (GitHub #513) wchodzi do katalogu z oknami dat. Rodzic widzi je na liście tylko wokół okazji, a zapisana ulubiona zostaje poza oknem. Frame: ten sam mechanizm okien, `window` jako lista okien (miś).

## Starting Point

Katalog ma 24 postacie; wiersz ma jedno `window`, lista filtruje po dacie urządzenia. Zajączek i kurczaczek mają webp, reszta tylko PNG.

## Desired End State

Lista w oknie wydarzenia ma jego postacie pod jedną kreską, „Jak to działa” opisuje okna w wierszu „Pory roku i wydarzenia specjalne”, PRD i testy się zgadzają.

## Key Decisions Made

| Decision                    | Choice                       | Why                                 | Source |
| --------------------------- | ---------------------------- | ----------------------------------- | ------ |
| Okna wydarzeń               | 14 dni przed, 1 dzień po     | rodzic zdąży wydrukować             | Frame  |
| Pierwszy dzwonek, Dynioween | 15.08–7.09, 17.10–1.11       | decyzja użytkowniczki               | Frame  |
| Wielkanoc                   | stałe 8.03–30.04             | bez algorytmu, obejmuje 22.03–25.04 | Frame  |
| Miś                         | lista okien w `window`       | jeden rysunek, dwa okna             | Frame  |
| Kolejność                   | po porach roku, kalendarzowo | spójna kreska                       | Plan   |
| Fazy                        | dwie, według kalendarza      | najbliższe wydarzenia pierwsze      | Frame  |

## Scope

**In scope:** 15 postaci, lista okien, „Jak to działa”, PRD, glosariusz, distillation, test-plan, testy.

**Out of scope:** Karnawał (arlekin), dynia, algorytm Wielkanocy, wiersz na postać.

## Architecture / Approach

Dane w `CHARACTER_CHOICES`, pomocnik `inAnyWindow` nad `inWindow`; webp ze skryptu po sprawdzeniu kadru; pomiar `contentLeft/Right`.

## Phases at a Glance

| Phase                             | What it delivers                                                                | Key risk                         |
| --------------------------------- | ------------------------------------------------------------------------------- | -------------------------------- |
| 1. Lista okien + 6 postaci        | miś, babcia, dziadek, amorek, zajączek, kurczaczek                              | przeliczenie istniejących testów |
| 2. 9 postaci + strona + dokumenty | mama, miś z balonem, tata, sowa, dziecko, dziewczynka, duszek, nietoperz, pająk | podobne sylwetki w 40 px         |

**Prerequisites & estimated effort:** #512, #517, #519 scalone; dwa PR-y.

## References

- `context/changes/events-characters/plan.md`
