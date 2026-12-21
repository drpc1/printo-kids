# Cienie — poziom rodziny z dwóch miar — Plan Brief

> Full plan: `context/changes/shadows-two-measures/plan.md`

## What & Why

Dzisiejsza miara cienia źle ocenia rodziny jednej postaci w pozach (tancerki, piłkarze, dziewczynki wychodzą „łatwe”) i rodziny o zmiennych proporcjach. Rodzina dostaje trudniejszy z dwóch poziomów: z dzisiejszej miary cienia i z iloczynu „cień v7 × kolor rysunku” (GitHub 503).

## Starting Point

Poziom rodziny to dane w kodzie, pilnowane testem względem `familyDifficulty`. Eksperyment z 2026-11-28 daje układ 20 / 25 / 7; odtworzony w tym worktree co do rodziny.

## Desired End State

Kod ma obie miary i regułę „trudniejszy z dwóch”; dane poziomów i test zgadzają się z układem z issue; PRD i glosariusz opisują regułę.

## Key Decisions Made

| Decision           | Choice                                               | Why                                                    |
| ------------------ | ---------------------------------------------------- | ------------------------------------------------------ |
| Reguła             | trudniejszy z dwóch poziomów, bez wyjątków           | decyzja autorki (issue)                                |
| Cięcia iloczynu    | 0,052 (Poziom 4), 0,25 (Poziom 3)                    | leżą w lukach zmierzonego katalogu, dają układ z issue |
| Kolor rastrów      | histogramy z PNG skryptem (sharp) zapisane jako dane | test bez sieci i bez sharp                             |
| Kolor wektorów     | liczony w teście z palety `--picture-*`              | zawsze zgodny z rysunkiem                              |
| Próg par na karcie | bez zmian (0,025 / 0,08)                             | issue                                                  |

## Scope

**In scope:** miary, skrypt i dane kolorów, reguła, układ rodzin, test, PRD, glosariusz.

**Out of scope:** generator karty, UI, progi różnicy cieni na karcie.

## Phases at a Glance

| Phase                      | What it delivers                                | Key risk                                    |
| -------------------------- | ----------------------------------------------- | ------------------------------------------- |
| 1. Miary i reguła          | `look.ts`, `kolory.data.ts`, `FAMILY_LOOK_CUTS` | czas testu v7                               |
| 2. Układ, PRD, glosariusz  | dane 20 / 25 / 7, test                          | granica piłkarze / bałwanki (0,050 / 0,055) |
| 3. Sprawdzenia, akceptacja | e2e, zrzuty Poziomów 2–4                        | —                                           |

**Prerequisites:** `npm ci` (sharp z drzewa astro).
**Estimated effort:** 1 sesja.

## Open Risks & Assumptions

- Margines przy cięciu Poziomu 4 to ~3% iloczynu; histogramy trzymane dokładnie (liczby pikseli).

## Success Criteria (Summary)

- Układ w kodzie = issue; testy i sprawdzenia przechodzą; autorka akceptuje karty.
