# Od najmniejszego na ekranie: kierunek i ✓ — Plan Brief

> Full plan: `context/changes/gh658-od-najmniejszego-kierunek-i-sprawdzenie/plan.md`
> Frame brief: `context/changes/gh658-od-najmniejszego-kierunek-i-sprawdzenie/frame.md`

## What & Why

Widok gry nie przekazuje dziecku bez tekstu, co ma zrobić i w którą stronę, a ✓ czeka na ruch w każdym rzędzie, co jest zbędne i nieczytelne dla dziecka. Plan dodaje sygnał kierunku i czynności bez tekstu oraz luzuje bramkę ✓.

## Starting Point

`SizeOrderPlay` składa planszę i ✓; polecenie istnieje tylko na papierze (postać w dymku). `canCheck` wymaga `moved.every`, choć karta nigdy nie zaczyna z rzędem ułożonym (US-37), więc bramka nic nie chroni.

## Desired End State

Przy każdym rzędzie jest znak rosnących kółek, na starcie dłoń pokazuje przeciąganie i znika po dotyku, a ✓ włącza się po ruchu w dowolnym rzędzie. Widok dalej nie ma tekstu.

## Key Decisions Made

| Decision | Choice | Why | Source |
| --- | --- | --- | --- |
| Rząd ułożony na starcie | Poza zakresem | To reguła karty i druku (US-37), osobna decyzja | Frame |
| Sygnał kierunku | Znak rosnących kółek + animowana dłoń | Uczy i czynności, i kierunku bez słów | Plan |
| Bramka ✓ | Po ruchu w dowolnym rzędzie | Nie zmusza do ruszania każdego rzędu, blokuje ✓ na nietkniętej planszy | Plan |
| Testy | Jednostkowe + e2e | Reguła i widok, wzór innych kart | Plan |

## Scope

**In scope:** reguła ✓, znak kierunku, dłoń, testy, PRD US-46 i tabela „Karty na ekranie”, słownik.

**Out of scope:** `row-already-ordered`, druk, tekst w widoku gry, klawiatura, `checkPlay`.

## Architecture / Approach

Reguła w czystym `play.ts` z testami; znak i dłoń rysowane w SVG `SizeOrderPlayBoard` (tokeny kolorów, `motion-reduce`), pas znaku zmienia `sizeOrderBoardAspect`; e2e aktualizuje istniejące specy.

## Phases at a Glance

| Phase | What it delivers | Key risk |
| --- | --- | --- |
| 1. Bramka ✓ | `moved.some`, testy, PRD | Zmiana tabeli PRD w dwóch miejscach |
| 2. Znak kierunku | Znak przy rzędach | Pola ≥ 56 px na telefonie w poziomie |
| 3. Dłoń na starcie | Animowana podpowiedź | Zasłanianie obrazków, ograniczony ruch |
| 4. e2e i dokumentacja | Testy, słownik | Aktualizacja istniejących specy |

**Prerequisites:** brak.
**Estimated effort:** ~2 sesje w 4 fazach.

## Open Risks & Assumptions

- Wygląd znaku i dłoni trzeba ocenić na ekranie dziecka; kształt może zmienić się po próbie.
- Frame ma pewność MEDIUM: sposób pokazania kierunku to wybór projektowy.

## Success Criteria (Summary)

- Dziecko bez wyjaśnień przeciąga i układa od najmniejszego.
- ✓ nie wymaga ruszenia każdego rzędu.
- `npm test`, lint, e2e karty i build przechodzą.
