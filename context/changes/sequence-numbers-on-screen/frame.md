# Frame Brief: Sekwencje na ekranie — liczby do wyboru (GitHub 636)

> Framing przed makietą i /10x-plan. Oddziela to, co widać, od tego, co zakładała decyzja 2026-12-04. Wariant wybiera
> użytkowniczka po makiecie (`mockup.mts` → `public/mockup-sequence-numbers.html`); dopiero wtedy `mockup-decisions.md`,
> zmiana US-47 w PRD i plan.

## Reported Observation

Na karcie Sekwencji rozwiązywanej na ekranie (Poziom 4) liczby do wstawienia nie stoją stale obok kształtów. Pokazują
się dopiero po zaznaczeniu pustego pola, którego odpowiedzią jest liczba, i są inne dla każdego takiego pola. Zaznaczenie
pola z kształtem albo brak zaznaczenia chowa pasek. Dla dziecka wygląda to tak, jakby zestaw do wyboru zmieniał się
razem z polem, a nie jak stała lista wartości.

## Initial Framing (preserved)

- **Stated cause (zgłoszenie)**: każde pole z liczbą ma własny pasek 5 kolejnych liczb (`numberStrips`), a pasek jest
  rysowany tylko przy zaznaczonym polu z liczbą (`selectedNumberStrip`).
- **Proposed direction (zgłoszenie)**: wartości do wyboru są widoczne i nie zmieniają się przy przejściu z pola na pole.
- **Pre-dispatch narrowing**: nie rozdzielone. Zgłoszenie podaje oba objawy naraz („inne w każdym polu” i „mało
  widoczne”); rozdzielenie zostawiamy makiecie, bo warianty różnią się właśnie tym, który objaw usuwają.

## Dimension Map

1. **Zestaw liczb zależy od pola** — pasek ma inne 5 liczb przy każdym polu. ← zgłoszenie
2. **Pasek nie jest widoczny bez zaznaczonego pola** — miejsce jest zarezerwowane, ale puste; dziecko nie wie, że liczby
   w ogóle są do wyboru. ← zgłoszenie
3. **Dwa sposoby wstawiania na jednym ekranie** — kształty to stała paleta ze stemplem, liczby tylko „pole, potem
   liczba”. Przy włączonym stemplu stuknięcie pola nie zaznacza go, więc pasek nie pojawia się wcale.
4. **Ograniczenia, które ukształtowały pasek** (nie objaw, ale granica wariantów): miejsce na telefonie 360 px i w
   poziomie, przyciski ≥ 56 px, brak tekstu, odpowiedź nie może się rzucać w oczy.

## Hypothesis Investigation

| Hypoteza                             | Dowód                                                                                                                                                                                                                                                                                                                                            | Werdykt          |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------- |
| 1. Zestaw zależy od pola             | `src/lib/sequence/play.ts`: `numberStrip` losuje okno 5 liczb wokół odpowiedzi danego pola, `startPlay` robi to osobno dla każdego pola; `selectedNumberStrip` zwraca pasek zaznaczonego pola. Karta P4 ma 8–9 pól z liczbą (pomiar 1000 kart: 5–13) i 5–10 różnych odpowiedzi (mediana 7), więc pasek zmienia się prawie przy każdym przejściu. | STRONG           |
| 2. Pasek niewidoczny bez zaznaczenia | `src/components/SequencePlay.tsx:202`: pasek ma klasę `invisible`, gdy `strip === null` (brak zaznaczenia albo pole z kształtem); miejsce zostaje puste, więc dziecko widzi lukę pod paletą, a nie liczby.                                                                                                                                       | STRONG           |
| 3. Dwa sposoby wstawiania            | `tapField` przy aktywnym stemplu nie zaznacza pola (`play.ts`), a `tapNumber` działa tylko przy zaznaczonym polu; PRD US-47: „Liczba trafia w zaznaczone pole raz, bez stempla”. Kształty to stempel albo „pole, potem kształt”. Dziecko, które nauczyło się stempla na kształtach, nie znajdzie drogi do liczb.                                 | STRONG           |
| 4. Ograniczenia (miejsce, odpowiedź) | Badanie 2026-12-04 (`context/archive/2026-12-04-sequences-on-screen/research.md`, opcje A–D): 1–20 razem z kształtami nie mieści się na 360 × 780 ani w poziomie; liczby z samych odpowiedzi „zdradzałyby” odpowiedzi; zakres kartki „często i tak bliski 1–20”. Pomiar teraz: zakres odpowiedzi ±1 ma medianę 15 liczb (p10 10, p90 18).        | STRONG (granica) |

## Narrowing Signals

- Dziś pasek pięciu liczb jest podpowiedzią: dobra liczba jest jedną z pięciu kolejnych. Każdy stały zestaw jest
  trudniejszy (dziecko musi policzyć, a nie wybrać z bliskich). To zmiana trudności Poziomu 4, nie tylko wyglądu.
- Od 2026-12-04 w widoku gry jest **klawiatura cyfr** (`DigitKeypad`, glossary „Klawiatura cyfr”, krzyżówka
  matematyczna US-52): stała, zawsze widoczna, nieaktywna bez zaznaczonego pola. W 2026-12-04 odrzucono ją jako
  „trudniejszą dla 7-latka”, ale wtedy jej nie było; dziś byłaby wspólną częścią widoku gry.
- W poziomie (780 × 360) wąska kolumna po prawej (3 przyciski w rzędzie, jak dziś) mieści ok. 5 rzędów przycisków
  56 px; paleta zajmuje 2–3. Pierwsza wersja makiety przeniosła liczby do lewej kolumny, ale przyciski rozbite po obu
  stronach planszy to ten sam rozjazd, który zgłasza issue (uwaga użytkowniczki 2026-12-15). Makieta stawia więc
  wszystkie przyciski w jednym bloku po prawej: kolumna ma co najmniej 6 przycisków w rzędzie i szerzej, gdy rzędy nie
  mieszczą się w wysokości, a plansza przesuwa się w lewo i zwęża.

## Cross-System Convention

Pozostałe widoki gry mają jedną stałą paletę (sudoku: symbole, „Kto ma więcej”: znaki `<`, `>`, `=`), która nie
zależy od zaznaczonego pola, a krzyżówka matematyczna ma stałą klawiaturę cyfr. Sekwencje są jedyną kartą, w której zestaw
do wyboru zależy od pola. Zgłoszenie prosi więc o zgodność z resztą widoków gry, a nie o nowy wzorzec.

## Reframed (or Confirmed) Problem Statement

> **Problem do zaplanowania**: liczby nie są paletą. Zestaw do wyboru jest przypięty do pola (treść i widoczność), a
> kształty obok są stałą paletą, więc na jednym ekranie działają dwa różne modele wyboru.

Zgłoszenie jest trafne; oba objawy (zmienny zestaw, znikanie) mają jedno źródło: decyzję o pasku na pole. Nie wystarczy
pokazać dzisiejszy pasek bez zaznaczenia (dalej zmieniałby się z polem) ani zostawić stały pasek tylko po zaznaczeniu
(dalej by znikał). Plan musi wybrać stały, zawsze widoczny zestaw liczb i sposób wstawiania, w granicach miejsca na
telefonie i bez zdradzania odpowiedzi, oraz przyjąć, że Poziom 4 na ekranie stanie się trochę trudniejszy.

## Confidence

**HIGH** co do problemu (kod i zgłoszenie mówią to samo). Wybór wariantu zależy od tego, jak warianty wyglądają na
telefonie, więc rozstrzyga go makieta, nie ten dokument.

## Warianty do makiety

Liczby w każdym wariancie mają ten sam krój co liczby na planszy. „Miejsce” liczone dla przycisków 56 px z odstępem
8 px: na 360 px w pionie mieści się 5 w rzędzie; paleta (zwykle 5–6 kształtów i gumka) zajmuje dziś 2 rzędy, dzisiejszy
pasek 1 rząd. Makieta mierzy pole planszy na prawdziwym ekranie i pokazuje je na stronie ustawień.

| Wariant                        | Co widzi dziecko                                                                                                    | Jak liczba trafia w pole                                                                 | Miejsce: 360 px w pionie                                                                    | Miejsce: w poziomie                                                                | Czy odpowiedź się rzuca                                                                                                                    |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **Dziś** (do porównania)       | pasek 5 kolejnych liczb tylko przy zaznaczonym polu z liczbą, inny w każdym polu                                    | pole, potem liczba                                                                       | 1 rząd (pusty bez zaznaczenia)                                                              | w drugim rzędzie paska stoi ✓                                                      | tak: dobra jest jedną z 5 kolejnych                                                                                                        |
| **A. Stały pasek liczb karty** | jeden pasek dla całej karty, rosnąco, zawsze pod paletą kształtów                                                   | do wyboru w makiecie: stempel i „pole, potem liczba” albo tylko „pole, potem liczba”     | odpowiedzi karty + 3 obce: zwykle 8–13 liczb, 2–3 rzędy; zakres ±1: zwykle 10–18, 2–4 rzędy | z prawej, w nowym rzędzie pod kształtami, 6 w rzędzie; pole ok. 35 px              | nie: obce liczby wypełniają dziury w zakresie odpowiedzi, a każda liczba stoi raz; dziecko widzi jednak, że odpowiedzi są wśród tych liczb |
| **B. Liczby w palecie**        | jedna paleta: kształty, liczby karty, gumka; nie ma osobnego paska                                                  | jak kształty: stempel albo „pole, potem liczba” (makieta pozwala wyłączyć stempel liczb) | jak A + kształty w jednym bloku, zwykle 3–4 rzędy razem                                     | z prawej jednym blokiem z kształtami, 6 w rzędzie; pole ok. 35 px                  | jak A                                                                                                                                      |
| **C. Stały pasek 1–20**        | cała oś 1–20, zawsze pod paletą                                                                                     | jak A                                                                                    | 20 liczb = 4 rzędy po 5; plansza wyraźnie mniejsza                                          | z prawej, 6–7 w rzędzie (7, gdy kształtów z gumką jest ponad 6); pole ok. 28–35 px | nie: zawsze ten sam zestaw                                                                                                                 |
| **D. Klawiatura cyfr**         | stała klawiatura z krzyżówki matematycznej (0–9, cofnij, gotowe), zawsze widoczna, nieaktywna bez zaznaczonego pola | pole, potem cyfry (14 = „1”, „4”), bez stempla; „gotowe” albo inne pole kończy           | 2 rzędy (jak dziś w krzyżówce)                                                              | z prawej pod kształtami, 2 rzędy jak w pionie; pole ok. 35 px                      | nie: niczego nie podpowiada; dwa stuknięcia na liczbę od 10                                                                                |

Pytania, na które ma odpowiedzieć makieta: czy dziecko szuka liczb, gdy stoją stale (A, B, C) albo gdy jest
klawiatura (D); czy stempel liczb pomaga, czy myli, skoro każde pole ma inną odpowiedź; ile planszy zostaje na
telefonie w pionie i w poziomie przy C.

## What Changes for /10x-plan

Plan zmienia model liczb w `src/lib/sequence/play.ts` (bez `numberStrips` na pole) i układ w
`src/components/SequencePlay.tsx` według wariantu wybranego po makiecie, a US-47 (kryterium palety) i słownik („Pasek
liczb”) przepisuje na nową regułę. Do tego czasu kod i PRD się nie zmieniają.

## References

- `src/lib/sequence/play.ts` (`numberStrip`, `startPlay`, `selectedNumberStrip`, `tapField`, `tapNumber`)
- `src/components/SequencePlay.tsx:197-237` (pasek, `invisible`, ✓ w drugim rzędzie w poziomie)
- `src/components/DigitKeypad.tsx`, `src/lib/play/digit-entry.ts` (klawiatura cyfr, US-52)
- `context/foundation/prd.md` US-47; `context/archive/2026-12-04-sequences-on-screen/research.md` (opcje A–D z 2026-12-04)
- Pomiar: 1000 kart Poziomu 4 z `generateSequenceCard` (skrypt poza repo, 2026-12-15)
