# Frame Brief: Od najmniejszego na ekranie — kierunek i ✓

> Framing step before /10x-plan. Oddziela to, co jest faktem, od tego, co założono na początku.

## Reported Observation

W grze „Od najmniejszego” na ekranie (US-46) dziecko nie wie, co ma robić: ani że ma coś przeciągać, ani że układa od najmniejszego, a nie od największego. ✓ jest szary, dopóki w każdym rzędzie nie przesunie się co najmniej jednego obrazka.

## Initial Framing (preserved)

- **User's stated cause or approach**: Skoro ✓ czeka na ruch w każdym rzędzie, a rząd nigdy nie zaczyna ułożony, to ✓ zdradza, że żaden rząd nie jest dobry. Widok gry nie ma tekstu, więc nic nie mówi o kierunku.
- **User's proposed direction**: Pokazać kierunek bez tekstu; rozważyć, czy rząd może zaczynać dobrze ułożony i czy ✓ musi czekać na ruch każdego rzędu (zgłoszenie 658).
- **Pre-dispatch narrowing**: Dziecko nie wiedziało, że ma coś przeciągać (problem szerszy niż sam kierunek). W ✓ najbardziej przeszkadza, że jest szary, dopóki nie ruszy się każdego rzędu. Obie uwagi w jednej zmianie.

## Dimension Map

1. **Sygnał „co robić” w widoku gry** — na papierze polecenie mówi postać w dymku (`SizeOrderSheet.tsx`, `sizeOrderPlainInstruction`: „Ponumeruj od najmniejszego…”); w widoku gry `SizeOrderPlay.tsx` ma tylko planszę i ✓, a postać pojawia się dopiero w pochwale. ← pierwsza uwaga
2. **Reguła „✓ po ruchu w każdym rzędzie”** — `canCheck` (`play.ts:127`), zapisana w PRD US-46 (wiersz 831) i tabeli „Karty na ekranie” (wiersz 1654).
3. **Reguła karty „żaden rząd nie stoi w kolejności”** — `row-already-ordered` (`card.ts:60`, `isOrdered` wyklucza rosnący i malejący), tak samo na papierze (US-37). ← druga uwaga
4. **Zasada „bez tekstu” (US-43)** — ogranicza sposób, w jaki kierunek może zostać pokazany.

## Hypothesis Investigation

| Hypothesis | Evidence | Verdict |
| --- | --- | --- |
| Brak sygnału kierunku i czynności w widoku gry | `SizeOrderPlay.tsx:93-129`: `controls={null}`, brak postaci i dymka przy grze; `SizeOrderPlayBoard.tsx` rysuje same ramki i obrazki; na papierze polecenie jest (`SizeOrderSheet.tsx`, `sheet.ts:23`) | STRONG |
| Bramka `moved` w ✓ jest przyczyną „zdradzenia” | `canCheck` wymaga `moved.every(Boolean)`; ale `row-already-ordered` gwarantuje, że rząd nietknięty jest zawsze zły, więc bramka niczego nie dodaje do wiedzy dziecka | WEAK (bramka jest objawem, nie przyczyną) |
| Przyczyna: karta nigdy nie zaczyna z dobrym rzędem | `card.ts:38-60`, `engine.ts:40`, PRD US-37; to sprawia, że „każdy rząd trzeba ruszyć” jest zawsze prawdą | STRONG |
| Bramka `moved` jest pozostałością po stukaniu (✓ czekał na komplet miejsc) | plan `2026-12-04-size-order-on-screen/plan.md:19` (✓ aktywny, gdy każdy obrazek ma miejsce), potem zmiana na przeciąganie (wiersz 184) przeniosła regułę jako „w każdym rzędzie coś przesunięto” bez osobnego uzasadnienia | STRONG |

## Narrowing Signals

- Dziecko nie wiedziało, że ma przeciągać: problem dotyczy nie tylko kierunku, ale w ogóle „co robić” na planszy bez tekstu.
- W praktyce przeszkadza szary ✓ do czasu ruszenia każdego rzędu.
- Odpowiedź na pytanie z zgłoszenia: **nie**, żaden rząd nie może zacząć dobrze ułożony, to cecha karty (US-37), nie błąd gry.

## Cross-System Convention

Pozostałe karty na ekranie ✓ aktywują po wypełnieniu planszy (sudoku, „Kto ma więcej”). Dla karty z jedną zmianą kolejności (przeciąganie) odpowiednikiem „pełnej planszy” jest „coś zmieniono”, więc bramka jest spójna z resztą, tylko nic nie wnosi, bo planszę zawsze trzeba zmienić.

## Reframed (or Confirmed) Problem Statement

> **The actual problem to plan around is**: widok gry nie przekazuje dziecku bez tekstu, co ma zrobić i w którą stronę, a ✓ czeka na ruch w każdym rzędzie, co jest zbędne i nieczytelne dla dziecka.

Uwaga 2 jest w połowie ujęta inaczej niż w zgłoszeniu: ✓ nie „zdradza” niczego, czego karta już nie gwarantuje (żaden rząd nie jest dobry, bo US-37 tego wymaga). Prawdziwy kłopot to szary ✓ bez wyjaśnienia dla dziecka i to, że bramka `moved` jest pozostałością po stukaniu. Rząd dobrze ułożony na starcie wymagałby zmiany reguły karty, także na papierze, więc to osobna decyzja produktowa, nie część tej poprawki.

## Confidence

**MEDIUM** — dowody w kodzie i PRD są mocne, ale wybór sposobu pokazania kierunku bez tekstu (znak, postać, przykład) to decyzja projektowa, a nie weryfikowalny fakt, i trzeba ją sprawdzić na ekranie dziecka.

## What Changes for /10x-plan

Plan ma dotyczyć dwóch rzeczy: (1) sygnał „przeciągnij i ułóż od najmniejszego” w widoku gry bez tekstu (np. postać z dymkiem jak na papierze, znak kierunku przy rzędzie); (2) ✓ bez bramki `moved` albo z nią uzasadnioną, wraz ze zmianą PRD US-46 i tabeli „Karty na ekranie”. Rząd ułożony na starcie zostaje poza zakresem (reguła US-37).

## References

- `src/lib/size-order/play.ts:38-50,127-129`
- `src/lib/size-order/card.ts:38-60`, `src/lib/size-order/engine.ts:40`
- `src/components/SizeOrderPlay.tsx`, `src/components/SizeOrderPlayBoard.tsx`, `src/components/SizeOrderSheet.tsx`
- `context/foundation/prd.md` (US-46, wiersze ok. 820-833 i 1654), `context/archive/2026-12-04-size-order-on-screen/plan.md`
- Zgłoszenie: https://github.com/drpc1/printo-kids/issues/658
