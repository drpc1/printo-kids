# Który nie pasuje: kolorowe ikony kategorii — Plan Brief

> Full plan: `context/changes/odd-one-out-kolorowe-ikony/plan.md`
> Frame brief: `context/changes/odd-one-out-kolorowe-ikony/frame.md`

## What & Why

Na karcie „Który nie pasuje” z włączonymi kolorami wiersz kategorii złożony z ikon jest czarno-biały (GitHub 557). Prawdziwy problem: ikony nie mają danych o kolorze, więc sam przełącznik w rendererze ich nie naprawi.

## Starting Point

Wiersz kategorii losuje ikony albo rysunki „Cieni”. Rysunki są kolorowe, ikony mają tylko tony `ink` i `paper`.

## Desired End State

Z kolorami ikony są w naturalnych barwach (białe detale zostają), bez kolorów czarne jak dziś. „Od najmniejszego” i miniatury bez zmian.

## Key Decisions Made

| Decision | Choice | Why | Source |
| --- | --- | --- | --- |
| Wygląd | Ikony w kolorze jak „Cienie” | Wybór użytkowniczki | Frame |
| Zakres | Tylko wiersz z ikonami | Reszta karty jest poprawna | Frame |
| Kolor w regułach | Bez sprawdzania | Kolory stałe jak w „Cieniach”, odpowiedź wyznacza kategoria | Plan |
| Mechanizm | Osobne pole kredki na figurze, `IconTone` bez zmian | „Od najmniejszego” i miniatury czytają `tone` | Plan |
| Akceptacja | Barwy na prawdziwej karcie w fazie 2 | Barwy to decyzja wizualna | Plan |

## Scope

**In scope:** barwy 25 ikon, renderer, test danych, e2e, PRD i komentarze.

**Out of scope:** reguły rzędu, generator, „Od najmniejszego”, miniatury.

## Architecture / Approach

Opcjonalna kredka na figurze ikony; `OddOneOutPicture` rysuje ją tylko przy `colors`, `paper` zostaje białe. Reguły nie zmieniają się, bo `OddItem.crayon` dla ikony zostaje `null`.

## Phases at a Glance

| Phase | What it delivers | Key risk |
| --- | --- | --- |
| 1. Dane i renderer | Kolory 25 ikon, render przy `colors` | Zepsucie „Od najmniejszego” |
| 2. Akceptacja barw | Zatwierdzone barwy | Kolejna runda poprawek |
| 3. Testy i PRD | e2e, zmiana PRD | e2e musi trafić na wiersz z ikon |

**Prerequisites:** brak. **Estimated effort:** mały, głównie praca nad barwami.
