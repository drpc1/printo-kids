# Frame Brief: Karty rozwiązywane na ekranie, zaczynając od sudoku

> Framing przed makietą, PRD, `/10x-roadmap` i `/10x-plan`. Dokument oddziela to, co jest
> naprawdę do rozwiązania, od tego, co założyłyśmy na starcie. Nie projektuje rozwiązania.

## Reported Observation

Pomysł: dziecko rozwiązuje kartę PrintoKids na telefonie albo komputerze, bez drukowania, a pierwszą kartą jest sudoku.

Obserwacje użytkowniczki (2026-11-29):

- Dziecko sięga po ekran.
- Sudoku na papierze trwa strasznie długo, bo trzeba rysować albo wycinać kształty, a na ekranie dałoby się to zrobić dużo szybciej.
- Czasem nie ma jak drukować.

## Initial Framing (preserved)

- **Ujęcie wyjściowe:** interaktywna karta to dodatek do istniejących generatorów. Wchodzi się przyciskiem obok Drukuj, do pełnoekranowego widoku gry bez paska; Wstecz go zamyka, a poziomy w `cards.sudoku` zostają. Wstawianie działa jak „stempel”: kształt z palety (dzisiejsza ramka „Użyj:”), stuknięcie w pole, ponowne stuknięcie czyści, do tego gumka i klawiatura. Błędów nie ma w trakcie; „Sprawdź” staje się aktywne przy pełnej planszy, złe pola są oznaczone łagodnie, a postać chwali. Stan trwającej gry jest w `localStorage`, a licznik rozwiązanych kart przychodzi później.
- **Kierunek:** klikalna makieta → test z dzieckiem → PRD → `/10x-roadmap` (M-8) → zwykły przebieg zmiany.
- **Zawężenie przed badaniem (Step 1.5):**
  - Skąd pomysł: dziecko sięga po ekran; rysowanie kształtów jest wolne; czasem nie ma drukarki.
  - Kto trzyma urządzenie: **dziecko samo**.
  - Dlaczego sudoku: **„wydaje się najprostsze”**, czyli powód techniczny, nie obserwacja dziecka.

## Dimension Map

1. **Kto jest użytkownikiem i jaki ma wynik.** Ujęcie zakłada, że na ekranie gra dziecko. PRD zna tylko rodzica.
2. **Dopasowanie do produktu „karta do druku A4”.** Czy problem z wizji obejmuje ekran, czy tylko jego dzisiejsza forma.
3. **Co jest tarciem na papierze.** Koszt wstawienia odpowiedzi (rysowanie) różni się od umiejętności, którą karta ćwiczy. ← źródło pomysłu
4. **Sudoku jako pierwsza karta.** Czy powód „najprostsze” jest właściwy i czy domyślne 4×4 pasuje do przedszkolaka grającego samemu. ← ujęcie wyjściowe
5. **Kto sprawdza.** Dziś rodzic; na ekranie przy dziecku samym i nieczytającym.
6. **Co zostaje po grze.** Stan gry, wynik dla rodzica, a obok tego zasada „karty nie są przechowywane”.

## Hypothesis Investigation

Badanie zrobiłam sama (odczyty i grep), bez sub-agentów: materiał jest mały.

| Hipoteza                                               | Dowody                                                                                                                                                                                                                                                                                                                                                                                                                                | Werdykt                                             |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| 1. Użytkownikiem ekranu jest dziecko, a PRD go nie zna | Użytkowniczka: dziecko samo, przedszkolak, nie czyta. PRD: persona to tylko rodzic (User & Persona); „Dzieci nie mają kont ani dostępu do aplikacji” (Access Control). Polecenie jest tylko tekstem w dymku (`SpeechBand`), aplikacja nie ma dźwięku.                                                                                                                                                                                 | STRONG                                              |
| 2. Ekran nie pasuje do produktu                        | Problem z wizji to nowa karta na właściwym poziomie po wyczerpaniu biblioteki; ekran go nie łamie. Łamie natomiast dzisiejszą formę: Success Criteria (wydruk A4), NFR „Wygenerowane karty nie są przechowywane po zakończeniu przepływu drukowania”, Non-Goals „MVP nie zapisuje ani nie archiwizuje wygenerowanych kart”. Twarde zasady (`AGENTS.md`: dane na urządzeniu, bez backendu, bez skryptów zewnętrznych) da się zachować. | WEAK jako blokada, STRONG jako potrzebna zmiana PRD |
| 3. Tarcie to koszt wstawienia, nie umiejętność         | Sudoku ma w katalogu tylko umiejętność „Logika” (`src/lib/cards.ts:142`), więc rysowanie jest tu kosztem. Użytkowniczka: spowalnia „rysowanie kształtów”. Karty z „Rysowaniem” (`cards.ts:43, 88, 133, 151, 160`) ćwiczą właśnie rękę, więc na nich ekran zabrałby sedno.                                                                                                                                                             | STRONG                                              |
| 4. Sudoku to dobra pierwsza karta                      | Sprawdzenie jest porównaniem: `SudokuCard.givens` i `solution` z jedną odpowiedzią (`src/lib/sudoku/generate.ts:18-28`). Paleta istnieje (`shape-list.ts`). Ale dla przedszkolaka domyślne 4×4 ma 4 puste pola, po jednym w wierszu (`levels.ts:27-30`): na papierze to najmniejsze tarcie, a odpowiedź wynika z samego wiersza. Użytkowniczka nie wie, na jakiej planszy „trwa długo” („różnie”).                                    | STRONG dla karty, WEAK dla powodu                   |
| 5. Kto sprawdza, gdy rodzica nie ma                    | Dziś sprawdza rodzic. Dziecko samo nie przeczyta „Sprawdź” ani polecenia. Użytkowniczka chce, żeby błąd pojawił się **na końcu**, jak przy jej sprawdzaniu. Sudoku dziecko zna, więc polecenie nie jest potrzebne.                                                                                                                                                                                                                    | STRONG                                              |
| 6. Trzeba zapisywać stan i licznik                     | Użytkowniczka chce wiedzieć **„jak poszło”** (błędy, gdzie się myliło), a nie „ile kart”. Ten wynik nie istnieje bez zapisu albo bez ekranu końcowego, który rodzic zobaczy. Zapis koliduje z NFR o nieprzechowywaniu kart. Utratę gry na iOS przy przeładowaniu zgłosiła poprzednia sesja; w tym repo tego nie sprawdzałam.                                                                                                          | WEAK (kierunek jasny, forma otwarta)                |

## Narrowing Signals

- „Dziecko samo” + „przedszkolak, nie czyta” + „sprawdzam ja”: ekran musi przejąć rolę rodzica przy sprawdzaniu i działać bez słów. To przesuwa środek ciężkości z „wstawiania” na „sprawdzanie”.
- „Spowalnia rysowanie kształtów”: wartość ekranu to usunięcie kosztu wstawienia na kartach, które nie ćwiczą ręki. To jest kryterium wyboru kolejnych kart.
- „Sudoku, bo wydaje się najprostsze”: wybór się broni, ale z powodu 3, nie z powodu techniki.
- „Błąd na końcu”: pomoc „pokazuj powtórki” to informacja w trakcie, więc odpada z pierwszego kawałka.
- „Jak poszło”: licznik rozwiązanych kart nie jest tym, czego rodzic chce. Chce wyniku sprawdzenia.

## Cross-System Convention

Nie z tego repo, tylko z wiedzy ogólnej, niezweryfikowane: aplikacje dla przedszkolaków zwykle obchodzą się bez tekstu (ikony, głos, nagroda bez słów) i często podpowiadają od razu. Użytkowniczka świadomie wybiera sprawdzenie na końcu, bo tak wygląda dziś jej rytuał z kartką. Makieta powinna sprawdzić, czy dziecko to wytrzymuje (punkt 4 niżej). W repo nie ma wcześniejszych prób kart na ekranie: „na ekranie” występuje tylko przy „Pokaż rozwiązanie” dla rodzica.

## Reframed (or Confirmed) Problem Statement

> **Do zaplanowania jest**: przedszkolak, który nie czyta, rozwiązuje sam, na urządzeniu rodzica, kartę ćwiczącą logikę. Wstawienie odpowiedzi nie kosztuje go rysowania, a karta bez słów przejmuje sprawdzanie, które dziś robi rodzic. Rodzic potem widzi, jak poszło.

Ujęcie wyjściowe trzyma się w głównym kierunku: sudoku, ekran i sprawdzenie na końcu. Zmienia się powód i ciężar. Ekran to nie „karta bez drukarki”, tylko zdjęcie kosztu rysowania i zastępstwo rodzica przy sprawdzaniu. Z tego wynikają trzy rzeczy:

- Kolejne interaktywne karty wybiera się po kryterium „wstawienie na papierze jest kosztem, a nie ćwiczoną umiejętnością”, a nie po łatwości technicznej.
- Ekran rozwiązanej karty musi coś powiedzieć rodzicowi.
- PRD dostaje drugiego użytkownika: dziecko na urządzeniu rodzica.

## Wspólne decyzje dla kart na ekranie

**1. Gdzie się wchodzi.** Z ramy wynika, że rodzic ustawia (profil, rozmiar, poziom) i podaje urządzenie. To pasuje do przycisku na stronie karty, obok Drukuj, z widokiem bez paska ustawień. Tryb na stronie głównej wymagałby, żeby nieczytające dziecko samo wybrało kartę i profil, a okno wyboru profilu otwiera się samo przy 2+ profilach (`useChildProfileVisit.ts:54`). Kierunek: wejście z karty. **Otwarte:** co dziecko może zrobić po rozwiązaniu bez rodzica (nowa karta tego samego poziomu? ile razy?) i jak nie wyjdzie przypadkiem (Wstecz, gest, odświeżenie).

**2. Kiedy i jak błąd.** **Rozstrzygnięte (użytkowniczka):** błąd dopiero na końcu, w trakcie nic nie jest „złe”, a „pokazuj powtórki” odpada z pierwszego kawałka. **Otwarte:**

- Jak dziecko, które nie czyta, uruchamia sprawdzenie (ikona, sama pełna plansza?).
- Co widzi po złym sprawdzeniu. Na 4×4 oznaczenie złego pola prawie zdradza odpowiedź; czy to w porządku?
- Jak postać chwali bez słów.

**3. Co zapisujemy.** **Rozstrzygnięte kierunkowo:** rodzic chce wiedzieć, jak poszło, a nie tylko ile kart. **Otwarte:**

- Czy wystarczy ekran końcowy, który dziecko pokazuje rodzicowi, czy wynik ma przetrwać zamknięcie (na profil i rodzaj karty).
- Czy chronimy trwającą grę przed przeładowaniem na iOS. Obie rzeczy kolidują z NFR „karty nie są przechowywane” i wymagają decyzji w PRD.
- Licznik rozwiązanych kart: niewybrany, poza pierwszym kawałkiem.

**Odłożone:** głos postaci czytający polecenie. Użytkowniczka uznała go za ciekawy kierunek, ale nie za warunek, bo dziecko zna sudoku. Przed planowaniem trzeba sprawdzić, czy synteza mowy w przeglądarce nie wysyła tekstu poza urządzenie (niezweryfikowane).

## Do sprawdzenia na klikalnej makiecie z dzieckiem

1. Czy dziecko samo, bez słów, rozumie wstawianie: wybór kształtu w palecie, stuknięcie w pole, poprawienie pola.
2. Czy dziecko rozpoznaje, kiedy skończyło, i potrafi uruchomić sprawdzenie bez czytania.
3. Co robi dziecko po złym sprawdzeniu: poprawia, zgaduje każde pole po kolei czy rezygnuje. Czy na 4×4 oznaczenie złego pola zamienia zadanie w zgadywanie.
4. Czy czekanie na koniec z informacją o błędzie dziecko wytrzymuje, czy się zniechęca.
5. Na jakim rozmiarze (4×4, 6×6) gra na ekranie jest dla przedszkolaka wyraźnie szybsza niż papier, czyli gdzie naprawdę jest zysk.
6. Czy pole i paleta są dość duże dla palca przedszkolaka na telefonie i czy dziecko nie trafia w sąsiednie pole.
7. Czy dziecko przypadkiem wychodzi z gry (Wstecz, gest, przewinięcie strony) i czy wraca bez rodzica.
8. Co dziecko robi po pochwale: przynosi telefon rodzicowi, chce kolejną kartę czy wychodzi. To rozstrzyga decyzję 1 (po rozwiązaniu) i 3 (ekran wyniku dla rodzica).
9. Rodzic, czyli użytkowniczka: czy z ekranu końcowego wie, jak poszło, bez dopytywania dziecka.

## Makieta (2026-11-29)

Klikalna makieta: `mockup.mts` w tym folderze generuje `public/mockup-sudoku.html` (na stagingu `/mockup-sudoku.html`). To samodzielna strona z prawdziwymi planszami generatora (40 × 4×4, 40 × 6×6 łatwy, 30 × 9×9 łatwy), kształtami, kredkami i postaciami. Nie ma frameworka ani skryptów z zewnątrz. Ustawienia, trwająca gra i wyniki są tylko w `localStorage` urządzenia (`printo-kids:mockup-sudoku`). Strona jest tymczasowa, jak `public/print-probe.html`: **usunąć przed wydaniem na `prod`**.

**Wersja 1** (PR drpc1/printo-kids#528) przełączała sposób wstawiania, sprawdzania i to, co widać po błędzie. Użytkowniczka przetestowała ją sama na iPhonie i komputerze, bez dziecka (2026-11-29), i ustaliła:

- **Postać w trakcie gry** na komputerze wygląda głupio i nie wiadomo, po co jest; na telefonie trochę lepiej. Wersja 2 pokazuje ją domyślnie tylko przy pochwale.
- **Sprawdzanie** tylko przyciskiem ✓ (wariant „samo” odpadł).
- **Wstawianie** na oba sposoby naraz, bez wyboru: kształt, potem pola („stempel”) albo pole, potem kształt.
- **Wykorzystany kształt szarzeje** w palecie, gdy na planszy jest go już tyle, ile ma rząd. Od wersji 3 (test z dzieckiem na poziomie łatwym, 2026-12-01) nie da się go wybrać: przycisk jest nieaktywny, a aktywny stempel wykorzystanego kształtu wyłącza się sam.
- **Kolory** zostają opcją, domyślnie wyłączone, jak na karcie do druku.
- **Po złym sprawdzeniu:** bez zdania, więc rozstrzyga test z dzieckiem.

**Wersja 2** — ekran startowy (dla rodzica) przełącza tylko to, co rozstrzyga test z dzieckiem:

| Ustawienie          | Warianty                                                                       | Punkt listy |
| ------------------- | ------------------------------------------------------------------------------ | ----------- |
| Kiedy widać postać  | tylko przy pochwale (wskakuje na planszę i podskakuje) / cały czas nad planszą | 8           |
| Po złym sprawdzeniu | przerywana ramka na złych polach / tylko trzęsienie planszy                    | 3, 4        |
| Kolory, plansza     | czarne kontury albo kredki; 4×4, 6×6 łatwy, 9×9 łatwy; 5 postaci albo Brak     | 5, 6        |

Wstawianie łączy oba sposoby. Kształt wybrany bez zaznaczonego pola staje się „stemplem”: stuknięcie w pole go wstawia, a stuknięcie tym samym kształtem czyści pole. Ponowne stuknięcie w kształt wyłącza stempel. Bez stempla stuknięcie w pole je zaznacza, a kształt z palety trafia do zaznaczonego pola. Gumka działa tak samo.

W grze nie ma tekstu. Pola podane są szare, a pola dziecka białe. Gumka jest na końcu palety, a ✓ pod paletą, aktywny przy pełnej planszy. Po rozwiązaniu lecą gwiazdki, a zamiast ✓ pojawia się strzałka „nowa plansza”. Kółko w lewym górnym rogu otwiera po przytrzymaniu (ok. 1 s) ekran „Jak poszło”, który pokazuje:

- czas, wstawienia i poprawki,
- stuknięcia w podane pola,
- każde sprawdzenie z liczbą złych pól,
- planszę z pierwszego złego sprawdzenia,
- historię plansz na urządzeniu.

Przeładowanie strony wznawia grę. Na komputerze działają strzałki, cyfry 1–n (wstawiają kształt w pole pod kursorem), Backspace, spacja i Enter. Dane wersji 1 na urządzeniu przepadają przy pierwszym wejściu.

Jak testować: arkusz `mockup-notes.md` w tym folderze.

Sprawdzone w przeglądarce w aplikacji (Chromium, widok 375×812, 1024×768 i 1280×800):

- **Wersja 1:** oba tryby wstawiania, gumka, złe sprawdzenie z ramką, rozwiązanie, „Jak poszło”, sprawdzanie samo, klawiatura.
- **Wersja 2:** połączone wstawianie, szarzenie, licznik stuknięć w podane pola, pochwała z postacią, wznowienie po przeładowaniu, brak błędów w konsoli.

iPhone (Safari) i komputer sprawdziła użytkowniczka na wersji 1. Tablet z Androidem i dziecko jeszcze nie.

## Confidence

**MEDIUM.** Kod i PRD dają mocne dowody (hipotezy 1–5), a odpowiedzi użytkowniczki były rozstrzygające. Zachowanie przedszkolaka grającego samemu nie jest jednak sprawdzone: to jest test z makietą (lista wyżej), który poprzedza PRD i `/10x-plan`.

## What Changes for /10x-plan

Plan nie dotyczy „sudoku na ekranie zamiast druku”. Dotyczy karty, którą nieczytający przedszkolak rozwiązuje sam, z wstawianiem bez rysowania, sprawdzeniem bez słów na końcu i wynikiem, który rodzic potem widzi. Przed planem PRD potrzebuje:

- drugiego użytkownika (dziecko na urządzeniu rodzica),
- wyjątku od „karty nie są przechowywane” albo jawnej decyzji, że nic nie zostaje,
- kryterium wyboru kolejnych kart na ekran.

## References

- PRD: `context/foundation/prd.md` — Vision, User & Persona, Access Control, Non-Goals, NFR (przechowywanie kart), Business Logic „Karta sudoku”.
- Kod: `src/lib/sudoku/generate.ts:18-28` (`SudokuCard`), `src/lib/sudoku/levels.ts:27-41` (puste pola), `src/lib/sudoku/shape-list.ts` (ramka „Użyj:”), `src/lib/cards.ts:142` (umiejętność sudoku), `src/hooks/useChildProfileVisit.ts:54` (`waitingForChild`), `src/components/SudokuGenerator.tsx`.
- Wcześniejsze próby: brak (`context/changes`, `context/archive`, historia commitów).
