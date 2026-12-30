# Frame Brief: S-81 Karta „Brakujący element”

> Framing step before /10x-plan. Oddziela to, co jest faktem, od tego, co założono na początku.

## Reported Observation

Karty „Brakujący element” nie ma. Użytkowniczka wybrała ją do M-9 2026-12-29 po obejrzeniu szkicu (GitHub 818): w obrazku brakuje kwadratowego kawałka, a dziecko zakreśla pasujący spośród czterech. Pasuje dokładnie jeden.

## Initial Framing (preserved)

- **User's stated cause or approach**: ryzykiem jest pusty albo mało charakterystyczny kawałek, bo dałby więcej niż jedną dobrą odpowiedź. Poziom wyznacza liczba kawałków obrazka i podobieństwo błędnych odpowiedzi (roadmapa S-81).
- **User's proposed direction**: karta tylko do druku, rysunki z katalogu „Cieni”. Generator porównuje kawałki i odrzuca puste oraz zbyt podobne. US, FR i BL powstają w zmianie.
- **Pre-dispatch narrowing**: dziecko z najłatwiejszego poziomu **rozpoznaje rzecz** (wie, że pawiowi brakuje głowy, i szuka głowy), a linii na brzegu dziury jeszcze nie porównuje. Pytania z kroków 1.5 i 4 zadano razem, po pomiarze.

## Dimension Map

Dwie dobre odpowiedzi albo karta nie dla tego dziecka mogą wziąć się stąd:

1. **Dziura**: brakuje kawałka pustego albo prawie pustego. ← initial framing
2. **Kawałek a kawałek**: błędny kawałek wygląda prawie jak dobry. ← initial framing
3. **Kawałek a dziura**: błędny kawałek wygląda inaczej niż dobry, ale też pasuje do obrazka.
4. **Druk**: kawałki różnią się na ekranie, a na kartce nie (kolor, ostrość).
5. **Poziom**: skala zaczyna się od umiejętności, której dziecko nie ma.

## Hypothesis Investigation

Pomiar 2026-12-31: `pieces-check.mts`, 617 rysunków z 90 rodzin (`CARD_DRAWINGS`), obrazek jak na szkicu. Progi robocze: rysunek zajmuje co najmniej 25% kawałka, różnica kawałków co najmniej 0,12, niezgodność brzegu co najmniej 0,06. Progi służą do porównania wariantów, nie są ustalone. „Rodzina” znaczy: to samo miejsce innego rysunku z rodziny.

| Hypothesis                        | Evidence                                                                                                                                                                                                                                 | Verdict                             |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| 1. Puste dziury                   | Puste (< 5% rysunku) jest 1,8% kawałków przy 2×2, 20,7% przy 3×3 i 29,2% przy 4×4. Poniżej 25% rysunku ma 30–48% kawałków                                                                                                                | STRONG, ale łatwe do odrzucenia     |
| 2. Zbyt podobne kawałki           | W kolorze: 1–4% par z tego samego rysunku i 7–13% par z rodziny. Kraby, psy i lampki mają fragmenty niemal identyczne                                                                                                                    | STRONG                              |
| 3. Inny kawałek, a też pasuje     | Głowa innego robota, koniec innego klucza, nogi innego astronauty (`przyklady-kawalkow.png`). Porównanie kawałków ich nie wykrywa. W kolorze to do 2% par z rodziny, czyli mniej więcej co siedemnasta zagadka z trzema takimi kawałkami | STRONG: tego nie było w założeniach |
| 4a. Bez koloru karta się psuje    | Zbyt podobnych par z rodziny przy 3×3: kolor 6,9%, szarość 10,4%, czarna sylwetka 29,5%. W zagadce ze szkicu czerwona i zielona budka lokomotywy są w szarości prawie takie same                                                         | STRONG                              |
| 4b. Obrazek 9 cm jest nieostry    | Dłuższy bok rysunku ma ok. 368 px (`SIZE` × `FILL`, `scripts/shadows-cutout.mjs`). Obrazek 9 cm daje ok. 110 dpi, a pole „Cieni” 52 mm ok. 195 dpi                                                                                       | OTWARTE: rozstrzygnie wydruk        |
| 5. Szkic nie jest poziomem łatwym | Zagadka z pawiem ma kawałki z tego samego obrazka i odpowiada poziomowi łatwemu. Lokomotywa ma dwie budki innych lokomotyw i wymaga patrzenia na brzeg                                                                                   | WEAK: szkic miesza dwa poziomy      |

Czy katalog wystarczy, gdy odrzucimy wszystko, co niepewne w kolorze **i** w szarości:

| Siatka | Rysunki z dobrą dziurą i trzema kawałkami **z tego samego obrazka** | Dziury z trzema dobrymi kawałkami **z rodziny** | Rodziny z co najmniej 9 takimi dziurami |
| ------ | ------------------------------------------------------------------- | ----------------------------------------------- | --------------------------------------- |
| 2×2    | 208 z 617                                                           | 69%                                             | 46                                      |
| 3×3    | 378 z 617                                                           | 73%                                             | 66                                      |
| 4×4    | 602 z 617                                                           | 75%                                             | 67                                      |

## Narrowing Signals

Odpowiedzi użytkowniczki, 2026-12-31:

- **Kolor**: karta drukuje się zawsze w kolorze, bez przełącznika, jak „Cienie”. Musi mieć jedną dobrą odpowiedź także w odcieniach szarości, bo tak wyjdzie z drukarki czarno-białej.
- **Najłatwiejszy poziom**: dziecko rozpoznaje rzecz. Błędne kawałki są **z tego samego obrazka** (głowa pawia obok ogona, skrzydła i nóg). Kawałków z zupełnie innych rzeczy nie wybrała.
- **Co utrudnia wyższe poziomy**: „jeszcze nie wiem”. Zostaje na makietę.
- **Liczba zagadek na kartce**: do wyboru po obejrzeniu makiety z 2, 3 i 4 zagadkami.
- **Ostrość**: decyzja po wydruku.

## Cross-System Convention

- „Cienie” są już wyjątkiem od druku domyślnie czarnego: zawsze kolor, bez przełącznika, na drukarce czarno-białej odcienie szarości (PRD, US-41). Nowe jest to, że „Brakujący element” ma sprawdzać szarość jako regułę.
- Próg różnicy liczony na rysunkach, a potem potwierdzony wydrukiem, ma precedens w „Cieniach” (0,08 i 0,025; PRD, BL „Karta „Cienie””).
- Nowa karta zaczyna się od makiety i wydruku 1:1. „Szlaczki”, „Policz” i „Sklepik” zmieniły po niej najłatwiejszy poziom.

## Reframed (or Confirmed) Problem Statement

> **The actual problem to plan around is**: dziecko widzi dziurę, a nie dobry kawałek, więc jedna odpowiedź znaczy, że żaden z trzech błędnych kawałków nie pasuje do obrazka wokół dziury, ani w kolorze, ani w szarości; samo porównanie kawałków ze sobą tego nie zapewnia.

Pomysł na kartę się utrzymał, a ryzyko z roadmapy jest prawdziwe, tylko zapisane za wąsko. Odrzucanie pustych i podobnych kawałków zostaje, a dochodzi trzeci warunek: brzeg błędnego kawałka ma się wyraźnie nie zgadzać z obrazkiem. Ma to największe znaczenie na trudnym poziomie, gdzie kawałki są z tej samej rodziny. Bez tego warunku karta trafiałaby czasem na zagadkę, w której dziecko zakreśla rozsądny kawałek i słyszy, że to błąd.

## Confidence

**HIGH** co do reguły jednej odpowiedzi i koloru: jest pomiar całego katalogu, przykłady i decyzja użytkowniczki.

**MEDIUM** co do poziomów i wielkości: o umiejętnościach dziecka wiemy z relacji, a osi trudności jeszcze nie wybrano. Hipotezy sprawdzono bezpośrednio, bez subagentów, więc nie było niezależnego przeszukania z kroku 5.

## Zostaje na makietę (faza 1, wydruk 1:1)

1. **Ile zagadek na kartce i jak duży obrazek**. Wartości przybliżone, kawałek przy siatce 3×3, zawsze w tej samej skali co obrazek:

   | Zagadek   | Obrazek | Kawałek | Ostrość |
   | --------- | ------- | ------- | ------- |
   | 2 (szkic) | 9 cm    | 3 cm    | 110 dpi |
   | 3         | 7 cm    | 2,4 cm  | 135 dpi |
   | 4         | 5,5 cm  | 1,8 cm  | 180 dpi |

2. **Ostrość**. Sprawdzamy, czy kontur i drobne części (oczy, szprychy kół) są gładkie z odległości, z jakiej patrzy dziecko, przy 9, 7 i 5,5 cm. Jeśli będą nieostre, do wyboru jest mniejszy obrazek (cały katalog, bez nowych plików), wycięcie rysunków od nowa z większych arkuszy (z szacunku najwyżej ok. 1,5 raza więcej pikseli, nie dla każdej rodziny) albo tylko ostre rodziny.
3. **Co utrudnia wyższe poziomy**: kawałki z rodziny, mniejszy kawałek (gęstsza siatka) czy więcej zagadek. Makieta pokazuje warianty osobno, żeby było widać, co naprawdę utrudnia.
4. **Wydruk w kolorze i w szarości** tej samej kartki.
5. **Próba z dzieckiem**: czy na łatwym poziomie szuka brakującej części rzeczy i czy rozumie polecenie. Zdanie ze szkicu to „Którego kawałka brakuje? Zakreśl go.”.

## What Changes for /10x-plan

Plan ma być o karcie, w której generator pilnuje trzech rzeczy: dziura nie jest uboga, cztery kawałki wyraźnie różnią się między sobą, a błędne nie pasują brzegiem. Wszystkie trzy obowiązują w kolorze i w szarości. Do rozstrzygnięcia w planie:

- **Skąd generator bierze dane o kawałkach.** Rysunki to pliki PNG, a w kodzie jest tylko czarna maska 64×64 i histogram kolorów. Potrzebnych tu kolorów na brzegu kawałków kod nie ma. Karta ma powstać do 5 s i dać się sprawdzić w testach Node.
- **Łatwy poziom a siatka.** Przy 2×2 błędne są zawsze trzy pozostałe kawałki, więc nadaje się tylko 208 z 617 rysunków. Wąskie rysunki (klucz, lampka) odpadają.
- **Które rodziny.** Obiekty mają być realistyczne, bez kreskówkowych buzek, więc rodziny takie jak `morskie-kawaii` i `kraby` wymagają przejrzenia. Pominięcie rodziny na tej karcie nie usuwa jej z innych kart.
- **Jakość wycięcia w powiększeniu.** `klucze-3` ma przy piórze rozmazane smugi, niewidoczne w małej skali. Rysunki wybrane do karty trzeba obejrzeć w docelowym rozmiarze. Wycofany obrazek dostaje zamiennik.
- **Kolejność prac.** Faza ze stroną, katalogiem, profilem i językami rusza po scaleniu fazy 3 „Sklepika” (`shop-card`), bo obie zmieniają te same pliki.

Poza zakresem: gra na ekranie, przełącznik „Kolory”, kawałki obrócone albo odbite, kształt inny niż kwadrat.

## References

- Source files: `src/lib/drawings/catalog.ts`, `src/lib/drawings/bounds.ts`, `src/lib/drawings/categories.ts`, `src/lib/shadows/raster.ts`, `src/lib/shadows/look.ts`, `src/hooks/useSheetPicturesReady.ts`, `scripts/shadows-cutout.mjs`
- Szkic: `context/changes/new-cards-mockups/brakujacy-kawalek.png`, funkcja `missingPiece` w `mockup.mts`
- Pomiar i przykłady: `pieces-check.mts`, `przyklady-kawalkow.png` w tym folderze
- Dokumenty: `context/foundation/roadmap.md` (S-81), PRD US-41 i BL „Karta „Cienie””, issue drpc1/printo-kids#818
- Investigation tasks: brak, sprawdzono bez subagentów
