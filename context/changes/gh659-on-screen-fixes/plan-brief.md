# Cienie: gumka; Kodowanie (Zapisz): błędne pola — Plan Brief

> Full plan: `context/changes/gh659-on-screen-fixes/plan.md`

## What & Why

Uwagi z testów rodzica (GitHub 659): w „Cieniach” gumka działa bez linii, a w „Kodowaniu” (Zapisz) sprawdzenie pokazuje tylko jedno pole, w dodatku nie to pierwsze błędne, i porusza postacią.

## Starting Point

Gumka jest wspólna dla „Cieni” i „Zegara” (`connect-play`). Sprawdzenie Kodowania prowadziło postać po polach i ramką oznaczało pole, w którym uderzyła w przeszkodę.

## Desired End State

Gumka jest nieaktywna bez linii i odkłada się po ostatniej. Po złym ✓ w Kodowaniu postać stoi, każde błędne pole ma ramkę, pierwsze jest zaznaczone, a strzałki przechodzą po błędnych polach.

## Key Decisions Made

| Decision | Choice | Why | Source |
| --- | --- | --- | --- |
| „Start się nie rusza” | Zapisz bez przejścia postaci | Rodzic nie chce ruchu postaci przy sprawdzeniu | Plan |
| Błędne pole | każde różne od polecenia karty | Pierwsze błędne, nie pierwsze przy ścianie | Plan |
| Poprawianie | strzałka przechodzi do następnego błędnego | Bez klikania każdego pola | Plan |
| Gumka bez linii | wyłączona; odkładana po ostatniej linii | Zgodnie ze zgłoszeniem | Plan |

## Scope

**In scope:** reguły, widoki, testy jednostkowe i e2e, PRD, glosariusz.

**Out of scope:** Wykonaj, druk, generatory.

## Architecture / Approach

`wrong` w stanie gry zastępuje pole kroku z `check`; gumka dostaje `canErase` we wspólnych regułach.

## Phases at a Glance

| Phase | What it delivers | Key risk |
| --- | --- | --- |
| 1. Reguły i widoki | gotowe w drzewie roboczym | brak |
| 2. e2e | testy zgodne z nowymi zasadami | stare asercje drogi postaci |
| 3. PRD i glosariusz | reguła w dokumentach | rozjazd z kodem |

**Prerequisites:** brak.
**Estimated effort:** ~1 sesja.

## Open Risks & Assumptions

- „Start nie może się ruszać” rozumiane jako brak drogi postaci w Zapisz.

## Success Criteria (Summary)

- Gumka zachowuje się zgodnie ze zgłoszeniem.
- Po złym sprawdzeniu widać wszystkie błędne pola i da się je poprawić po kolei.
