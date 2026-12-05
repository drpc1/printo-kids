# Frame Brief: Który nie pasuje, ikony kategorii bez koloru

> Framing przed /10x-plan (GitHub 557).

## Reported Observation

Na karcie „Który nie pasuje” z włączonymi kolorami (poziom trudny) pięć rzędów jest kolorowych, a rząd kategorii Przyroda (liść, grzyb, choinka, kwiatek, drzewo, jabłko) to czarne sylwetki. Postać przy poleceniu jest kolorowa.

## Initial Framing (preserved)

- **Stated cause**: wiersz kategorii jest albo z ikon, albo z rysunków „Cieni”; rysunki są kolorowe (`shadow={!colors}`), ikony zawsze `ink` / `paper` i generator ich nie koloruje („Icons stay black”).
- **Proposed direction**: przy kolorach karta nie ma czarno-białych obiektów; bez kolorów druk zostaje czarny.
- **Pre-dispatch narrowing**: problem dotyczy tylko wiersza z ikonami; oczekiwany wygląd: ikony w kolorze, jak rysunki z „Cieni”.

## Dimension Map

1. **Generator** (`generate.ts:93-111`) — `categoryRow` losuje 50/50 ikony albo rysunki, niezależnie od `colors`. ← stated cause
2. **Renderer** (`OddOneOutPicture.tsx:46-47,78-154`) — `IconPicture` nie dostaje `colors`; kolor figury to tylko `TONE` (`ink`/`paper`).
3. **Reguły wiersza** (`rules.ts:165-166`) — ikona z `crayon` to `item-kind`; kolor ikony nie ma miejsca w modelu `OddItem`.
4. **Dane ikon** (`icons.ts:19,26-33`) — `IconTone = "ink" | "paper"`; 25 ikon nie ma żadnej informacji o kolorze.

## Hypothesis Investigation

| Hypothesis | Evidence | Verdict |
| --- | --- | --- |
| Generator wybiera ikony mimo kolorów | `generate.ts:95` losuje źródło bez `colors`; komentarz l.102 | STRONG (przyczyna widoczności) |
| Renderer nie umie koloru ikony | `OddOneOutPicture.tsx:9,46` brak `colors` w `IconPicture` | STRONG |
| Model reguł blokuje kolor ikony | `rules.ts:165` `item-kind` dla ikony z `crayon`; l.30 „always null for an icon” | STRONG (trzeba zmienić, jeśli ikony mają dostać kolor) |
| Dane ikon nie mają kolorów | `icons.ts:19` tylko `ink`/`paper`, 0 figur z innym tonem | STRONG (główny koszt) |

## Narrowing Signals

- Zakres: tylko wiersz z ikonami (wiersze kształtów i rysunków są poprawne).
- Oczekiwany wygląd: ikony w kolorze jak rysunki z „Cieni”, czyli każda rzecz we własnych barwach, a nie jedna kredka na rząd.

## Cross-System Convention

„Od najmniejszego” koloruje ikony jedną kredką rzędu (`SizeOrderRowPicture.tsx:75-103`, `ink`), a rysunki „Cieni” zostawia w ich barwach. Tu użytkowniczka wybrała wygląd jak rysunki „Cieni”, więc ten wzór nie wystarcza. PRD (Business Logic „Który nie pasuje” i FR-036) mówi wprost, że ikony zostają czarne także z kolorami; decyzja z 2026-11-08 (GitHub 265) wynikała z kolorów jako reguły i rozpraszacza, a nie z braku danych.

## Reframed Problem Statement

> **Prawdziwy problem**: ikony kategorii nie mają danych o kolorze, więc przy włączonych kolorach nie da się ich narysować „w kolorze jak Cienie” bez rozszerzenia modelu ikon; sam przełącznik w rendererze lub generatorze go nie naprawi.

Zgłoszona przyczyna jest trafna, ale wskazuje na objaw (generator i renderer). Żeby spełnić oczekiwanie, trzeba dać 25 ikonom kolory (paleta tonów w `IconTone` lub kolor na figurę), pokazywać je tylko z kolorami, a regułę z PRD „ikony zostają czarne” zmienić. Kolor ikony musi pozostać cechą wspólną rzędu albo stałą ikony, tak by nie zrobić z niej drugiej odpowiedzi (kolorowe ikony w jednym rzędzie różnią się wyglądem; generator ma dziś zasadę „nigdy nie mieszać ikon i rysunków”, a po zmianie kolor ikony sam może wskazywać odstającą).

## Confidence

**MEDIUM-HIGH.** Przyczyna objawu jest pewna (kod). Otwarte do planu: czy kolor to stała barwa ikony (np. liść zielony, jabłko czerwone), co wymaga arkusza kolorów do akceptacji przez użytkowniczkę, i czy czarne ikony zostają bez kolorów.

## What Changes for /10x-plan

Plan to nie „przełącz renderer”, lecz: model koloru ikon (dane 25 ikon), render przy `colors`, zmiana reguły `item-kind` i PRD, test „z kolorami karta nie ma czarno-białych obiektów” oraz makieta kolorów ikon do akceptacji. Alternatywa do rozważenia w planie jako tańsza: przy kolorach wiersz kategorii bierze tylko rysunki z „Cieni” (użytkowniczka jej nie wybrała).

## References

- `src/lib/odd-one-out/generate.ts:93-111`
- `src/components/OddOneOutPicture.tsx:9,46-47,78-154`
- `src/lib/odd-one-out/rules.ts:30,165-166`
- `src/lib/odd-one-out/icons.ts:19-33`
- `src/components/SizeOrderRowPicture.tsx:75-103`
- PRD: Business Logic „Karta „Który nie pasuje””, FR-036
