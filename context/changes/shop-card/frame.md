# Frame Brief: S-82 Karta „Sklepik”

> Framing step before /10x-plan. Oddziela to, co jest faktem, od tego, co założono na początku.

## Reported Observation

Karty „Sklepik” nie ma. Umiejętność „Czas i pieniądze” ma najmniej kart, dwie: „Kto ma więcej” i „Zegar” (PRD, BL „Umiejętności kart”). Użytkowniczka wybrała „Sklepik” do M-9 2026-12-29 (GitHub 819).

## Initial Framing (preserved)

- **User's stated cause or approach**: dziecko łączy rzecz z ceną z kupką pieniędzy, która jest dokładnie tyle warta. Poziom wyznacza wysokość cen, liczba sztuk w kupce, a na trudnym jedna kupka bez pary. Ryzykiem są dwie kupki o tej samej wartości (roadmapa S-82).
- **User's proposed direction**: karta tylko do druku, pieniądze i waluty z „Kto ma więcej”, rysunki z katalogu, większe monety niż na szkicu; US, FR i BL powstają w zmianie.
- **Pre-dispatch narrowing**: co jest najważniejsze (odliczenie do kwoty, zabawa w sklep, poznawanie pieniędzy): „nie rozdzielałam tego”. Pytania z kroków 1.5 i 4 zadano w jednej rundzie, po przeczytaniu kodu.

## Dimension Map

1. **Od czego zaczyna się karta**: najłatwiejszy poziom nie jest dla tego dziecka, o które chodzi. ← initial framing (definicja poziomów)
2. **Skrót**: dziecko trafia bez dodawania, więc karta nie ćwiczy tego, co obiecuje.
3. **Cena i rzecz**: kwota nie pasuje do obrazka.
4. **Czytelność**: pieniądze są za małe.
5. **Miejsce w katalogu**: karta powtarza „Kto ma więcej”.

## Hypothesis Investigation

| Hypothesis                                      | Evidence                                                                                                                                                                                                                                                  | Verdict                                       |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| 1. Poziom łatwy ze szkicu jest za trudny        | Wszystkie cztery kupki szkicu wymagają dodawania różnych monet: 5+1, 2+1, 5+2+2+1, 5+2+1 (`new-cards-mockups/sklepik-latwy.png`). Dziecko z najłatwiejszego poziomu zna cyfry, ale nie dodaje                                                             | STRONG                                        |
| 2. Da się trafić bez dodawania                  | Próba 20 tys. losowych kart z 4 parami: ułożenie kupek po największym nominale, potem po liczbie sztuk, daje wynik na 24–59% kart, zależnie od waluty i kwot. Ostatnia para zawsze zostaje sama                                                           | STRONG jako fakt, ale użytkowniczce nie wadzi |
| 3. Cena nie pasuje do rzeczy                    | Rysunki nie mają nazw ani cen (`src/lib/drawings/catalog.ts`). W katalogu są też zamki, dinozaury, zwierzęta i postacie, których nie kupuje się za kilka złotych. Karta ma cztery waluty (`src/lib/money/currencies.ts`), a 20 zł to nie to samo co 20 €  | STRONG od poziomu średniego                   |
| 4. Monety są za małe                            | Moneta 11 mm i banknot 18 × 9 mm są dobrane do ramki „Kto ma więcej”, gdzie bywa 10 sztuk (`src/lib/money/sheet.ts`). Czytelność tego rozmiaru potwierdził wydruk (PRD, Open Questions 14). Na szkicu „Sklepiku” ramka 72 × 46 mm jest w większości pusta | WEAK: czytelne, ale miejsca jest więcej       |
| 5a. Karta powtarza „Kto ma więcej”              | Obie każą ustalić wartość kupki. „Kto ma więcej” pyta, która jest większa, i już na łatwym wymaga sumowania do 5 sztuk i do 10 zł (`src/lib/money/levels.ts`). „Sklepik” ma podaną kwotę                                                                  | WEAK na wyższych poziomach                    |
| 5b. Dla dziecka, które nie dodaje, karty nie ma | „Kto ma więcej” wymaga dodawania na każdym poziomie, a „Zegar” nie dotyczy pieniędzy                                                                                                                                                                      | STRONG: tu jest prawdziwa luka                |
| 6. Dwie kupki o tej samej wartości              | Szkic już to sprawdza i odrzuca (`new-cards-mockups/mockup.mts`, `shop`). Na łatwym jest 9 różnych sum od 2 do 10, a potrzeba 4                                                                                                                           | NONE: do upilnowania regułą, bez trudności    |

## Narrowing Signals

Odpowiedzi użytkowniczki, 2026-12-29:

- Dziecko z najłatwiejszego poziomu **zna cyfry, ale nie dodaje**. Odczyta „3 zł” i „5” na monecie, policzy najwyżej pojedyncze złotówki.
- Ceny: na pierwszym poziomie mogą być umowne, ale **im wyższy poziom, tym bardziej realistyczne**. Samochód może być zabawkowy (jej słowa, ze znakiem zapytania).
- Zgadywanie ostatniej pary i dopasowanie „największej” kupki **nie przeszkadza** na żadnym poziomie.
- Sedna karty nie rozdziela na rachunek, zabawę w sklep i poznawanie pieniędzy.

## Cross-System Convention

- Łączenie 1:1 kreską jest przyjęte bez kupki czy zegara bez pary: „Cienie” i „Zegar” w trybie Połącz. Obie karty pilnują, żeby para nie stała w jednym rzędzie (PRD, BL obu kart). Łatwy szkic „Sklepiku” tego nie robi: samochód za 10 zł stoi w jednym rzędzie ze swoją kupką.
- „Policz” (S-79) miał ten sam błąd założenia: szkic zaczynał się od umiejętności, której dziecko z najłatwiejszego poziomu nie miało (`context/changes/count-card/frame.md`). Skończyło się na czterech poziomach i nowej makiecie.
- „Szlaczki” także obniżyły Poziom 1 po pierwszej makiecie (`context/archive/2026-11-09-pattern-lines-card/frame.md`).

## Reframed (or Confirmed) Problem Statement

> **The actual problem to plan around is**: dziecko, które zna cyfry, ale jeszcze nie dodaje, nie ma karty o pieniądzach; „Sklepik” ma zacząć od niego i dojść do odliczania dokładnej kwoty przy cenach, które z poziomem stają się coraz bardziej prawdziwe.

Pomysł na kartę się utrzymał: rzecz, cena, kupka, łączenie kreską, każda cena z jedną kupką. Zmienia się początek skali. Szkic łatwego poziomu odpowiada raczej poziomowi środkowemu, a pod nim brakuje poziomu bez dodawania. Realizm cen przestaje być ozdobą i staje się drugą osią trudności, więc trzeba wiedzieć, co jest na rysunku i ile to może kosztować w każdej walucie.

Kupka bez pary traci uzasadnienie jako ochrona przed zgadywaniem. Może zostać najwyżej jako utrudnienie na trudnym.

## Confidence

**MEDIUM.** Dowody w kodzie i odpowiedź o dziecku są jednoznaczne, ale umiejętności dziecka znamy z relacji, nie z próby. Hipotezy sprawdzono bezpośrednio, bez subagentów, więc nie było niezależnego przeszukania z kroku 5.

Do sprawdzenia na makiecie wydrukowanej w skali 1:1:

1. Czy dziecko, które nie dodaje, samo rozwiąże najłatwiejszy poziom.
2. Czy moneta 2 zł albo 5 zł nie jest dla niego „jedną sztuką”. To przypuszczenie, nie dowód z projektu.
3. Czy pojazdy i inne duże rzeczy czyta się jako zabawki, gdy stoją obok ceny.

## What Changes for /10x-plan

Najpierw makieta poziomów od dziecka, które nie dodaje, potem US, FR i BL. Plan musi rozstrzygnąć:

- **Najłatwiejszy poziom bez dodawania w każdej walucie.** Drobne nominały są różne: 1, 2, 5 zł; 1, 2 €; 1, 2 £; 1 i 5 $ tylko w banknotach. Pojedyncza sztuka daje więc mało różnych cen.
- **Ile jest poziomów** i skąd rosną: kwoty, liczba sztuk, realizm cen, ewentualna kupka bez pary.
- **Które rzeczy są w sklepiku i w jakich cenach** na wyższych poziomach, osobno dla walut.
- **Rozmiar pieniędzy** na tej karcie, bez zmiany „Kto ma więcej”.

Zostaje poza zakresem: grosze i centy, reszta, „Ułóż dokładnie tę kwotę”, gra na ekranie.

## References

- Source files: `src/lib/money/levels.ts`, `src/lib/money/sheet.ts`, `src/lib/money/currencies.ts`, `src/components/MoneyPile.tsx`, `src/lib/drawings/catalog.ts`, `src/lib/drawings/categories.ts`
- Szkice: `context/changes/new-cards-mockups/sklepik-latwy.png`, `sklepik-trudny.png`, funkcja `shop` w `mockup.mts`
- Dokumenty: `context/foundation/roadmap.md` (S-82), PRD BL „Karta „Kto ma więcej””, „Karta „Cienie””, „Karta „Zegar””, Open Questions 14, issue drpc1/printo-kids#819
- Investigation tasks: brak, sprawdzono bez subagentów
