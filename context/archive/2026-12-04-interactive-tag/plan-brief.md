# Tag „Interaktywna” i chip „Interaktywne” (S-66) — Plan Brief

> Full plan: `context/changes/interactive-tag/plan.md`
> Research: `context/changes/interactive-tag/research.md`

## What & Why

Rodzic ma w katalogu zobaczyć, które karty dziecko rozwiąże na ekranie, i móc zawęzić katalog do nich (FR-059). Tag jest osobny od umiejętności.

## Starting Point

Katalog ma chipy umiejętności i tagi w rogu miniatury z `CARD_SKILLS`. Gra na ekranie jest wdrożona dla sudoku i „Kto ma więcej”; flagi na karcie jeszcze nie ma.

## Desired End State

Miniatury kart z grą mają tag „Interaktywna”, chip „Interaktywne” je filtruje, „Jak to działa” ma wiersz „Karty na ekranie”. S-62…S-65 dołączają jedną flagą.

## Key Decisions Made

| Decision             | Choice                                                 | Why                                                                                                       | Source   |
| -------------------- | ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- | -------- |
| Model                | `CardKind.onScreen`, nie wpis w `CARD_SKILLS`          | PRD: tag nie jest umiejętnością i nie liczy się do limitu 1–2                                             | Research |
| Karty startowe       | sudoku, „Kto ma więcej”, „Który nie pasuje”, Sekwencje | wszystkie z „Rozwiąż na ekranie” w `main`; „Od najmniejszego” i „Cienie” dodadzą flagę w swoich slice’ach | User     |
| Lista w pomocy       | liczona z danych                                       | kolejne slice'y nie edytują wiersza                                                                       | Plan     |
| Zapamiętywanie chipa | brak                                                   | PRD: jak chipy umiejętności                                                                               | PRD      |

## Scope

**In scope:** dane, katalog (tag, chip), wiersz pomocy, glosariusz, testy.
**Out of scope:** widoki gry S-62…S-65, Stryker S-59, zmiana `CARD_SKILLS`.

## Architecture / Approach

Flaga na karcie → atrybut `data-on-screen` na `li` → drugi warunek w `applySkill`. Wiersz pomocy czyta `cardsOnScreen()`.

## Phases at a Glance

| Phase                | What it delivers                         | Key risk                              |
| -------------------- | ---------------------------------------- | ------------------------------------- |
| 1. Cecha, tag i chip | `onScreen`, tag, chip, glosariusz, testy | aria-label linku ze znaczkiem poziomu |
| 2. Wiersz pomocy     | „Karty na ekranie” + e2e                 | test liczący 3 wiersze zasad          |

Prerequisites: PRD v8, S-56 i S-61 scalone (są). Effort: mały, dwa małe PR-y.
