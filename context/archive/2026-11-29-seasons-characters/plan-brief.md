# Pory roku — dziewięć postaci z oknami dat — Plan Brief

> Full plan: `context/changes/seasons-characters/plan.md`
> Frame brief: `context/changes/seasons-characters/frame.md`

## What & Why

Dziewięć gotowych rysunków pór roku (GitHub #512) trafia na listę postaci w oknach swoich pór, a strona „Jak to działa” opisuje pory roku i okazje. Framing był poprawny: dodać wiersze do istniejącego mechanizmu okna dat.

## Starting Point

`CHARACTER_CHOICES` ma 15 postaci, cztery z oknami (świąteczne, zimowe). Rysunki są w `public/characters/` i mają kadr jak istniejące.

## Desired End State

W oknie pory roku lista pokazuje jej postacie pod jedną kreską; zapisana postać poza oknem zostaje; wiersz „Pory roku i wydarzenia specjalne” opisuje okna.

## Key Decisions Made

| Decision                 | Choice                                                   | Why                                | Source                       |
| ------------------------ | -------------------------------------------------------- | ---------------------------------- | ---------------------------- |
| Okna                     | wiosna 1.03–31.05, lato 1.06–31.08, jesień 1.09–30.11    | razem z zimą pokrywają rok bez luk | Plan (decyzja użytkowniczki) |
| Pszczółka                | tylko okno wiosny                                        | 20 maja jest w wiośnie, prościej   | Plan (decyzja użytkowniczki) |
| Wiersz w „Jak to działa” | „Pory roku i wydarzenia specjalne”                       | wspólny z #513                     | Plan (decyzja użytkowniczki) |
| Kadr                     | bez skryptu dopasowania                                  | pomiar: y 96–415, wyśrodkowane     | Frame                        |
| Kolejność                | po czterech sezonowych: niedźwiedź, wiosna, lato, jesień | stabilne istniejące testy          | Plan                         |

## Scope

**In scope:** dziewięć wierszy, testy, wiersz strony, PRD, glosariusz, test-plan.
**Out of scope:** #513, lista okien, Dzień Pszczół, kategorie obiektów, okno świąt 1.12.

## Architecture / Approach

Nowe stałe okien w `character.ts` i wiersze z `window`; `characterPickRowsOn` bez zmian.

## Phases at a Glance

| Phase                | What it delivers                          | Key risk                           |
| -------------------- | ----------------------------------------- | ---------------------------------- |
| 1. Katalog i lista   | 9 wierszy, testy jednostkowe i e2e        | stare testy zakładają pusty marzec |
| 2. Treść i dokumenty | wiersz strony, PRD, glosariusz, test-plan | konflikty z PR 1.12 i #513         |

**Prerequisites:** brak; rebase po PR z oknem świąt i #513, jeśli wejdą wcześniej.
**Estimated effort:** ~2 sesje.

## Open Risks & Assumptions

- Konflikty plików z równoległymi PR.
- Lista do 17 wierszy na telefonie wymaga sprawdzenia przewijania.

## Success Criteria (Summary)

- Dziewięć postaci widocznych tylko w oknach, zapisana zostaje.
- `npm test`, lint, astro check, build i Playwright zielone.
