# Frame Brief: S-79 Karta „Policz”

> Framing step before /10x-plan. Oddziela to, co jest faktem, od tego, co założono na początku.

## Reported Observation

Karty „Policz” nie ma. Użytkowniczka dołożyła ją do M-9 2026-12-21 („Policz (do druku)”). Roadmapa trzyma S-79 jako `blocked` z pytaniem: „Czym jest »Policz«: co dziecko liczy, zakres liczb na poziomach, jak wygląda jedna sprawdzalna odpowiedź (nie ma jej w PRD ani issue)”.

## Initial Framing (preserved)

- **User's stated cause or approach**: brakuje definicji karty; ryzykiem jest dwuznaczność odpowiedzi, której pilnuje `CardSpec.problems` (roadmapa S-79).
- **User's proposed direction**: framing, makieta, US i FR w PRD, potem plan (jak „Od najmniejszego”).
- **Pre-dispatch narrowing**: skąd potrzeba: „nie wiem / nie rozdzielałam tego”. Najłatwiejszy poziom: dziecko liczy na głos, nie zna cyfr. Zakres: ile jest rzeczy w jednej grupie oraz ile jest rzeczy jednego rodzaju wśród innych. Porównywania liczebności („więcej / mniej”) nie zaznaczono.

## Dimension Map

1. **Definicja karty**: nie wiadomo, co dziecko liczy i do ilu. ← initial framing
2. **Zapis odpowiedzi**: dziecko policzy, ale nie ma jak pokazać wyniku na papierze.
3. **Jedna odpowiedź**: karta dopuszcza dwa wyniki.
4. **Pytanie na kartce**: dziecko, które nie czyta, nie wie, co ma liczyć, i to w każdym języku.
5. **Miejsce w katalogu**: liczenie jest już w innej karcie albo zaplanowane gdzie indziej.

## Hypothesis Investigation

| Hypothesis                           | Evidence                                                                                                                                                                                                                                                                           | Verdict                                            |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| 1. Definicji nie było                | Szkic i makieta powstały w rozmowie 2026-11-18: rozrzucone obrazki, „Ile serc?”, dziecko wpisuje liczbę albo zakreśla ją z trzech, poziomy do 5 / 10 / 20. Do dokumentów trafiła tylko nazwa (`roadmap.md:272`)                                                                    | WEAK: był szkic, ale nie był spisany               |
| 2. Dziecko nie ma jak zapisać wyniku | Oba sposoby ze szkicu wymagają cyfr. Krzyżówka, „Kto ma więcej”, „Labirynt liczbowy” i Zegar też. Odpowiedź bez cyfr ma „Od najmniejszego” („Cyfrą albo kropkami.”, `src/i18n/messages/pl/sheet.ts:25`), a jego pole mieści do pięciu kropek (`src/lib/size-order/sheet.ts:26-27`) | STRONG                                             |
| 3a. Samo liczenie jest dwuznaczne    | W jednej grupie wynik wynika z konstrukcji; wystarczy, że obrazki się nie zasłaniają                                                                                                                                                                                               | NONE                                               |
| 3b. „Ten sam rodzaj” jest dwuznaczny | Katalog „Cieni” (76 rodzin, 661 rysunków) nie mówi, co jest na rysunku. Koty są w trzech rodzinach (`zwierzeta`, `kot`, `koty`), a `koty-1`…`koty-7` nie mają nazw. Kot z innej rodziny byłby „nie-kotem”                                                                          | STRONG, tylko dla różnych rysunków jednego rodzaju |
| 4. Pytanie „Ile serc?” zawodzi       | Żaden język nie ma w słownikach nazw obrazków, a po polsku potrzebny jest dopełniacz liczby mnogiej. Osobne pytanie przy każdym rzędzie odchodzi od wzorca jednego polecenia na kartce                                                                                             | STRONG                                             |
| 5. Katalog już uczy liczenia         | Tylko reguła „liczba” w „Który nie pasuje” (grupy 1–6, `src/lib/odd-one-out/levels.ts`), jako jedna z cech, bez podawania wyniku                                                                                                                                                   | NONE: luka jest prawdziwa                          |
| 5b. Pomysł jest zaplanowany dwa razy | Issue drpc1/printo-kids#722 (kolejny kamień), punkt 4: „Liczenie przedmiotów (zakreśl albo wpisz, ile jest obiektów danego rodzaju)”                                                                                                                                               | STRONG: to ta sama karta co S-79                   |

## Narrowing Signals

Odpowiedzi użytkowniczki, 2026-12-27:

- Najłatwiejszy poziom to liczenie **do 5**, a starsze dzieci liczą **do 10 i do 20** (uwaga po pierwszej makiecie, 2026-12-27).
- Bez cyfr dziecko umie **narysować tyle samo kropek albo kresek** i **wskazać układ kropek jak na kostce**. Zamalowywania gotowych kółek nie zaznaczyła.
- Co znaczy „takie samo”, **zależy od poziomu**: na łatwym identyczny obrazek, na trudniejszym także inny z tego samego rodzaju.
- Karta **rośnie razem z dzieckiem**: łatwe poziomy bez cyfr, na trudniejszych dziecko pisze liczbę.
- **To, do ilu dziecko liczy, i to, jak zapisuje wynik, są niezależne** (po drugiej makiecie): przy liczeniu do 10 dziecko może nie znać cyfr albo znać je, ale ich nie pisać. Dlatego są cztery poziomy (do 5; do 10; do 10 wymieszane; do 20 wymieszane) i osobny wybór odpowiedzi na Poziomach 1–2: narysuj kropki, zakreśl liczbę z trzech, wpisz liczbę. Na Poziomach 3–4 dziecko wpisuje liczbę.
- **Kostka odpadła**: jest dla tego samego dziecka co kropki, a kończy się na 6. Wraca, jeśli próba pokaże, że dziecko rysuje kropki bez liczenia.

## Cross-System Convention

- Zmiana zapisu z poziomem ma precedens: łatwy nonogram ma znaczki zamiast klasycznych liczb, a Kodowanie na Poziomie 4 zapis „3 →”.
- Kropki zamiast cyfr są przyjęte od 2026-11-18 („Od najmniejszego”, US-37).
- Układ oczek kostki 1–6 jest w kodzie (`src/lib/odd-one-out/layout.ts:5`).
- Nowa karta zaczyna się od makiety i wydruku. Przy „Szlaczkach” pierwsza makieta pokazała, że Poziom 1 był za trudny (`context/archive/2026-11-09-pattern-lines-card/frame.md`).

## Reframed (or Confirmed) Problem Statement

> **The actual problem to plan around is**: dziecko, które umie policzyć do 5, ale nie zna cyfr, nie ma karty, na której samo zrozumie, co liczyć, i samo pokaże wynik; karta ma potem prowadzić je od takiego zapisu do pisania liczby.

Pierwotne założenie było słuszne tylko częściowo. Definicji rzeczywiście nie zapisano, ale to, co i do ilu liczyć, jest łatwiejszą częścią. Szkic z listopada, wpisany wprost do PRD, dałby kartę z najłatwiejszym poziomem nie dla tego dziecka, o które chodzi. Ryzyko dwuznaczności z roadmapy dotyczy tylko poziomów, na których liczą się różne rysunki jednego rodzaju.

## Confidence

**MEDIUM.** Dowody w kodzie są mocne, a odpowiedzi rozstrzygające, ale o umiejętnościach dziecka wiemy z relacji, nie z próby. Powód wejścia karty do M-9 pozostał nierozdzielony.

Do sprawdzenia przed `/10x-plan`, na makiecie wydrukowanej w skali 1:1:

1. Czy dziecko bez cyfr samo zrozumie, co liczyć, i pokaże wynik kropkami, także do 10.
2. Czy naprawdę liczy. Kropki można dorysować po jednej do każdego obrazka. To przypuszczenie, nie dowód z projektu.
3. Czy trzy sposoby odpowiedzi pasują do tego, co dziecko umie, i czy przy 20 wymieszanych obrazkach się nie gubi.

## What Changes for /10x-plan

Najpierw makieta, potem US i FR. Mają opisywać przejście od odpowiedzi bez cyfr do pisania liczby i pytanie zrozumiałe bez czytania w każdym języku. Reguła jednej odpowiedzi musi określać, co znaczy „ten sam rodzaj” na danym poziomie. Porównywanie liczebności zostaje poza S-79.

Do uporządkowania w dokumentach: „Liczenie przedmiotów” w issue 722 to duplikat S-79, a pytanie blokujące w roadmapie wymaga nowej treści.

## References

- Source files: `src/lib/size-order/sheet.ts:26`, `src/lib/odd-one-out/layout.ts:5`, `src/lib/shadows/families.ts:13`, `src/i18n/messages/pl/sheet.ts:25`, `src/lib/card-contract.ts:18`
- Dokumenty: `context/foundation/roadmap.md` (S-79, wiersz 272), PRD US-37, issue drpc1/printo-kids#722
- Rozmowa „Wybór trzech kart S-47/48/49”, 2026-11-18 (szkic i makieta „Policz”)
- Investigation tasks: brak; hipotezy sprawdzono bezpośrednio, bez subagentów, więc nie było niezależnego przeszukania z kroku 5
