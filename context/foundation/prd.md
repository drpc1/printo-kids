---
project: PrintoKids
version: 9
status: draft
created: 2026-09-18
context_type: greenfield
product_type: web-app
target_scale:
  users: small
timeline_budget:
  mvp_weeks: 6
  hard_deadline: null
  after_hours_only: true
---

## Vision & Problem Statement

Rodzic przedszkolaka ściągnął już wszystkie darmowe labirynty z internetu, które odpowiadały skalą trudności, a dziecku wciąż mało. Inne karty, które znajduje, są za łatwe albo za trudne; dalsze szukanie i ściąganie z wielu stron nie daje nowej karty na właściwym poziomie.

Brakuje sposobu na wygenerowanie nowej karty na właściwym poziomie, gdy skończy się dopasowana gotowa biblioteka. Osobny wgląd — czemu gotowe paczki tego nie rozwiązują poza skończoną biblioteką — nie został jeszcze ustalony.

# TODO: insight — see Open Questions

## User & Persona

Primary persona: rodzic dziecka w wieku przedszkolnym, w tym twórca produktu. Sięga po produkt, gdy dziecko chce kolejną kartę, a dopasowany darmowy zestaw labiryntów jest już wyczerpany.

### Secondary persona

Wielu rodziców / opiekunów — kierunek produktu, nie warunek pierwszej wersji.

### Dziecko na urządzeniu rodzica

Dodane 2026-11-29 (M-8; framing `context/changes/interactive-cards-sudoku/frame.md`). Przedszkolak, który zwykle nie czyta, rozwiązuje sam kartę na telefonie, tablecie albo komputerze rodzica. Nie ma konta i nie wybiera niczego poza zadaniem: rodzaj karty, poziom i profil ustawia rodzic, a potem podaje urządzenie. Na papierze kartę sprawdza rodzic; na ekranie robi to karta, bez słów. Rodzic dalej jest tym, kto korzysta z aplikacji poza widokiem gry.

## Success Criteria

### Primary

- Rodzic może ręcznie wybrać poziom, wygenerować rozwiązywalny labirynt, zobaczyć jego podgląd i wydrukować go jako jedną stronę A4.

### Secondary

- Rodzic może wybrać ulubioną postać dziecka, która pojawia się na każdej karcie.
- Rodzic może wybrać dowolną postać z katalogu trzydziestu dziewięciu postaci: jedenastu stałych, dwóch świątecznych widocznych na liście 1.12–6.01, trzech zimowych widocznych 1.12–29.02, ośmiu wiosennych, letnich i jesiennych widocznych w swojej porze i piętnastu postaci wydarzeń specjalnych widocznych 14 dni przed okazją i 1 dzień po niej (GitHub 513) (GitHub 370, 512, 513; S-54).
- Rodzic może na telefonie wygenerować kartę i wydrukować ją jako jedną stronę A4.
- Rodzic może wybrać rodzaj karty w katalogu z miniaturami na stronie głównej i wejść na stronę generatora tego rodzaju.
- Rodzic może zawęzić katalog do kart, które ćwiczą wybraną umiejętność (Czas i pieniądze, Liczby, Logika, Rysowanie, Spostrzegawczość); każda miniatura pokazuje umiejętności karty jako małe tagi w rogu (2026-11-22, S-43).
- Rodzic może wygenerować kartę symetrii, na której dziecko dorysowuje drugą połowę obiektu (np. rakiety, robota, truskawki) na kratce, zobaczyć jej podgląd i wydrukować ją jako jedną stronę A4, także z telefonu.
- Rodzic może wybrać poziom karty symetrii (rozmiar kratki, katalog obiektów, podpowiedź).
- Rodzic może niezależnie od poziomu włączyć kolory na karcie symetrii; kratki wzoru drukują się w prawdziwych kolorach kredek, bez liter i bez legendy; domyślnie obiekt jest czarną sylwetką.
- Rodzic wybiera poziom każdej karty bez nazw wieku: karty z trzema poziomami mają łatwy / średni / trudny, karty z większą liczbą poziomów numery (Poziom 1, 2, 3…); każdy poziom ma krótki opis tego, co się zmienia.
- Profil dziecka sam pamięta ustawienia każdego rodzaju karty (poziom, kolory, kategorię i inne ustawienia z paska) i pokazuje je w katalogu; ulubioną postać rodzic zmienia jawnie.
- Na każdej karcie wybrana postać w kolorze stoi przy poleceniu i „mówi” je dziecku.
- Rodzic rozumie, co pamięta profil i co zmienia poziom, z krótkich podpowiedzi w miejscu, w którym coś wybiera, bez samouczka.
- Rodzic może wygenerować kartę sekwencji, na której dziecko uzupełnia brakujące elementy ciągu liczb i kształtów, zobaczyć jej podgląd i wydrukować ją jako jedną stronę A4, także z telefonu.
- Rodzic może wybrać poziom karty sekwencji (Poziom 1–4).
- Rodzic może wygenerować kartę sudoku 4×4, 6×6 albo 9×9 z prostymi kształtami do narysowania albo z cyframi, zobaczyć jej podgląd i wydrukować ją jako jedną stronę A4, także z telefonu.
- Rodzic może wybrać rozmiar sudoku i jego poziom (łatwy, średni, trudny), a przy kształtach włączyć kolory.
- Rodzic może wygenerować nonogram, w którym po zamalowaniu kratek według liczb pojawia się obiekt z katalogu szablonów (np. rakieta, robot, truskawka), zobaczyć jego podgląd i wydrukować go jako jedną stronę A4, także z telefonu.
- Rodzic może wybrać poziom nonogramu (łatwy, średni, trudny); łatwy to prosty wariant dla przedszkolaków, w którym każdy rząd jest opisany znaczkami.
- Rodzic może wygenerować kartę dyktanda graficznego, na której dziecko rysuje po liniach kratki według strzałek i odkrywa obrys obiektu z katalogu szablonów, zobaczyć jej podgląd i wydrukować ją jako jedną stronę A4, także z telefonu.
- Rodzic może wybrać poziom dyktanda graficznego (łatwy, średni, trudny).
- Rodzic dostaje na karcie symetrii, nonogramie i dyktandzie więcej różnych obiektów niż rakieta, robot i truskawka, pogrupowanych w kategorie.
- Rodzic może wybrać na karcie symetrii, nonogramie i dyktandzie jedną kategorię obiektów (np. Zwierzęta) albo „Wszystkie”.
- Rodzic może wygenerować kartę „Kto ma więcej”, na której dziecko porównuje wartość dwóch kupek monet i banknotów (w złotych, euro, dolarach albo funtach, bez groszy, centów i pensów) i wpisuje między nimi „<”, „>” albo „=”, zobaczyć jej podgląd i wydrukować ją jako jedną stronę A4, także z telefonu.
- Rodzic może wygenerować kartę „Który nie pasuje”, na której dziecko zakreśla w każdym rzędzie obrazek łamiący jawną regułę (kształt, kolor, rozmiar, liczba albo kategoria obiektu).
- Rodzic może wygenerować kartę „Skopiuj obrazek”, na której dziecko przerysowuje sylwetkę obiektu z katalogu szablonów albo niesymetryczny kształt z katalogu dyktanda (domyślnie czarną, po włączeniu kolorów w kolorach kredek) z jednej kratki do pustej obok (kształty od 2026-11-21, S-55).
- Rodzic może wygenerować kartę szlaczków, na której dziecko prowadzi ołówek po kropkach albo kontynuuje pokazany wzór.
- Rodzic wybiera poziom każdej z czterech nowych kart bez nazw wieku, a profil sam pamięta ustawienia ich paska; na każdej stoi postać przy poleceniu.
- Rodzic może wygenerować krzyżówkę matematyczną, w której działania „a ○ b = c” krzyżują się we wspólnych liczbach, a dziecko uzupełnia puste pola, zobaczyć jej podgląd i wydrukować ją jako jedną stronę A4, także z telefonu (2026-11-13, S-40).
- Rodzic może wybrać poziom krzyżówki matematycznej (Poziom 1–7: od dodawania do 10 po cztery działania do 100); profil sam pamięta poziom (2026-11-13, S-40).
- Rodzic może wygenerować kartę „Zegar”, na której dziecko odczytuje godzinę z tarczy ze wskazówkami, dorysowuje wskazówki do podanej godziny albo łączy tarczę z zegarem cyfrowym, zobaczyć jej podgląd i wydrukować ją jako jedną stronę A4, także z telefonu (2026-11-15).
- Rodzic może wybrać poziom karty „Zegar” (Poziom 1–5: od pełnych godzin po co minutę), tryb i zapis 24-godzinny; profil sam pamięta pasek (2026-11-15).
- Rodzic może wygenerować kartę kodowania, na której dziecko zapisuje strzałkami jedyną najkrótszą drogę postaci do mety na kratce z przeszkodami albo idzie za podanymi strzałkami i zakreśla obrazek, na którym skończyło, zobaczyć jej podgląd i wydrukować ją jako jedną stronę A4, także z telefonu (2026-11-17, S-42).
- Rodzic może wybrać poziom karty kodowania (Poziom 1–4: od kratki 5×5 po 10×10) i tryb (Zapisz, Wykonaj); profil sam pamięta pasek (2026-11-17, S-42).
- Rodzic może wygenerować kartę „Od najmniejszego”, na której dziecko porządkuje w każdym rzędzie ten sam obrazek w kilku wielkościach od najmniejszego do największego, wpisując pod nim cyfrę albo rysując kropki, zobaczyć jej podgląd i wydrukować ją jako jedną stronę A4, także z telefonu (2026-11-18, S-48).
- Rodzic może wybrać poziom karty „Od najmniejszego” (łatwy, średni, trudny: 3, 4 albo 5 obrazków w rzędzie i coraz mniejsza różnica wielkości) i włączyć kolory; profil sam pamięta pasek (2026-11-18, S-48).
- Rodzic może wygenerować „Labirynt liczbowy”: kratkę wypełnioną liczbami, na której dziecko rysuje drogę od startu do mety po kolejnych liczbach, omijając liczby-pułapki; zobaczyć jej podgląd i wydrukować ją jako jedną stronę A4, także z telefonu (2026-11-20, S-49).
- Rodzic może wybrać poziom „Labiryntu liczbowego” (Poziom 1–6: od liczb 1–15 na kratce 5×5 po liczenie co 5 do 200); profil sam pamięta poziom (2026-11-20, S-49).
- Rodzic może wygenerować kartę „Cienie”, na której dziecko łączy kreską kolorowe obrazki z ich czarnymi cieniami ustawionymi w innej kolejności, zobaczyć jej podgląd i wydrukować ją jako jedną stronę A4, także z telefonu (2026-11-20, S-47).
- Rodzic może wybrać poziom karty „Cienie” (Poziom 1–4: od zupełnie różnych rzeczy przez warianty jednej rzeczy różniące się szczegółem po jedną rzecz w różnych pozach); profil sam pamięta poziom (2026-11-20, S-47; Poziom 4 z pozami 2026-11-22, GitHub 452).
- Rodzic może wygenerować kartę „Policz”, na której dziecko liczy obrazki i pokazuje wynik kropkami, zakreśloną albo wpisaną liczbą, zobaczyć jej podgląd i wydrukować ją jako jedną stronę A4, także z telefonu.
- Rodzic może wybrać poziom karty „Policz” (Poziom 1–4: do 5, do 10, do 10 z wymieszanymi rodzajami, do 20 z wymieszanymi rodzajami), na Poziomach 1–2 sposób odpowiedzi, i włączyć kolory; profil sam pamięta pasek.
- Rodzic może wygenerować kartę „Sklepik”, na której dziecko łączy kreską cenę każdego towaru z kupką pieniędzy, która jest dokładnie tyle warta, zobaczyć jej podgląd i wydrukować ją jako jedną stronę A4, także z telefonu.
- Rodzic może wybrać poziom karty „Sklepik” (Poziom 1–4: ceny do 5 bez dodawania, do 10, do 20 i do 50) i walutę oraz włączyć kolory; profil sam pamięta pasek.
- Rodzic może wygenerować kartę „Brakujący element”, na której w każdym obrazku brakuje kwadratowego kawałka, a dziecko zakreśla pasujący spośród czterech, zobaczyć jej podgląd i wydrukować ją jako jedną stronę A4, także z telefonu.
- Rodzic może wybrać poziom karty „Brakujący element” (łatwy: brakuje części, którą dziecko umie nazwać; średni: dowolnego miejsca; trudny: mniejszego kawałka); profil sam pamięta poziom.
- Rodzic może dać dziecku sudoku do rozwiązania na ekranie telefonu, tabletu albo komputera, bez drukowania: dziecko wstawia kształty albo cyfry stuknięciem, bez rysowania, sprawdza planszę przyciskiem ✓, a za dobre rozwiązanie chwali je postać (2026-11-29, M-8).
- Rodzic może dać dziecku na ekranie także karty „Kto ma więcej”, „Który nie pasuje”, „Od najmniejszego”, Sekwencje i „Cienie”: dziecko odpowiada stuknięciem (znak, obrazek, symbol z palety, połączenie kropek) albo przeciągnięciem obrazków w rzędzie („Od najmniejszego”), sprawdza kartę przyciskiem ✓, a za dobre rozwiązanie chwali je postać (2026-12-02, M-8; US-44–US-48).
- Rodzic widzi w katalogu, które karty dziecko rozwiąże na ekranie, po tagu „Interaktywna” na miniaturze i może zawęzić katalog przełącznikiem „Interaktywne karty”, razem z wybraną umiejętnością (2026-12-02, M-8; przełącznik zamiast chipa 2026-12-05).

### Guardrails

- Drukowanie nie wymaga utworzenia profilu dziecka.
- Wygenerowanie labiryntu trwa nie dłużej niż 5 sekund.
- Na telefonie przyciski generowania i drukowania nie zasłaniają się nawzajem.
- Na telefonie labirynt mieści się na jednej stronie A4 w szerokości i w długości.

## User Stories

### US-01: Rodzic generuje labirynt do wydruku

- **Given** rodzic może wybrać postać i poziom trudności labiryntu
- **When** wybierze te parametry i uruchomi generowanie
- **Then** otrzymuje gotowy do wydruku labirynt A4 o wybranym poziomie trudności; na Poziomie 6 wybrana postać stoi nad narożnym startem, lewą krawędzią równo z lewą krawędzią labiryntu, a pas nad znakiem równa się pasowi pod „Meta”; Poziomy 1–5 zostają ze znakiem na środku wejścia

#### Acceptance Criteria

- Labirynt zajmuje większą część strony A4.
- Labirynt nie przekracza wąskich marginesów strony.
- Istnieje dokładnie jedna prawidłowa ścieżka prowadząca od startu do mety.
- Na Poziomach 1–5 przy starcie znajduje się wybrana postać, na środku wejścia. Na Poziomie 6 wybrana postać stoi nad narożnym startem, lewą krawędzią równo z lewą krawędzią labiryntu, a pas nad znakiem równa się pasowi pod „Meta”.
- W Kwadratach na Poziomach 1–5 start jest na środku górnej krawędzi, a napis „Meta” stoi pod wyjściem w losowej kolumnie dolnej krawędzi, co najmniej 2 kolumny od środka (decyzja 2026-10-30, GitHub 114). Poziom 6 Kwadratów ma start i metę w narożnikach. Start i metę pozostałych kształtów opisuje Business Logic „Kształty labiryntu” (US-59). Napis startu albo mety, któremu na środku kolumny zostałoby do marginesu mniej niż 3 mm, stoi równo z zewnętrzną krawędzią labiryntu (decyzja 2026-12-24, GitHub 700).
- Każdy poziom ma inną szerokość alejki. Karta jest najlepszą z kilku wylosowanych według liczby głębokich odnóg przy drodze i drogi, która nie trzyma się środka kartki.

### US-02: Rodzic wskazuje własny obrazek, który zostaje w przeglądarce i staje przy starcie

- **Given** rodzic ma własny plik obrazka, na przykład zdjęcie dziecka
- **When** wskaże ten plik przed generowaniem labiryntu
- **Then** obrazek staje przy starcie na karcie, a plik zostaje w przeglądarce i nie jest wysyłany na serwer

#### Acceptance Criteria

- Rodzic wskazuje własny obrazek, który zostaje w przeglądarce i staje przy starcie.
- Plik nie trafia na serwer, także na czas generowania.
- Po złożeniu karty usługa nie przechowuje kopii pliku.

### US-03: Pełny katalog postaci przy karcie i przy profilu

- **Given** rodzic wybiera postać do karty, tworzy profil dziecka albo zapisuje ulubioną postać istniejącego profilu
- **When** otwiera listę postaci
- **Then** widzi cały dostarczony katalog i może wskazać dowolną postać; przy niższej rozdzielczości pełna lista zostaje widoczna

#### Acceptance Criteria

- Katalog to trzydzieści dziewięć postaci: jedenaście stałych (Samochodzik, Rakieta, Dinozaur, Jednorożec, Kot, Pies, Robot, Smok, Strażak, Syrenka i Wróżka), dwie świąteczne (Mikołaj, Renifer), trzy zimowe (Bałwanek, Pingwin, Niedźwiedź polarny) i osiem wiosennych, letnich i jesiennych (wiosna: Bocian, Motyl, Pszczółka; lato: Biedronka, Krab; jesień: Jeż, Lis, Wiewiórka; najwyżej trzy na porę) i piętnaście postaci wydarzeń specjalnych (niżej). Wiersz „Brak” (bez postaci) zostaje. Świąteczne postacie są na liście wyboru tylko od 1.12 do 6.01, a zimowe od 1.12 do 29.02 (w roku nieprzestępnym do 28.02), wiosenne od 1.03 do 31.05, letnie od 1.06 do 31.08 i jesienne od 1.09 do 30.11 (okna kalendarzowe, decyzja 2026-11-29, GitHub 512; pszczółka ma okno wiosny, bez osobnego okna na Dzień Pszczół); lista idzie w kolejności: „Brak”, potem wszystkie postacie z oknem dat (pory roku, święta i wydarzenia specjalne) alfabetycznie w języku strony, jedna kreska, potem postacie stałe alfabetycznie w języku strony, a „Własny obrazek” na końcu (decyzja 2026-12-23, GitHub 700); z oknami pór roku i zimy każdy dzień roku ma co najmniej trzy postacie sezonowe, więc lista zawsze ma jedną kreskę. Postacie wydarzeń specjalnych (decyzja 2026-11-29, GitHub 513) są na liście od 14 dni przed okazją do 1 dnia po niej, w grupie postaci z oknem dat; na okazję najwyżej trzy postacie: Dzień Babci i Dziadka (21–22.01): Babcia, Dziadek, 7.01–23.01; Walentynki (14.02): Miś, Amorek, 31.01–15.02; Wielkanoc (22.03–25.04): Zajączek, Kurczaczek, okno stałe 8.03–30.04, bez liczenia daty Wielkanocy; Dzień Mamy (26.05): Mama, 12.05–27.05; Dzień Dziecka (1.06): Miś z balonem, 18.05–2.06; Dzień Taty (23.06): Tata, 9.06–24.06; Pierwszy dzwonek (1.09): Sowa, Chłopiec z plecakiem, Dziewczynka z plecakiem, 15.08–7.09; Dynioween (31.10): Duszek, Nietoperz, Pająk na nitce, 17.10–1.11; Dzień Pluszowego Misia (25.11): ten sam Miś, 11.11–26.11, więc Miś ma dwa okna. Karnawał (arlekin) jest poza zakresem, bo nie ma rysunku. Bałwanek przeszedł z okna świątecznego do zimowego (decyzja 2026-11-23, S-54), a święta zaczynają się 1.12, nie 15.11 (decyzja 2026-11-29), więc 15–30.11 lista ma tylko postacie jesieni. Zapisana ulubiona albo ostatnio użyta postać sezonowa zostaje poza oknem: jej wiersz jest na liście zaznaczony, a karta ją pokazuje (decyzja 2026-11-15, GitHub 370).
- Ta sama lista jest przy pasku „Postać” na stronie każdej karty, przy tworzeniu profilu i przy zapisie ulubionej postaci.
- Wygląd dodawania profilu i zapisu ulubionej postaci może się zmienić, żeby zmieścić pełną listę.
- Przy niższej rozdzielczości pełna lista jest widoczna, a nie ucięta.
- Ostatnio użyta postać i ulubiona postać profilu mogą być dowolną postacią z katalogu.
- Ulubiona postać profilu może być własnym obrazkiem rodzica po „Zapisz”, a postać z katalogu nadal może być ulubioną.
- Pasek nadal pokazuje wybraną postać. Na Poziomie 6 labiryntu wybrana postać stoi nad narożnym startem, lewą krawędzią równo z lewą krawędzią labiryntu, a pas nad znakiem równa się pasowi pod „Meta”; Poziomy 1–5 zostają ze znakiem na środku wejścia.
- Przy aktywnym profilu zmiana postaci na pasku dotyczy tylko bieżącej wizyty na stronie karty i nie zmienia ulubionej; rodzic może ją zapisać jako ulubioną jednym wyborem pod listą (US-08).

### US-04: Rodzic korzysta ze strony na telefonie

- **Given** rodzic otwiera stronę na telefonie
- **When** generuje labirynt i uruchamia druk
- **Then** przyciski Generuj i Drukuj nie nachodzą na siebie, a labirynt mieści się na jednej stronie A4 i na szerokość, i na długość

#### Acceptance Criteria

- Generuj i Drukuj są osobno klikalne; jeden nie zasłania drugiego.
- Labirynt nie wychodzi poza jedną stronę A4 ani w szerokości, ani w długości, i zachowuje margines co najmniej 10 mm. Margines dotyczy ścian i ramki labiryntu; znak postaci przy starcie może wejść w ten pas.
- Podgląd karty przed drukiem zostaje na telefonie.
- Profil, wybór postaci i nagłówek zostają używalne i nie zasłaniają karty ani przycisków.
- Druk nadal nie wymaga profilu dziecka.
- Desktopowe Chrome, Edge, Brave, Firefox i Safari zostają w zakresie. Telefon dochodzi, a nie je zastępuje. Na iOS Chrome i Brave używają silnika Safari (WebKit), więc ich układ odpowiada Safari, a druk sprawdza się w każdej z nich osobno.

### US-05: Rodzic wybiera rodzaj karty z katalogu

- **Given** rodzic otwiera stronę główną, na której jest katalog rodzajów kart
- **When** kliknie miniaturę wybranego rodzaju
- **Then** otwiera się strona generatora tego rodzaju; labirynt działa tak jak dotąd

#### Acceptance Criteria

- Strona główna to katalog: każdy rodzaj karty ma miniaturę pokazującą z grubsza, jak wygląda wygenerowana karta, i nazwę. Rodzic nie musi zgadywać po nazwie.
- Każdy rodzaj ma własną stronę z własnym adresem (labirynt: `/maze`, symetria: `/symmetry`). Kliknięcie miniatury otwiera ją.
- Katalog mieści co najmniej 10 rodzajów i jest czytelny na telefonie (miniatury w 2 kolumnach) i na komputerze. Od M-5 ma dziesięć: każda z czterech nowych kart (US-23, US-25, US-27, US-29) ma własną miniaturę pokazującą z grubsza, jak wygląda wygenerowana karta, i nazwę. Od M-6 ma dwanaście: dochodzą krzyżówka matematyczna (US-31) i zegar (US-33), każda z własną miniaturą (2026-11-16, S-41). W M-7 dochodzi karta kodowania (US-35) z własną miniaturą i adresem `/coding` (decyzja 2026-11-17, jak `/clock`).
- Na stronie generatora jest link „Wszystkie karty” z powrotem do katalogu.
- Strona generatora ma ten sam układ co dziś: profil w rogu, pasek ustawień, Generuj i Drukuj, karta A4 na dole. Pod kartą nic nie ma poza stopką z linkami „Jak to działa” i „Podziel się opinią” (US-22).
- Po wejściu z katalogu labirynt działa tak jak dotąd: przepływ, poziomy, postać, druk i margines są bez zmian względem US-01, US-03 i US-04.
- Wybrany profil dziecka zostaje po przejściu między katalogiem a stronami generatorów.
- Każda miniatura ma w prawym górnym rogu małe tagi z umiejętnościami karty (jeden albo dwa, jeden nad drugim, wyrównane do prawej, np. „Logika” i „Rysowanie”), tak samo opisane jak chipy; tagi nie dokładają wiersza pod nazwą (decyzja 2026-11-23). Nad miniaturami jest rząd chipów „Co dziś ćwiczymy?”: „Wszystkie” i pięć umiejętności, alfabetycznie. Wybiera się jeden; „Wszystkie” jest domyślne. Chip zostawia karty z tą umiejętnością, karta z dwiema pokazuje się pod obiema. Wybór nie jest zapamiętywany: każde wejście na stronę i powrót Wstecz zaczyna od „Wszystkie”. Na telefonie chipy zawijają się i nie zasłaniają nagłówka ani rogu profilu (decyzja 2026-11-22, S-43). Od 2026-12-02 (M-8) karta, którą dziecko rozwiązuje też na ekranie (US-43–US-48), ma na miniaturze dodatkowy tag „Interaktywna”: pierwszy w tej samej kolumnie w prawym górnym rogu, nad tagami umiejętności, w brązie motywu (kolor dodatkowy), z małą ikoną ekranu, więc nie wygląda jak tag umiejętności (decyzja 2026-12-22, GitHub 700). Pod rzędem chipów „Co dziś ćwiczymy?” stoi osobny przełącznik „Interaktywne karty”, domyślnie wyłączony, który zostawia tylko takie karty; działa razem z wybranym chipem umiejętności (np. „Logika” i „Interaktywne karty” pokazuje karty z logiką, które dziecko rozwiąże na ekranie). Chip „Interaktywne” z 2026-12-02 odpadł, bo jako jeden wybór wykluczał chipy umiejętności, a nie jest odpowiedzią na pytanie „Co dziś ćwiczymy?” (decyzja 2026-12-05). Przełącznik, jak chipy, nie jest zapamiętywany: każde wejście na stronę i powrót Wstecz zaczyna od „wyłączony”. Na telefonie nie zasłania nagłówka ani rogu profilu. Tag nie jest umiejętnością i nie zajmuje miejsca z limitu „jeden albo dwa” tagów umiejętności; karta zyskuje go dopiero, gdy jej wersja na ekranie jest wdrożona.
- Profil w rogu strony głównej jest klikalny tak samo jak na stronach generatorów: wybór, dodanie, edycja, usunięcie i „Bez profilu”; miniatury od razu pokazują zapamiętany poziom wybranego profilu. Okno profilu nie otwiera się samo, także gdy są co najmniej dwa profile i żaden nie jest wybrany (decyzja 2026-10-31, GitHub 234). Zdanie dotyczy katalogu; na stronie generatora, gdy są co najmniej dwa profile i żaden nie jest zapamiętany, okno wyboru profilu otwiera się celowo przy pierwszym wejściu (`openingVisit`).
- Przy wybranym profilu miniatura karty, której profil już używał, pokazuje zapamiętany poziom (np. „poz. 4”, „średni”); karta, której profil jeszcze nie używał, nie ma plakietki (US-08; decyzja 2026-10-27).
- Druk nadal nie wymaga profilu dziecka.
- Pasek „Postać” jest na stronie każdego rodzaju karty. Na labiryncie postać stoi przy starcie, na pozostałych kartach przy poleceniu (US-21; decyzja 2026-10-26, wcześniej pasek był tylko przy labiryncie).
- Strony generatorów można zmieniać niezależnie od siebie: zmiana jednej nie zmienia drugiej.
- Strona „Jak to działa” (US-22) opisuje każdy rodzaj karty w dwóch–trzech zdaniach: co dziecko robi i co jest na kartce. Rodzaje są w kolejności katalogu (alfabetycznie), a każdy tytuł prowadzi do strony generatora. Opis rodzaju żyje przy jego definicji w kodzie (`CARD_KINDS`), żeby nowy rodzaj dostawał go tam, gdzie powstaje; strona główna zostaje bez opisów (decyzja 2026-10-31, GitHub 233). Od S-53 (decyzja 2026-11-23) każdy rodzaj jest zwijanym wierszem z tytułem; po rozwinięciu widać opis, poziomy karty i link do generatora, żeby strona nie rosła z każdą kartą. Od 2026-11-24 strona ma trzy grupy z nagłówkami, w stałej kolejności: „Ustawienia i zasady” (postać i własny obrazek, poziomy, profil dziecka i ulubiona postać), „Karty” i „Dobrze wiedzieć” (pory roku i wydarzenia specjalne, twoje dane). Wszystkie wiersze, także zasad, są domyślnie zwinięte i wyglądają tak samo, a wewnątrz grupy idą alfabetycznie w języku strony. Od 2026-12-02 grupa „Ustawienia i zasady” ma też wiersz „Karty na ekranie”: który rodzic otwiera „Rozwiąż na ekranie”, co robi dziecko, które karty to mają (tag „Interaktywna” i przełącznik „Interaktywne karty”) i że gra niczego nie zapisuje; wiersz każdej takiej karty dodaje jedno zdanie o ekranie.

### US-06: Rodzic generuje kartę symetrii do druku

- **Given** rodzic otworzył z katalogu stronę „Symetria”
- **When** uruchomi generowanie
- **Then** otrzymuje gotową do wydruku kartę A4: połowa obiektu jest narysowana na kratce, druga połowa jest pusta, a dziecko ma ją dorysować jako odbicie

#### Acceptance Criteria

- Kratka jest oddzielona osią symetrii; wzór leży po jednej stronie osi, druga strona jest pusta.
- Odpowiedź jest jedna: odbicie wzoru względem osi. Aplikacja potrafi ją wyliczyć i sprawdzić.
- Wzór to połowa rozpoznawalnego obiektu z katalogu szablonów (np. rakieta, robot, truskawka, jabłko, motyl), a nie przypadkowa plama. Nad kratką jest jedno zdanie polecenia; przy nim stoi wybrana postać (US-21).
- Wzór nie jest pusty i nie jest już symetryczny w całości.
- Każde Generuj daje nowy wzór: inny obiekt albo inny wariant tego samego obiektu niż poprzednia karta.
- Karta zajmuje większą część strony A4, nie przekracza marginesu 10 mm (ściany i ramka kratki) i drukuje się jako jedna strona.
- Bez odpowiedzi na kartce. Domyślnie druk jest czarny; kolory, gdy rodzic je włączy, są prawdziwymi kolorami kratek (US-09).
- Te same warunki na telefonie co w US-04: Generuj i Drukuj nie nachodzą na siebie, karta mieści się na A4 w szerokości i w długości, podgląd zostaje. Przeglądarki jak w US-04, w tym Brave.

### US-07: Rodzic wybiera poziom karty symetrii

- **Given** rodzic jest na stronie „Symetria”
- **When** wybierze poziom (Poziom 1–4)
- **Then** karta ma kratkę, obiekty i podpowiedź zgodne z tym poziomem

#### Acceptance Criteria

- Poziom zmienia rozmiar kratki, katalog obiektów (Poziom 1 prostsze, Poziom 4 bogatsze) i podpowiedź (kilka kratek odpowiedzi już zamalowanych, bledszych niż wzór także bez kolorów). Reguły są w Business Logic.
- Poziom nie włącza kolorów; to osobne ustawienie rodzica (US-09).
- Każdy poziom mieści się na jednej stronie A4 z marginesem 10 mm.
- Poziom jest na pasku strony symetrii. Profil i ostatnie parametry pamiętają go same (US-08).

### US-08: Profil dziecka pamięta ustawienia każdej karty

> Wraca do zakresu 2026-10-26 w nowym kształcie: zamiast wieku, który ustawia poziomy, profil sam pamięta ustawienia każdego rodzaju karty. Wcześniejsze badanie (`context/changes/profile-age-and-levels/research.md`) opisuje dawny zapis; jego rekomendacje dotyczące wieku już nie obowiązują.

- **Given** rodzic ma profil dziecka albo wygenerował już kartę bez profilu
- **When** wróci na stronę karty, wybierze profil albo wejdzie na stronę innego rodzaju karty
- **Then** pasek ma ustawienia, które ten profil (albo urządzenie bez profilu) ostatnio wybrał dla tej karty, a ulubiona postać jest taka, jak zapisana w profilu

#### Acceptance Criteria

- Profil dziecka to imię i ulubiona postać. Tworzenie profilu pyta tylko o imię i postać, bez poziomów; nowy profil zaczyna od domyślnego poziomu labiryntu (Poziom 3) (decyzja 2026-10-27).
- Każdy rodzaj karty ma w profilu własne ustawienia: wszystko, co jest na pasku tej karty poza postacią i poza „Pokaż rozwiązanie” (tabela w Business Logic „Profil i zapamiętane ustawienia”). Nowe rodzaje kart dokładają swoje ustawienia w ten sam sposób.
- Ustawienia karty zmienia się wyłącznie na pasku tej karty. Przy aktywnym profilu każda zmiana zapisuje się w profilu od razu, bez przycisku „Zapisz”, i dotyczy tylko tej karty.
- Karta, której profil jeszcze nie używał, startuje z domyślnymi ustawieniami tej karty.
- Ulubiona postać zmienia się tylko jawnie: w oknie profilu albo wyborem „Ustaw jako ulubioną” pod listą postaci na pasku. Inna postać wybrana na pasku działa tylko do końca wizyty na tej stronie.
- Bez profilu ostatnio użyte ustawienia są pamiętane osobno dla każdego rodzaju karty, a ostatnio użyta postać jest wspólna dla wszystkich kart. Są widocznymi, edytowalnymi wartościami domyślnymi (FR-006).
- Okno profilu pokazuje imię, ulubioną postać, usuwanie profilu i podsumowanie ustawień kart tylko do odczytu („Labirynt: Poziom 4 · Nonogram: średni, Zwierzęta”); pozycja podsumowania prowadzi do strony tej karty. Wiersze mają tylko karty, na których profil coś wybrał (także labirynt dopiero po zapisaniu jego poziomu, więc nowy profil nie ma żadnego wiersza); pozostałe karty czekają w jednym wierszu „Domyślne (N)”, zwiniętym, a rozwiniętym od razu, gdy profil nie ma jeszcze żadnej wybranej karty, po rozwinięciu z linkiem do strony każdej z nich, a gdy profil używa wszystkich kart, tego wiersza nie ma, więc okno nie rośnie z liczbą kart (decyzja 2026-11-27, S-52; dane profilu bez zmian). Nazwy w podsumowaniu ustawień idą w obu grupach alfabetycznie w języku strony, a nowa karta wchodzi w swoje miejsce. Okno nie ma kontrolek poziomów.
- Katalog przy wybranym profilu pokazuje na miniaturach zapamiętany poziom (US-05).
- Zapisane wcześniej profile i ostatnie parametry nadal się wczytują: dawny poziom profilu i ostatnich parametrów zostaje poziomem labiryntu, dawna postać zostaje ulubioną postacią profilu i ostatnio użytą postacią.
- Dane zostają na urządzeniu.

### US-09: Rodzic włącza kolory na karcie symetrii

- **Given** rodzic jest na stronie „Symetria”
- **When** włączy kolory, niezależnie od wybranego poziomu
- **Then** kratki obiektu mają prawdziwe kolory, a dziecko dorysowuje odbicie i koloruje je kredkami według wzoru

#### Acceptance Criteria

- Kolory to osobny przełącznik na pasku strony symetrii, niezależny od poziomu. Domyślnie są wyłączone: obiekt jest czarną sylwetką.
- Kolor to prawdziwy kolor kratki, bez liter i bez legendy (decyzja 2026-10-23 po makiecie). Detale będące pustymi kratkami wewnątrz sylwetki (okno rakiety, oczy robota, pestki truskawki) też dostają kolor, chyba że szablon zostawia je białe (brzuch pingwina, kropki muchomora, paski babeczki; decyzja 2026-10-25 po makiecie katalogu). Na drukarce czarno-białej kolory schodzą do odcieni szarości.
- Odpowiedź nadal jest jedna: odbicie obiektu razem z kolorem każdej kratki.
- Przełączenie kolorów zostawia tę samą kartę; nie generuje nowej.
- Wyłączenie kolorów daje ten sam rodzaj obiektu jako czarną sylwetkę.
- Profil i ostatnie parametry pamiętają kolory tak jak poziom (US-08).

### US-10: Rodzic generuje kartę sekwencji do druku

- **Given** rodzic otworzył z katalogu stronę „Sekwencje”
- **When** uruchomi generowanie
- **Then** otrzymuje gotową do wydruku kartę A4 z kilkoma ciągami liczb i kształtów, w których brakuje jednego lub dwóch elementów; dziecko dopisuje lub dorysowuje je w pustych polach

#### Acceptance Criteria

- Karta ma kilka ciągów, jeden pod drugim. Każdy ciąg to rząd pól, w którym część pól jest wypełniona, a część pusta. Nad ciągami jest jedno zdanie polecenia.
- Elementy to proste kształty (koło, kwadrat, trójkąt, gwiazdka, serce, krzyżyk, ukośna strzałka, romb, księżyc, kropla; decyzja 2026-12-07, GitHub 555) i liczby. Ciąg może mieszać jedno i drugie, zgodnie z poziomem (US-11).
- Każdy ciąg ma dokładnie jedną odpowiedź: do pustego pola pasuje wyłącznie jedna reguła z jawnej listy reguł, a pole ma wtedy jedną wartość. Aplikacja potrafi ją wyliczyć i sprawdzić. Karta, w której do pustego pola pasują dwie reguły dające różne odpowiedzi, nie jest pokazana.
- Każde Generuj daje nową kartę: inne reguły albo inne elementy niż poprzednia karta.
- Karta zajmuje większą część strony A4, nie przekracza marginesu 10 mm i drukuje się jako jedna strona. Druk jest czarny i bez odpowiedzi na kartce; postać przy poleceniu drukuje się w kolorze (US-21).
- Te same warunki na telefonie co w US-04: Generuj i Drukuj nie nachodzą na siebie, karta mieści się na A4 w szerokości i w długości, podgląd zostaje. Przeglądarki jak w US-04, w tym Brave.
- Strona sekwencji ma pasek „Postać”; wybrana postać stoi przy poleceniu, a elementy ciągów nie używają postaci (US-21).

### US-11: Rodzic wybiera poziom karty sekwencji

- **Given** rodzic jest na stronie „Sekwencje”
- **When** wybierze poziom (Poziom 1–4)
- **Then** karta ma długość ciągów, rodzaj reguł i liczbę brakujących elementów zgodne z tym poziomem

#### Acceptance Criteria

- Poziom zmienia długość ciągu, rodzaj reguł (kształty, liczby, mieszane), liczbę ciągów i liczbę pustych pól. Reguły są w Business Logic.
- Każdy poziom mieści się na jednej stronie A4 z marginesem 10 mm.
- Poziom jest na pasku strony sekwencji. Profil i ostatnie parametry pamiętają go same (US-08).

### US-12: Rodzic generuje kartę sudoku do druku

- **Given** rodzic otworzył z katalogu stronę „Sudoku”
- **When** uruchomi generowanie
- **Then** otrzymuje gotową do wydruku kartę A4 z planszą sudoku 4×4 z prostymi kształtami; w każdym wierszu brakuje jednego kształtu, a dziecko dorysowuje go tak, by w każdym wierszu, w każdej kolumnie i w każdym kwadracie 2×2 każdy z czterech kształtów wystąpił raz

#### Acceptance Criteria

- Plansza 4×4 używa czterech kształtów wylosowanych z pięciu najprostszych: koło, kwadrat, trójkąt, serce, krzyżyk (decyzja 2026-10-24). Kształty są grubymi czarnymi konturami z pustym środkiem. Nad planszą jest zdanie polecenia. Pod planszą jest ramka o szerokości planszy z napisem „Użyj:” i samymi rysunkami figur tej karty (bez nazw), w kolejności katalogu, ta sama wielkość (13 mm) na każdym rozmiarze; odstęp ramki od planszy jest taki sam jak od polecenia do planszy (decyzja 2026-10-30, GitHub 174, po makiecie 9×9).
- W każdym wierszu jest dokładnie jedno puste pole; jego miejsce w wierszu jest losowe.
- Rozwiązanie jest dokładnie jedno: plansza ma jedno poprawne uzupełnienie, które aplikacja potrafi wyliczyć i sprawdzić. Plansza z więcej niż jednym uzupełnieniem nie jest pokazana.
- Każde Generuj daje nową planszę: inny układ albo inne kształty niż poprzednia karta.
- Karta zajmuje większą część strony A4, nie przekracza marginesu 10 mm i drukuje się jako jedna strona. Druk jest bez odpowiedzi na kartce.
- Te same warunki na telefonie co w US-04: Generuj i Drukuj nie nachodzą na siebie, karta mieści się na A4 w szerokości i w długości, podgląd zostaje. Przeglądarki jak w US-04, w tym Brave.
- Strona sudoku ma pasek „Postać”; wybrana postać stoi przy poleceniu (US-21). Pola planszy nie używają postaci z katalogu.

### US-13: Rodzic wybiera rozmiar i poziom sudoku

- **Given** rodzic jest na stronie „Sudoku”
- **When** wybierze rozmiar planszy (4×4, 6×6, 9×9) i poziom (łatwy, średni, trudny)
- **Then** plansza ma ten rozmiar, symbole zgodne z rozmiarem i liczbę pustych pól zgodną z poziomem

#### Acceptance Criteria

- Na pasku strony sudoku są dwa osobne wybory: „Rozmiar” i „Poziom”. Sudoku nie nazywa poziomów wiekiem (decyzja 2026-10-24).
- 4×4 ma jeden poziom: w każdym wierszu brakuje jednego pola (US-12). Pasek „Poziom” nie daje przy nim wyboru.
- 6×6 (prostokąty 2×3) ma trzy poziomy różniące się liczbą pustych pól. Symbole to sześć kształtów albo cyfry 1–6; wybiera je osobny przełącznik „Kształty / Cyfry”, widoczny przy 6×6 i 9×9.
- 9×9 (kwadraty 3×3) ma trzy poziomy różniące się liczbą pustych pól. Symbole to dziewięć kształtów albo cyfry 1–9 (ten sam przełącznik „Kształty / Cyfry”; cyfry dają zwykłe sudoku).
- Liczby pustych pól są w Business Logic. Przy każdej z nich rozwiązanie jest dokładnie jedno.
- Każdy rozmiar i poziom mieści się na jednej stronie A4 z marginesem 10 mm.
- Profil i ostatnie parametry pamiętają rozmiar, poziom, „Kształty / Cyfry” i kolory (US-08).

### US-14: Rodzic włącza kolory kształtów na karcie sudoku

- **Given** rodzic jest na stronie „Sudoku”, a plansza ma kształty (4×4 albo 6×6 i 9×9 z kształtami)
- **When** włączy kolory
- **Then** każdy kształt ma stały kolor kredki, a dziecko dorysowuje brakujący kształt i koloruje go według wzoru

#### Acceptance Criteria

- Kolory to osobny przełącznik na pasku strony sudoku, jak w symetrii (US-09). Domyślnie są wyłączone: kształty są czarnymi konturami.
- Każdy kształt ma jeden stały kolor na całej planszy (np. serce czerwone, koło niebieskie, trójkąt zielony). Bez liter i bez legendy kolorów. Rysunek na liście używa tej samej kredki. Na drukarce czarno-białej kolory schodzą do odcieni szarości.
- Przełączenie kolorów zostawia tę samą planszę; nie generuje nowej.
- Przy cyfrach przełącznik kolorów nie jest dostępny.

### US-15: Rodzic generuje nonogram do druku

- **Given** rodzic otworzył z katalogu stronę „Nonogram”
- **When** uruchomi generowanie
- **Then** otrzymuje gotową do wydruku kartę A4 z pustą kratką i liczbami nad kolumnami i przy wierszach; dziecko zamalowuje kratki według liczb, a po rozwiązaniu widzi obiekt z katalogu szablonów

#### Acceptance Criteria

- Obrazek to cała sylwetka obiektu z katalogu szablonów symetrii (połowa szablonu i jej odbicie), zamalowane kratki czarne, puste białe. Detale będące dziurami w sylwetce (okno, oczy, pestki) zostają pustymi kratkami.
- Na poziomach średnim i trudnym nad każdą kolumną i z lewej strony każdego wiersza są liczby: długości kolejnych ciągów zamalowanych kratek. Nad kratką jest jedno zdanie polecenia. Karta nie zdradza nazwy obiektu.
- Na poziomach średnim i trudnym rozwiązanie jest dokładnie jedno: liczby wyznaczają jeden obrazek, który aplikacja potrafi wyliczyć i sprawdzić. Nonogram z więcej niż jednym rozwiązaniem nie jest pokazany. Dziecko dochodzi do obrazka bez zgadywania: wystarczają same liczby wiersz po wierszu i kolumna po kolumnie (decyzja 2026-10-25).
- Każde Generuj daje nowy nonogram: inny obiekt albo inny wariant niż poprzednia karta.
- Karta zajmuje większą część strony A4, nie przekracza marginesu 10 mm i drukuje się jako jedna strona. Druk jest czarny i bez rozwiązania na kartce.
- Rodzic może włączyć „Pokaż rozwiązanie”, żeby zobaczyć sylwetkę na ekranie i sprawdzić dziecko. Domyślnie wyłączone; przełączenie zostawia tę samą kartę, a wydruk nigdy nie pokazuje rozwiązania (decyzja 2026-10-25).
- Te same warunki na telefonie co w US-04: Generuj i Drukuj nie nachodzą na siebie, karta mieści się na A4 w szerokości i w długości, podgląd zostaje. Przeglądarki jak w US-04, w tym Brave.
- Poziom łatwy (decyzja 2026-10-25, po makiecie: klasyczny nonogram jest za trudny dla przedszkolaków) nie ma liczb przy kolumnach. Z lewej strony każdego wiersza stoją znaczki po kolei: biały, szary albo czarny kwadracik z liczbą kratek, białe włącznie, np. „2 białe, 3 szare, 1 czarne, 2 białe”. Dziecko koloruje wiersz od lewej: białe kratki zostawia puste, szare koloruje na szaro, czarne na czarno. Rozwiązanie jest jedno, bo wiersz jest opisany w całości.
- Strona nonogramu ma pasek „Postać”; wybrana postać stoi przy poleceniu (US-21). Rozwiązaniem nadal jest obiekt z katalogu szablonów, nie postać.

### US-16: Rodzic wybiera poziom nonogramu

- **Given** rodzic jest na stronie „Nonogram”
- **When** wybierze poziom (łatwy, średni, trudny)
- **Then** karta ma siatkę, rodzaj opisu i obiekt zgodne z poziomem

#### Acceptance Criteria

- Na pasku strony jest wybór „Poziom”: łatwy, średni, trudny. Nonogram nie nazywa poziomów wiekiem (decyzja 2026-10-25, jak sudoku w US-13); domyślnie jest średni.
- Łatwy to prosty wariant dla przedszkolaków (siatka 8×12, znaczki przy wierszach); średni (12×15) i trudny (18×24) to klasyczny nonogram z liczbami. Klasyczny 8×12 odpadł.
- Zmiana poziomu przy pokazanej karcie generuje nową kartę na wybranym poziomie, a „Pokaż rozwiązanie” zostaje wyłączone.
- Każdy poziom ma grubszą linię co 5 kratek, mieści się na jednej stronie A4 z marginesem 10 mm, a kratka, liczby i znaczki są dość duże, żeby dziecko zamalowało pole i przeczytało liczbę.
- Profil i ostatnie parametry pamiętają poziom i kategorię (US-08; do 2026-10-26 poziom żył tylko w stanie strony). „Pokaż rozwiązanie” nie jest zapamiętywane i zawsze startuje wyłączone.

### US-17: Rodzic generuje kartę dyktanda graficznego do druku

- **Given** rodzic otworzył z katalogu stronę „Dyktando graficzne”
- **When** uruchomi generowanie
- **Then** otrzymuje gotową do wydruku kartę A4 z pustą kratką, zaznaczonym punktem startu i listą poleceń w postaci strzałek z liczbą kratek; dziecko rysuje po liniach kratki i odkrywa obrys obiektu

#### Acceptance Criteria

- Polecenie to liczba kratek i strzałka (→, ←, ↑, ↓), np. „3 →”. Polecenia stoją nad kratką w kolejności czytania, jedno zdanie polecenia nad nimi.
- Droga z poleceń to zewnętrzny obrys sylwetki obiektu: z katalogu szablonów symetrii albo z katalogu kształtów dyktanda, które nie muszą być symetryczne (decyzja 2026-10-30, GitHub 115). Zaczyna się i kończy w punkcie startu, nie przecina się i nie dotyka samej siebie. Dziury w sylwetce (okno, oczy) nie są rysowane.
- Odpowiedź jest jedna: rysunek wynika wprost z poleceń. Aplikacja potrafi go wyliczyć i sprawdzić, że wraca do startu i mieści się w kratce.
- Każde Generuj daje nową kartę: inny obiekt albo inny wariant niż poprzednia karta. Kształt bez osi symetrii może wypaść też odbity w poziomie; odbicie to inny obrys, więc to inna karta.
- Karta zajmuje większą część strony A4, nie przekracza marginesu 10 mm i drukuje się jako jedna strona. Druk jest czarny i bez rysunku odpowiedzi.
- Rodzic może włączyć „Pokaż rozwiązanie”, żeby zobaczyć na ekranie kreskę zewnętrznego obrysu. Domyślnie wyłączone; przełączenie zostawia tę samą kartę. Udane Generuj oraz zmiana poziomu, która układa nową kartę, wyłączają przełącznik. Zmiana kategorii układa nową kartę i wyłącza przełącznik, tak jak zmiana poziomu. Nieudane Generuj albo nieudana nowa karta nie zostawia poprzedniej karty: w jej miejscu jest przyczyna, a przełącznik jest wyłączony. Wydruk nigdy nie pokazuje obrysu (decyzja 2026-10-25).
- Te same warunki na telefonie co w US-04: Generuj i Drukuj nie nachodzą na siebie, karta mieści się na A4 w szerokości i w długości, podgląd zostaje. Przeglądarki jak w US-04, w tym Brave.
- Strona dyktanda ma pasek „Postać”; wybrana postać stoi przy poleceniu (US-21). Rysunkiem nadal jest obrys obiektu z katalogu szablonów albo kształtów dyktanda, nie postaci.

### US-18: Rodzic wybiera poziom dyktanda graficznego

- **Given** rodzic jest na stronie „Dyktando graficzne”
- **When** wybierze poziom (łatwy, średni, trudny)
- **Then** karta ma kratkę, obiekt i liczbę poleceń zgodne z tym poziomem

#### Acceptance Criteria

- Poziom zmienia rozmiar kratki i katalog obiektów (łatwy prostsze, trudny bogatsze), a przez to liczbę poleceń. Reguły są w Business Logic. Dyktando nie nazywa poziomów wiekiem (decyzja 2026-10-26), jak nonogram, z którym dzieli rozmiary obiektów.
- Każdy poziom mieści się na jednej stronie A4 z marginesem 10 mm razem z listą poleceń.
- Poziom jest na pasku strony dyktanda. Profil i ostatnie parametry pamiętają poziom i kategorię (US-08).

### US-19: Rodzic dostaje więcej obiektów na kartach z szablonów

- **Given** rodzic generuje kolejne karty symetrii, nonogramy albo dyktanda
- **When** klika Generuj wiele razy
- **Then** widzi więcej różnych obiektów niż rakieta, robot i truskawka

#### Acceptance Criteria

- Katalog szablonów ma dziesięć kategorii: Zwierzęta, Jedzenie, Przyroda, Kosmos i maszyny, Domy i budowle, Kształty, Boże Narodzenie, Zima, Wiosna oraz Lato. Każda ma co najmniej cztery obiekty; startowa lista jest w Business Logic („Katalog szablonów obiektów”). „Boże Narodzenie” jest kategorią z oknem dat: pasek pokazuje ją od 1 grudnia do 6 stycznia włącznie, według daty urządzenia (decyzja 2026-11-14, GitHub 369). „Zima” też ma okno dat: od 1 grudnia do 29 lutego (w roku nieprzestępnym do 28 lutego) (S-54, 2026-11-23). „Wiosna” też: od 1 marca do 31 maja (GitHub 562, 2026-12-05). „Lato” też: od 1 czerwca do 31 sierpnia (decyzja 2026-12-13, GitHub 563).
- Każdy obiekt szablonów jest symetryczny lewo–prawo, pionowy i rozpoznawalny po samej sylwetce. Kształty tylko dla dyktanda (Business Logic „Karta dyktanda graficznego”) są wyjątkiem: nie muszą być symetryczne ani pionowe. Ma wersję na każdy rozmiar szablonu (połowa 4×12, 6×15 i 9×24) i części losowane przez generator, jak dziś rakieta, robot i truskawka. Figury kategorii „Kształty” (koło, romb, trójkąt, serce, gwiazda, krzyżyk, księżyc, chmurka) zachowują własne proporcje: koło jest tak wysokie jak szerokie i zajmuje pas siatki, a nie jej całą wysokość; to wyjątek od „pionowy” (decyzja 2026-10-31, GitHub 198).
- Każdy obiekt ma co najmniej jedną kategorię; może mieć kilka.
- Nowe obiekty spełniają reguły karty symetrii (dotykają osi, mają kolor szablonu) i są dostępne w nonogramie i dyktandzie, gdy te karty istnieją.
- Kategorie są widoczne na pasku (US-20, S-26); „Wszystkie” jest domyślne i przez cały rok losuje z pełnego katalogu, także z obiektów świątecznych.
- Labirynt, sekwencje i sudoku zostają bez zmian.

### US-20: Rodzic wybiera kategorię obiektów

- **Given** rodzic jest na stronie symetrii, nonogramu albo dyktanda graficznego
- **When** wybierze kategorię obiektów
- **Then** kolejne Generuj losuje obiekt tylko z tej kategorii

#### Acceptance Criteria

- Na pasku strony jest wybór „Kategoria”: Wszystkie, potem kategorie z oknem dat (w dniach okna), potem kategorie stałe alfabetycznie w języku strony (po polsku: Domy i budowle, Jedzenie, Kosmos i maszyny, Kształty, Przyroda, Zwierzęta); nowa kategoria stała wpada w swoje miejsce alfabetu. Od 1.12 do 6.01 druga pozycja to „Boże Narodzenie”, od 1.12 do 29.02 dochodzi „Zima”, od 1.03 do 31.05 „Wiosna”, a od 1.06 do 31.08 „Lato” (kategorie z oknem alfabetycznie: Boże Narodzenie, Lato, Wiosna, Zima; okna Wiosny, Lata i Zimy się nie nakładają). Poza oknem kategorii na pasku jej nie ma, a zapamiętana w profilu albo w ostatnich parametrach pokazuje się na pasku i w podsumowaniu profilu jako „Wszystkie”; pierwsza zmiana na pasku tej karty zapisuje „Wszystkie”. Domyślnie „Wszystkie” (decyzje 2026-10-31, GitHub 211; 2026-11-14, GitHub 369).
- Gdy na liście są kategorie z oknem dat, pod ostatnią z nich stoi jedna kreska, taka sama jak pod sezonowymi postaciami na liście postaci; poza oknami dat kategorii nie ma, więc kreski też nie ma (decyzja 2026-11-23, GitHub 454).
- Można wybrać dokładnie jedną kategorię. „Wszystkie” to też kategoria, a nie zaznaczenie kilku; kilku kategorii naraz nie da się zaznaczyć.
- Zmiana kategorii przy pokazanej karcie od razu układa nową kartę z wybranej kategorii, jak zmiana poziomu; bez pokazanej karty kategoria obowiązuje przy następnym Generuj. Kategoria nie zmienia działania poziomu, rozmiaru ani kolorów (decyzja 2026-11-06, GitHub 283).
- Każde Generuj w kategorii daje inny obiekt albo inny wariant niż poprzednia karta, na każdym poziomie i rozmiarze.
- Profil i ostatnie parametry pamiętają kategorię osobno dla każdej karty, jak poziom (US-08). Wybór na jednej stronie nie zmienia drugiej.
- Pasek z kategorią zostaje używalny na telefonie: Generuj i Drukuj nie nachodzą na siebie (US-04).

### US-21: Postać mówi polecenie na każdej karcie

- **Given** rodzic wybrał postać (z profilu, z ostatnich parametrów albo na pasku)
- **When** generuje kartę innego rodzaju niż labirynt
- **Then** wybrana postać stoi przy zdaniu polecenia, a polecenie jest w jej dymku, jakby postać mówiła je dziecku

#### Acceptance Criteria

- Postać to ten sam kolorowy obrazek co na labiryncie, z tego samego katalogu, także własny obrazek rodzica (US-02).
- Postać drukuje się zawsze w kolorze, niezależnie od przełącznika kolorów karty (decyzja 2026-10-26). Na drukarce czarno-białej schodzi do odcieni szarości.
- Przy wyborze „Brak” karta ma samo zdanie polecenia, bez dymka.
- Postać jest ozdobą: nie zmienia zadania, odpowiedzi ani trudności. Pola zadania (kratka symetrii, ciągi, plansza sudoku, kratka nonogramu i dyktanda) nie używają postaci.
- Postać i dymek mieszczą się w obszarze karty nad zadaniem; zadanie nadal zajmuje większą część strony, a karta jest jedną stroną A4 z marginesem 10 mm.
- Na labiryncie postać zostaje przy starcie jak w US-01; labirynt nie dostaje dymka.

### US-22: Rodzic rozumie ustawienia z podpowiedzi w miejscu wyboru

- **Given** rodzic zmienia poziom, ustawienie karty albo postać, albo otwiera okno profilu
- **When** wykonuje wybór
- **Then** w tym samym miejscu widzi krótką podpowiedź, co się stało i co zostanie zapamiętane

#### Acceptance Criteria

- Po zmianie ustawienia na pasku przy aktywnym profilu pojawia się krótki komunikat „Zapamiętane dla {imię}”, który znika sam i nie zasłania karty ani przycisków.
- Gdy zapis ustawień do aktywnego profilu się nie uda (pełny lub zablokowany magazyn, profil usunięty w innej zakładce), w tym samym wierszu co „Zapamiętane dla {imię}” pojawia się krótki komunikat o błędzie („Nie udało się zapamiętać ustawień”), który znika sam i nie zasłania karty ani przycisków; bez profilu komunikatu nie ma (decyzja 2026-11-08, GitHub 284).
- Pod listą postaci przy aktywnym profilu, gdy wybrana postać różni się od ulubionej, jest tekst „Tylko na tę kartę” i wybór „Ustaw jako ulubioną {imię}”.
- Każdy wiersz listy poziomów ma nazwę i pół zdania o tym, co się zmienia; przy labiryncie, symetrii, sekwencjach i dyktandzie (kartach z dawną nazwą wiekową) ma też pod opisem typowy wiek z kolumny „Dawna nazwa”. Wiersz ma więc trzy linie, np. „Poziom 3” / „mniejsza kratka, bez podpowiedzi” / „zwykle ok. 6 lat”; sudoku i nonogram mają dwie linie („łatwy” / „znaczki przy wierszach, duża kratka”), bez wieku (decyzja 2026-10-26).
- Okno profilu ma jedno zdanie: ustawienia każdej karty zapamiętują się same, a ulubiona postać zmienia się tylko jawnie.
- W stopce jest link do krótkiej strony „Jak to działa” z całą zasadą profilu, poziomów i postaci. Strona wymienia wszystkie rodzaje kart z krótkim opisem i opisuje poziomy każdej z nich, także czterech kart z M-5 („Kto ma więcej”, „Który nie pasuje”, „Skopiuj obrazek”, szlaczki; US-23–US-30) i kart z M-6 (krzyżówka matematyczna, zegar; US-31–US-34; 2026-11-16). Układ strony (trzy zwinięte grupy) jest w US-05. Wiersz „Postać i własny obrazek” opisuje też „Własny obrazek” z listy postaci: plik z urządzenia (JPEG, PNG, WebP albo HEIC, do 8 MB), który zostaje w przeglądarce, może być także ulubioną postacią profilu (US-02, US-03; decyzja 2026-11-24).
- W stopce obok „Jak to działa” jest link „Podziel się opinią” do anonimowego, zewnętrznego formularza (Google Forms), otwierany w nowej karcie. Formularz wypełnia się dobrowolnie poza aplikacją; aplikacja nie wysyła do niego żadnych danych z urządzenia. Stopka z oboma linkami nie drukuje się (decyzja 2026-11-06, GitHub 292).
- Gdy Generuj albo nowa karta po zmianie ustawienia się nie udały, w miejscu karty jest krótka przyczyna (np. brak kolejnych różnych kart w kategorii), pasek ustawień zostaje, a Drukuj jest wyłączone (decyzja 2026-11-06, GitHub 283).
- Drukuj jest wyłączone także do chwili, gdy wczytają się wszystkie obrazki pokazanej karty, żeby na wydruku nie było pustych miejsc. Obrazek, który się nie wczytał, nie blokuje Drukuj na stałe: błąd odblokowuje je od razu, a brak odpowiedzi po 10 s. Ctrl+P i druku z menu przeglądarki strona nie może wstrzymać.
- Drukuj na karcie, która już była drukowana, pyta „Ta karta była już drukowana” z wyborem „Nowa karta” i „Drukuj tę samą”. „Nowa karta” tylko układa nową kartę, a drukuje ją następne Drukuj, bo Safari blokuje druk, który nie wynika wprost z kliknięcia (decyzja 2026-11-07). Ctrl+P i druk z menu przeglądarki drukują bez pytania, bo przeglądarka nie pozwala ich przerwać, ale oznaczają kartę jako wydrukowaną, więc następne Drukuj na przycisku już ostrzeże. Zmiana postaci, kolorów i „Pokaż rozwiązanie” nie układa nowej karty (decyzja 2026-11-06, GitHub 283); wyjątkiem są kolory na karcie „Który nie pasuje”, bo kolor jest tam częścią zadania i zmiana układa nową kartę (US-26; decyzja 2026-11-08, GitHub 265).
- Nie ma samouczka przy pierwszym wejściu ani okna pomocy, które trzeba zamknąć, żeby korzystać ze strony.

### US-23: Rodzic generuje kartę „Kto ma więcej” do druku

> Dodane 2026-11-01 (M-5). Cztery nowe rodzaje kart (US-23–US-30) wchodzą jednym kamieniem, wyjątkowo, na prośbę użytkowniczki, jak sekwencje i sudoku w M-3. Wartości w Business Logic są startowe i zostają potwierdzone na wydruku.

- **Given** rodzic otworzył z katalogu stronę „Kto ma więcej”
- **When** uruchomi generowanie
- **Then** otrzymuje gotową do wydruku kartę A4 z kilkoma rzędami po dwie kupki monet i banknotów; dziecko wpisuje w każdym rzędzie w pustym polu między kupkami „<”, „>” (która kupka jest większa) albo „=” (gdy kupki są równe)

#### Acceptance Criteria

- Karta ma kilka rzędów, jeden pod drugim. W każdym rzędzie stoją dwie kupki oddzielone pustym polem, w którym dziecko wpisuje znak (decyzja 2026-11-01). Nad rzędami jest jedno zdanie polecenia; przy nim stoi wybrana postać (US-21).
- Waluta to osobny wybór na pasku: złote, euro, dolary albo funty (GitHub 324, decyzja 2026-11-09; GitHub 700); domyślnie złote na polskiej stronie i funty na angielskiej. Nominały to 1, 2, 5, 10, 20, 50 i 100 w jednostce waluty (funt kończy się na 50) (poziomy używają ich zestawów, Business Logic „Karta „Kto ma więcej””). Grosze, centy, pensy, ceny i reszta nie występują (decyzja 2026-11-01). Nominał jest widoczny jako liczba na każdej monecie i na każdym banknocie, więc druk czarny nic nie traci.
- Odpowiedź jest jedna w rzędzie: lewa kupka większa („>”), prawa większa („<”) albo równe („=”). Aplikacja liczy wartość każdej kupki i potrafi sprawdzić odpowiedź. Remis jest dozwoloną odpowiedzią, nie błędem, i na karcie występuje w zerze albo jednym rzędzie (decyzja 2026-11-01).
- Liczy się wartość, nie liczba sztuk. Na poziomach wyższych w części rzędów kupka z większą liczbą sztuk ma mniejszą wartość.
- Wygląd monet i banknotów jest stylizowany i nie może uchodzić za prawdziwy pieniądz (Open Questions 14): domyślnie koło i prostokąt z nominałem w czerni; po włączeniu kolorów (US-24) kolorowe obrazki użytkowniczki o tym samym rozmiarze, z nominałem na każdym kawałku.
- Każde Generuj daje nową kartę: inne kupki niż poprzednia.
- Karta zajmuje większą część strony A4, nie przekracza marginesu 10 mm i drukuje się jako jedna strona. Domyślnie druk jest czarny, a po włączeniu kolorów (US-24) monety i banknoty drukują się w kolorach; bez odpowiedzi na kartce, a postać przy poleceniu drukuje się w kolorze (US-21).
- Te same warunki na telefonie co w US-04: Generuj i Drukuj nie nachodzą na siebie, karta mieści się na A4 w szerokości i w długości, podgląd zostaje. Przeglądarki jak w US-04, w tym Brave.

### US-24: Rodzic wybiera poziom karty „Kto ma więcej” i włącza kolory

- **Given** rodzic jest na stronie „Kto ma więcej”
- **When** wybierze poziom (łatwy, średni, trudny)
- **Then** karta ma nominały, sumy i sposób mylenia liczby sztuk zgodne z tym poziomem

#### Acceptance Criteria

- Poziom zmienia zestaw nominałów, wielkość sum i to, czy liczba sztuk myli. Reguły są w Business Logic „Karta „Kto ma więcej””. Karta nie nazywa poziomów wiekiem; zakładany wiek dziecka to 6–8 lat. Waluta (zł, €, $) wybiera zestawy nominałów poziomów; jest zapamiętywana w profilu jak poziom i kolory, a jej zmiana przy pokazanej karcie układa nową kartę (jak zmiana poziomu), bo nominały się różnią (GitHub 324, decyzja 2026-11-09).
- Każdy poziom mieści się na jednej stronie A4 z marginesem 10 mm.
- Poziom jest na pasku strony. Profil i ostatnie parametry pamiętają go same (US-08).
- Na pasku jest też przełącznik „Kolory”, niezależny od poziomu, domyślnie wyłączony: karta jest wtedy czarnym konturem, czytelnym na czarno-białej drukarce. Włączony rysuje monety i banknoty jako kolorowe, stylizowane obrazki; nominał zostaje liczbą na każdym kawałku, a wszystkie monety mają jedną średnicę i wszystkie banknoty jeden rozmiar (wielkość nie zdradza wartości). Przełącznik nie układa nowej karty. Profil i ostatnie parametry pamiętają kolory tak jak poziom (US-08).

### US-25: Rodzic generuje kartę „Który nie pasuje” do druku

- **Given** rodzic otworzył z katalogu stronę „Który nie pasuje”
- **When** uruchomi generowanie
- **Then** otrzymuje gotową do wydruku kartę A4 z kilkoma rzędami obrazków, w których jeden łamie jawną regułę; dziecko zakreśla ten jeden

#### Acceptance Criteria

- Karta ma kilka rzędów, jeden pod drugim. W każdym rzędzie wszystkie obrazki poza jednym łączy ta sama cecha, a jeden się od nich różni. Nad rzędami jest jedno zdanie polecenia; przy nim stoi wybrana postać (US-21).
- Reguła pochodzi z jawnej listy: kształt, kolor, rozmiar, liczba i kategoria obiektu (Zwierzęta, Jedzenie, Przyroda, Kosmos i maszyny, Domy i budowle, Ubrania; bez „Kształtów”). Obiekt kategorii (ikona) to jedna z 60 codziennych rzeczy w sześciu kategoriach, od ośmiu do dwunastu w kategorii, pokazana rysunkiem z katalogu rysunków tej karty (decyzja 2026-12-29), a nie sylwetka z katalogu szablonów, bo pikselowe sylwetki były nieczytelne w rzędzie obrazków (decyzja 2026-11-08, GitHub 265; Business Logic „Karta „Który nie pasuje””). Od 2026-11-28 (GitHub 498) wiersz kategorii może też składać się z rysunków katalogu karty „Cienie” (US-41) w dziewięciu rozłącznych kategoriach, kolorowych z włączonymi kolorami, a bez nich w odcieniach szarości (decyzja 2026-12-31); wiersz bierze same ikony albo same rysunki. Kolor działa tylko po włączeniu kolorów (US-26); bez nich druk jest czarny i reguły to pozostałe cztery. Z kolorami ikony kategorii są kolorowymi rysunkami, bez kolorów tymi samymi rysunkami w odcieniach szarości.
- Odpowiedź jest jedna w rzędzie: dokładnie jeden obrazek łamie regułę rzędu, a żadna inna reguła z listy nie wskazuje innego obrazka. Rząd, w którym pasuje inna reguła z inną odpowiedzią, nie jest pokazany. Aplikacja potrafi ją wyliczyć i sprawdzić.
- Każde Generuj daje nową kartę: inne reguły albo inne obrazki niż poprzednia karta.
- Karta zajmuje większą część strony A4, nie przekracza marginesu 10 mm i drukuje się jako jedna strona. Druk jest bez odpowiedzi na kartce.
- Te same warunki na telefonie co w US-04.

### US-26: Rodzic wybiera poziom karty „Który nie pasuje” i włącza kolory

- **Given** rodzic jest na stronie „Który nie pasuje”
- **When** wybierze poziom (łatwy, średni, trudny) albo włączy kolory
- **Then** karta ma rodzaj reguł, liczbę obrazków w rzędzie i liczbę rzędów zgodne z poziomem, a obrazki mają kolory kredek po włączeniu kolorów

#### Acceptance Criteria

- Poziom zmienia, które reguły występują, ile obrazków stoi w rzędzie, ile jest rzędów, ile cech rozprasza (rozpraszacze), jak bardzo mały obrazek różni się od dużego i jak liczne są grupy w regule liczby (decyzja 2026-11-08, GitHub 265). Reguły są w Business Logic „Karta „Który nie pasuje””.
- Kolory są osobnym przełącznikiem jak w sekwencjach i sudoku; domyślnie wyłączone. Inaczej niż na innych kartach przełącznik układa nową kartę, bo z kolorami dochodzi reguła koloru i kolorowe rozpraszacze, a karta z kolorowymi rzędami bez kolorów traciłaby jedną odpowiedź (decyzja 2026-11-08, GitHub 265).
- Karta nie ma „Pokaż rozwiązanie” (decyzja 2026-11-08, GitHub 265).
- Poziom i kolory pamięta profil i ostatnie parametry (US-08).

### US-27: Rodzic generuje kartę „Skopiuj obrazek” do druku

- **Given** rodzic otworzył z katalogu stronę „Skopiuj obrazek”
- **When** uruchomi generowanie
- **Then** otrzymuje gotową do wydruku kartę A4 z dwiema kratkami tej samej wielkości: w jednej jest sylwetka obiektu (domyślnie czarna), druga jest pusta; dziecko przerysowuje sylwetkę, zamalowując te same kratki (po włączeniu kolorów kredkami według wzoru)

#### Acceptance Criteria

- Sylwetka to cały obiekt z katalogu szablonów symetrii (połowa szablonu i jej odbicie) albo kształt z katalogu kształtów dyktanda, który nie musi być symetryczny (np. skarpeta, ryba, dinozaur; decyzja 2026-11-21, S-55, GitHub 379), zamalowane kratki czarne, puste białe. Detale będące dziurami w sylwetce zostają pustymi kratkami. Karta nie zdradza nazwy obiektu.
- Obie kratki mają tę samą siatkę; nie ma osi symetrii ani odbicia. Kratki stoją obok siebie na każdym poziomie, bez numerów wierszy i kolumn; rozmiar kratki wynika z poziomu (10 / 7 / 5 mm), a obie kratki z odstępem 10 mm mieszczą się na A4 z marginesem 10 mm (decyzja 2026-11-09 po makiecie, Open Questions 13). Sylwetka jest wyśrodkowana w pionie w siatce.
- Odpowiedź jest jedna: te same zamalowane kratki w drugiej kratce (przy kolorach także w tych samych kolorach). Aplikacja ją zna; nie ocenia rysunku dziecka.
- Każde Generuj daje nową kartę: inny obiekt albo inny wariant niż poprzednia karta.
- Karta zajmuje większą część strony A4, nie przekracza marginesu 10 mm i drukuje się jako jedna strona. Domyślnie druk jest czarny; po włączeniu kolorów lewa kratka drukuje się w kolorach kredek (US-28).
- Te same warunki na telefonie co w US-04.

### US-28: Rodzic wybiera poziom i kategorię karty „Skopiuj obrazek” i włącza kolory

- **Given** rodzic jest na stronie „Skopiuj obrazek”
- **When** wybierze poziom (łatwy, średni, trudny), kategorię obiektów albo włączy kolory
- **Then** karta ma kratkę i obiekty zgodne z poziomem, wylosowane z wybranej kategorii, a sylwetka ma kolory kredek po włączeniu kolorów

#### Acceptance Criteria

- Poziom zmienia rozmiar siatki, wielkość kratki i katalog obiektów (łatwy prostsze, trudny bogatsze). Reguły są w Business Logic „Karta „Skopiuj obrazek””.
- Kategoria działa jak w US-20: jeden wybór, „Wszystkie” domyślnie, alfabetycznie w języku strony.
- Kolory to osobny przełącznik na pasku, niezależny od poziomu, jak w symetrii (US-09). Domyślnie wyłączone: sylwetka jest czarna. Włączone: każda kratka sylwetki ma kolor kredki z szablonu obiektu, bez liter i bez legendy; dziury w sylwetce (okno, oczy) mają kolor szablonu albo zostają białe, gdy szablon tak ustala. Kształt dyktanda ma własny kolorowy rysunek z kredką w każdej kratce, tak jak szablon (decyzja 2026-11-21, S-55): nie jedną kredkę na cały kształt. Kolory ma tylko lewa kratka, prawa zostaje pusta. Przełącznik zostawia tę samą kartę; nie generuje nowej. Na drukarce czarno-białej kolory schodzą do odcieni szarości (decyzja 2026-11-10, prośba użytkowniczki).
- Poziom, kategorię i kolory pamięta profil i ostatnie parametry (US-08).

### US-29: Rodzic generuje kartę szlaczków do druku

- **Given** rodzic otworzył z katalogu stronę „Szlaczki”
- **When** uruchomi generowanie
- **Then** otrzymuje gotową do wydruku kartę A4 z rzędami szlaczków: na niższych poziomach dziecko prowadzi ołówek po kropkach, na wyższych kontynuuje pokazany wzór w pustej części rzędu

#### Acceptance Criteria

- Karta ma kilka rzędów, jeden pod drugim (4–7 zależnie od poziomu). Nad rzędami jest jedno zdanie polecenia, inne dla każdego trybu; przy nim stoi wybrana postać (US-21). Karta nie ma innych obrazków (decyzja 2026-11-09; obrazki startu i celu w rzędach to osobna zmiana z kategoriami).
- Wzór pochodzi z jawnej puli poziomu (Business Logic „Karta szlaczków”). Karta pokazuje jeden wzór na rząd i nie powtarza wzoru, dopóki pula starcza. Wzór ma losowaną długość kroku i łagodność (stosunek wysokości do kroku) w granicach poziomu, więc dwie karty prawie nigdy nie są takie same.
- W trybie samych kropek (Poziomy 1–2) ścieżka wzdłuż kropek jest jedna i się nie krzyżuje; aplikacja ją zna. W trybie kontynuacji początek wzoru jednoznacznie wyznacza regułę; aplikacja ją zna, ale nie ocenia rysunku dziecka. To wyjątek od „jednej sprawdzalnej odpowiedzi” (decyzja 2026-11-01).
- Linie i kropki są dość grube i wyraźne, by wyszły na zwykłej drukarce domowej (Open Questions 15).
- Każde Generuj daje nową kartę: inne wzory albo inna kolejność niż poprzednia karta.
- Karta zajmuje większą część strony A4, nie przekracza marginesu 10 mm i drukuje się jako jedna strona. Druk jest czarny.
- Te same warunki na telefonie co w US-04.

### US-30: Rodzic wybiera poziom szlaczków

- **Given** rodzic jest na stronie „Szlaczki”
- **When** wybierze poziom (Poziom 1–4)
- **Then** karta ma tryb, pulę wzorów, łagodność kształtu i liczbę rzędów zgodne z tym poziomem

#### Acceptance Criteria

- Poziomy 1–2 to kropki. Poziom 3 to dwa powtórzenia wzoru po kropkach, a dalej dziecko rysuje samo. Poziom 4 to kontynuacja wzoru narysowanego linią, w liniaturze jak w zeszycie do kaligrafii. Opis poziomu mówi wprost, który tryb to jest. Reguły są w Business Logic „Karta szlaczków” (decyzja 2026-11-09).
- Na Poziomach 3–4 pasek ma przełącznik „Linie” (linie pomocnicze), domyślnie włączony: na Poziomie 3 przerywane linie na górze i na dole wzoru, na Poziomie 4 liniatura. Wyłączony zostawia bladą linię dolną. Przełącznik nie układa nowej karty. Na Poziomach 1–2 go nie ma (jak „Kształty / Cyfry” w sudoku przy 4×4).
- Każdy poziom mieści się na jednej stronie A4 z marginesem 10 mm.
- Poziom jest na pasku strony. Profil i ostatnie parametry pamiętają poziom i „Linie” (US-08).

### US-31: Rodzic generuje krzyżówkę matematyczną do druku

> Dodane 2026-11-13 (M-6, S-40, GitHub 371). Makiety, poziomy, wielkości kratek i puste pola zaakceptowała użytkowniczka 2026-11-13; wartości w Business Logic są startowe i zostają potwierdzone na wydruku.

- **Given** rodzic otworzył z katalogu stronę „Krzyżówka matematyczna”
- **When** uruchomi generowanie
- **Then** otrzymuje gotową do wydruku kartę A4 z krzyżówką: działania „a ○ b = c” biegną w prawo albo w dół i krzyżują się we wspólnych polach z liczbami, część liczb jest wpisana, a reszta pusta; dziecko wpisuje brakujące liczby

#### Acceptance Criteria

- Każde pole krzyżówki (liczba, znak działania, „=”) jest osobną kratką, jak w zeszytach ćwiczeń. Działanie ma dwie liczby, jeden znak i wynik, czyli pięć kratek w prawo albo w dół; liczby są od 1 do największej liczby poziomu (US-32). Nad krzyżówką jest jedno zdanie polecenia: „Uzupełnij krzyżówkę. Działania czytaj w prawo i w dół.”; przy nim stoi wybrana postać (US-21).
- Znaki to „+”, „−”, „·” i „:”. Mnożenie i dzielenie zostają w tabliczce mnożenia: czynniki, dzielnik i iloraz od 2 do 10, dzielenie bez reszty. Każde działanie jest prawdziwe.
- Każde nowe działanie przecina już stojące w polu z liczbą (w jednym albo dwóch polach); kratki dwóch działań nie stykają się bokiem poza przecięciem.
- Miejsca w krzyżówce, w których nic się nie wpisuje, a które ze wszystkich czterech stron otaczają kratki działań (bez tego wyglądałyby jak puste pola do wpisania), są zakreskowane ukośnie jasnoszarą kreską, na ekranie i na wydruku (decyzja 2026-11-14, po podglądzie strony). Miejsca przy brzegu krzyżówki, z mniej niż czterema ścianami, zostają białe.
- Odpowiedź jest jedna, a dziecko dochodzi do każdego pustego pola bez zgadywania: wystarczają same działania, w których brakuje jednej liczby, w kolejności „łańcucha” (Business Logic „Karta krzyżówki matematycznej”). Aplikacja potrafi ją wyliczyć i sprawdzić. Karta, której nie da się rozwiązać w ten sposób, nie jest pokazana.
- To samo działanie (np. 1 + 1 = 2) powtarza się na karcie tylko wtedy, gdy nie ma innego.
- Każde Generuj daje nową kartę: inne działania albo inny układ niż poprzednia karta.
- Karta zajmuje większą część strony A4, nie przekracza marginesu 10 mm i drukuje się jako jedna strona. Druk jest czarny i bez odpowiedzi na kartce; postać przy poleceniu drukuje się w kolorze (US-21).
- Rodzic może włączyć „Pokaż rozwiązanie”, żeby zobaczyć brakujące liczby na ekranie i sprawdzić dziecko. Domyślnie wyłączone; przełączenie zostawia tę samą kartę. Udane Generuj oraz zmiana poziomu, która układa nową kartę, wyłączają przełącznik. Wydruk nigdy nie pokazuje rozwiązania.
- Te same warunki na telefonie co w US-04: Generuj i Drukuj nie nachodzą na siebie, karta mieści się na A4 w szerokości i w długości, podgląd zostaje. Przeglądarki jak w US-04, w tym Brave.
- Strona ma pasek „Postać”; wybrana postać stoi przy poleceniu (US-21). Pola krzyżówki nie używają postaci.

### US-32: Rodzic wybiera poziom krzyżówki matematycznej

- **Given** rodzic jest na stronie „Krzyżówka matematyczna”
- **When** wybierze poziom (Poziom 1–7)
- **Then** karta ma rodzaj działań, największą liczbę, wielkość krzyżówki i liczbę pustych pól zgodne z tym poziomem

#### Acceptance Criteria

- Poziomy to numery bez nazw wieku (decyzja 2026-11-13): Poziom 1 dodawanie do 10; Poziom 2 dodawanie i odejmowanie do 10; Poziom 3 dodawanie i odejmowanie do 20; Poziom 4 dodawanie i odejmowanie do 100; Poziom 5 mnożenie do 30; Poziom 6 mnożenie i dzielenie do 50; Poziom 7 wszystkie cztery działania do 100. Każdy wiersz listy poziomów ma nazwę i pół zdania o tym, co się zmienia, bez wieku pod opisem (jak karty z M-5).
- Poziom zmienia też liczbę działań, wielkość kratki i liczbę pustych pól razem z „łańcuchem”. Osobnej kontrolki liczby pustych pól nie ma. Reguły są w Business Logic.
- Domyślny jest Poziom 2.
- Zmiana poziomu przy pokazanej karcie od razu układa nową kartę, a „Pokaż rozwiązanie” zostaje wyłączone (US-22).
- Każdy poziom mieści się na jednej stronie A4 z marginesem 10 mm.
- Poziom jest na pasku strony. Profil i ostatnie parametry pamiętają go same (US-08). „Pokaż rozwiązanie” nie jest zapamiętywane i zawsze startuje wyłączone.

### US-33: Rodzic generuje kartę „Zegar” do druku

> Dodane 2026-11-15 (M-6, slot S-41). Kształt karty ustaliła użytkowniczka 2026-11-15 na interaktywnej makiecie; wartości w Business Logic są startowe i zostają potwierdzone na wydruku.

- **Given** rodzic otworzył z katalogu stronę „Zegar”
- **When** uruchomi generowanie
- **Then** otrzymuje gotową do wydruku kartę A4 z tarczami zegara ze wskazówkami; zależnie od trybu dziecko wpisuje godzinę pod tarczą, dorysowuje wskazówki do godziny podanej pod pustą tarczą albo łączy kreską tarczę z zegarem cyfrowym pokazującym tę samą godzinę

#### Acceptance Criteria

- Tarcza ma liczby 1–12 na każdym poziomie, kreski godzin, a od Poziomu 4 także kreski minut (US-34). Tarczy bez liczb nie ma (decyzja 2026-11-15: dzieci, które uczą się zegara, opierają się na liczbach). Wskazówka minutowa jest długa i cienka, godzinowa krótka i gruba; godzinowa stoi tam, gdzie na prawdziwym zegarze (o 7:30 między 7 a 8). Liczby leżą nad wskazówkami z białą obwódką, żeby długa wskazówka nie zakrywała „12” ani „6” (decyzja 2026-11-16, po makiecie).
- Na pasku jest wybór „Tryb”: Odczytaj, Dorysuj, Połącz; domyślnie Odczytaj. Odczytaj: pod każdą z sześciu tarcz ze wskazówkami są dwie puste kratki z dwukropkiem między nimi („__ : __”) na godzinę i minuty (kratki, nie linie; decyzja 2026-11-16). Dorysuj: pod każdą z sześciu pustych tarcz (tylko środek) stoi godzina w ramce zegara cyfrowego, a dziecko rysuje obie wskazówki. Połącz: pięć tarcz ze wskazówkami po lewej, pięć zegarów cyfrowych z tymi samymi godzinami po prawej w innej kolejności, przy każdej kropka do połączenia kreską. Nad tarczami jest jedno zdanie polecenia, inne dla każdego trybu; przy nim stoi wybrana postać (US-21).
- Godzina na karcie jest zapisana tylko cyframi („7:30”), bez zapisu słownego (decyzja 2026-11-15).
- Odpowiedź jest jedna przy każdej tarczy: godzina wskazana przez wskazówki. Przy wyłączonym 24 h godzina ma postać 1:00–12:59 (12:30, nie 0:30). Godziny na jednej karcie się nie powtarzają, od Poziomu 2 co najmniej połowa tarcz ma minuty nowe dla poziomu (US-34), a w trybie Połącz kolejność zegarów cyfrowych różni się od kolejności tarcz. Aplikacja zna odpowiedź i potrafi ją sprawdzić.
- Karta nie ma „Pokaż rozwiązanie” (decyzja 2026-11-15: odpowiedź łatwo sprawdzić okiem).
- Każde Generuj daje nową kartę: inne godziny albo inną kolejność niż poprzednia karta.
- Karta zajmuje większą część strony A4, nie przekracza marginesu 10 mm i drukuje się jako jedna strona. Druk jest czarny i bez odpowiedzi na kartce; postać przy poleceniu drukuje się w kolorze (US-21).
- Te same warunki na telefonie co w US-04: Generuj i Drukuj nie nachodzą na siebie, karta mieści się na A4 w szerokości i w długości, podgląd zostaje. Przeglądarki jak w US-04, w tym Brave.
- Strona ma pasek „Postać”; wybrana postać stoi przy poleceniu (US-21). Tarcze nie używają postaci.

### US-34: Rodzic wybiera poziom, tryb i zapis 24-godzinny karty „Zegar”

- **Given** rodzic jest na stronie „Zegar”
- **When** wybierze poziom (Poziom 1–5), tryb albo włączy „24 h”
- **Then** karta ma godziny, tarczę i zapis zgodne z tymi ustawieniami

#### Acceptance Criteria

- Poziomy to numery bez nazw wieku i bez wieku pod opisem (jak karty z M-5): Poziom 1 pełne godziny; Poziom 2 pełne godziny i wpół do; Poziom 3 kwadranse; Poziom 4 co 5 minut; Poziom 5 co minutę. Każdy wiersz listy poziomów ma nazwę i pół zdania o tym, co się zmienia. Domyślny jest Poziom 1.
- Wygląd tarczy wynika z poziomu (kreski minut od Poziomu 4); osobnej kontrolki tarczy nie ma (decyzja 2026-11-15).
- Od Poziomu 2 co najmniej połowa tarcz na karcie ma minuty nowe dla poziomu (np. wpół do na Poziomie 2), żeby karta nie wyszła z samych łatwiejszych godzin (decyzja 2026-11-16).
- Na pasku jest przełącznik „24 h”, niezależny od poziomu i trybu, domyślnie wyłączony. Włączony: godziny są z całej doby poza godziną po północy (0:xx; decyzja 2026-11-16), pod każdą tarczą stoi słowami pora dnia („rano”, „po południu”, „wieczorem”, „w nocy”), a godzina jest zapisana w systemie 24-godzinnym (19:30). Odczytaj: dziecko wpisuje godzinę 24-godzinną na podstawie tarczy i pory dnia; Dorysuj: przy „19:30” rysuje wskazówki na 7:30; Połącz: zegary cyfrowe pokazują godziny 24-godzinne. Pora dnia jest słowem, nie ikoną, bo słońce i księżyc są dwuznaczne (decyzja 2026-11-15).
- Zmiana poziomu, trybu albo „24 h” przy pokazanej karcie od razu układa nową kartę, bo zmieniają się godziny albo ich liczba (US-22).
- Każdy poziom i tryb mieści się na jednej stronie A4 z marginesem 10 mm.
- Profil i ostatnie parametry pamiętają poziom, tryb i „24 h” (US-08).

### US-35: Rodzic generuje kartę kodowania do druku

> Dodane 2026-11-17 (M-7, S-42). Kształt karty ustaliła użytkowniczka 2026-11-17 na makiecie (`context/changes/coding-card/`); wartości w Business Logic są startowe i zostają potwierdzone na wydruku.

- **Given** rodzic otworzył z katalogu stronę „Kodowanie”
- **When** uruchomi generowanie
- **Then** otrzymuje gotową do wydruku kartę A4 z kratką, przeszkodami i wybraną postacią na starcie; zależnie od trybu dziecko zapisuje strzałkami drogę postaci do mety albo idzie za podanymi strzałkami i zakreśla obrazek, na którym skończyło

#### Acceptance Criteria

- Kratka ma pola wolne i przeszkody (szare pola); postać stoi w polu startu. Kroki są tylko w prawo, w lewo, w górę i w dół, o jedno pole, bez wchodzenia na przeszkody i poza kratkę. Strzałki są bezwzględne (→ ← ↑ ↓), jak w dyktandzie graficznym.
- Na pasku jest wybór „Tryb”: Zapisz, Wykonaj. Zapisz: na kratce jest meta (flaga w szachownicę), a pod kratką puste pola na strzałki, dokładnie tyle, ile kroków ma najkrótsza droga; pierwsze pola są wpisane szarym jako przykład zapisu. Wykonaj: pod kratką są podane strzałki, a na kratce trzy obrazki (gwiazdka, serce, koło); droga ze strzałek kończy się na jednym z nich. Nad kratką jest jedno zdanie polecenia, inne dla każdego trybu; przy nim stoi wybrana postać (US-21).
- Odpowiedź jest jedna. Zapisz: najkrótsza droga od startu do mety jest dokładnie jedna, więc jedna jest droga, która mieści się w polach; kratka z dwiema najkrótszymi drogami tej samej długości nie jest pokazana. Wykonaj: droga ze strzałek omija przeszkody, nie wraca na to samo pole i kończy się na jednym obrazku; dwa pozostałe obrazki nie leżą na drodze. Aplikacja zna odpowiedź i potrafi ją sprawdzić.
- Przy wyborze postaci „Brak” start na kratce to kółko z napisem „Start”, a polecenie stoi bez dymka.
- Karta nie ma „Pokaż rozwiązanie” (decyzja 2026-11-17).
- Każde Generuj daje nową kartę: inną kratkę albo inną drogę niż poprzednia karta.
- Karta zajmuje większą część strony A4, nie przekracza marginesu 10 mm i drukuje się jako jedna strona. Druk jest czarny i bez odpowiedzi na kartce (poza szarymi polami przykładu w trybie Zapisz); postać przy poleceniu i na starcie drukuje się w kolorze (US-21).
- Te same warunki na telefonie co w US-04: Generuj i Drukuj nie nachodzą na siebie, karta mieści się na A4 w szerokości i w długości, podgląd zostaje. Przeglądarki jak w US-04, w tym Brave.

### US-36: Rodzic wybiera poziom i tryb karty kodowania

- **Given** rodzic jest na stronie „Kodowanie”
- **When** wybierze poziom (Poziom 1–4) albo tryb
- **Then** karta ma kratkę, długość drogi i zapis zgodne z tymi ustawieniami

#### Acceptance Criteria

- Poziomy to numery bez nazw wieku i bez wieku pod opisem (jak karty z M-5): Poziom 1 kratka 5×5; Poziom 2 kratka 6×6; Poziom 3 kratka 8×8; Poziom 4 kratka 10×10 i zapis „liczba kratek i strzałka” („3 →”, jak w dyktandzie). Poziom zmienia też długość drogi, liczbę zakrętów, liczbę przeszkód i liczbę pól przykładu. Każdy wiersz listy poziomów ma nazwę i pół zdania o tym, co się zmienia. Reguły są w Business Logic.
- Tryb jest osobnym wyborem, niezależnym od poziomu: każdy tryb ma wszystkie poziomy (decyzja 2026-11-17).
- Zmiana poziomu albo trybu przy pokazanej karcie od razu układa nową kartę (US-22).
- Każdy poziom i tryb mieści się na jednej stronie A4 z marginesem 10 mm.
- Profil i ostatnie parametry pamiętają poziom i tryb (US-08).

### US-37: Rodzic generuje kartę „Od najmniejszego” do druku

> Dodane 2026-11-18 (M-7, S-48, GitHub 420). Kształt karty ustaliła użytkowniczka 2026-11-18 na makiecie (`context/changes/size-order-card/`); wartości w Business Logic są startowe i zostają potwierdzone na wydruku.

- **Given** rodzic otworzył z katalogu stronę „Od najmniejszego”
- **When** uruchomi generowanie
- **Then** otrzymuje gotową do wydruku kartę A4 z kilkoma rzędami; w każdym rzędzie stoi ten sam obrazek w kilku wielkościach, a dziecko pod każdym wpisuje jego miejsce od najmniejszego (1, 2, 3…) albo rysuje tyle kropek

#### Acceptance Criteria

- Karta ma kilka rzędów, jeden pod drugim. W rzędzie stoi jeden obrazek w 3–5 wielkościach (zależnie od poziomu, US-38), w pomieszanej kolejności; pod każdym jest puste, szerokie pole na cyfrę albo kropki. Nad rzędami jest jedno zdanie polecenia: „Ponumeruj od najmniejszego. Cyfrą albo kropkami.”; przy nim stoi wybrana postać (US-21). Karta nie ma klucza ani przełącznika „cyfry / kropki”: dziecko, które nie pisze jeszcze cyfr, rysuje kropki (decyzja 2026-11-18).
- Obrazek rzędu to rysunek jednej z 60 codziennych rzeczy karty „Który nie pasuje”, kształt z sudoku albo dowolny rysunek z katalogu rysunków kart; rzędy jednej karty mieszają te trzy źródła i nie powtarzają obrazka (decyzje 2026-11-18 i 2026-11-28, GitHub 499).
- Wielkość to wysokość obrazka. Obrazki rzędu są tą samą sylwetką w jednej skali (proporcje i grubość kreski się nie zmieniają) i stoją na wspólnej linii dolnej, żeby dziecko porównywało tylko wysokość.
- Odpowiedź jest jedna w rzędzie: wszystkie wielkości są różne, a dwie najbliższe różnią się co najmniej o krok poziomu, widoczny bez linijki. Rząd nigdy nie jest już ułożony rosnąco ani malejąco. Aplikacja zna odpowiedź i potrafi ją sprawdzić.
- Karta nie ma kategorii ani „Pokaż rozwiązanie” (odpowiedź widać na kartce).
- Każde Generuj daje nową kartę: inne obrazki albo inną kolejność niż poprzednia karta.
- Karta zajmuje większą część strony A4, nie przekracza marginesu 10 mm i drukuje się jako jedna strona. Domyślnie druk jest czarny; po włączeniu kolorów (US-38) obrazki drukują się w kolorach kredek; bez odpowiedzi na kartce, a postać przy poleceniu drukuje się w kolorze (US-21).
- Te same warunki na telefonie co w US-04: Generuj i Drukuj nie nachodzą na siebie, karta mieści się na A4 w szerokości i w długości, podgląd zostaje. Przeglądarki jak w US-04, w tym Brave.

### US-38: Rodzic wybiera poziom karty „Od najmniejszego” i włącza kolory

- **Given** rodzic jest na stronie „Od najmniejszego”
- **When** wybierze poziom (łatwy, średni, trudny) albo włączy kolory
- **Then** karta ma liczbę obrazków w rzędzie, liczbę rzędów i najmniejszą różnicę wielkości zgodne z poziomem, a obrazki mają kolory kredek po włączeniu kolorów

#### Acceptance Criteria

- Poziomy to łatwy, średni, trudny, bez wieku pod opisem (jak karty z M-5): łatwy 3 obrazki w rzędzie, średni 4, trudny 5; z poziomem maleje najmniejsza różnica wielkości. Kierunek jest zawsze „od najmniejszego”; trudniejszy poziom go nie odwraca (decyzja 2026-11-18). Każdy wiersz listy poziomów ma nazwę i pół zdania o tym, co się zmienia. Reguły są w Business Logic.
- Kolory to osobny przełącznik na pasku, niezależny od poziomu, domyślnie wyłączony: rysunki są wtedy w jasnych odcieniach szarości (decyzja 2026-12-31), a kształty czarnymi konturami. Włączony pokazuje rysunki w ich własnych barwach, a rzędowi kształtów daje jedną kredkę dla wszystkich jego obrazków, więc kolor nie zdradza wielkości. Przełącznik zostawia tę samą kartę; nie generuje nowej (decyzja 2026-11-18).
- Zmiana poziomu przy pokazanej karcie od razu układa nową kartę (US-22).
- Każdy poziom mieści się na jednej stronie A4 z marginesem 10 mm.
- Profil i ostatnie parametry pamiętają poziom i kolory (US-08).

### US-39: Rodzic generuje „Labirynt liczbowy” do druku

> Dodane 2026-11-20 (M-7, S-49, GitHub 421). Kształt karty i poziomy ustaliła użytkowniczka 2026-11-20 na makiecie (`context/changes/number-maze-card/`); wartości w Business Logic są startowe i zostają potwierdzone na wydruku.

- **Given** rodzic otworzył z katalogu stronę „Labirynt liczbowy”
- **When** uruchomi generowanie
- **Then** otrzymuje gotową do wydruku kartę A4 z kratką całą wypełnioną liczbami, z zaznaczonym startem i metą; dziecko rysuje drogę od startu do mety po sąsiednich kratkach z kolejnymi liczbami (1, 2, 3… albo co 2, co 5), omijając liczby-pułapki

#### Acceptance Criteria

- W każdej kratce stoi jedna liczba. Start to lewy górny róg, meta prawy dolny; obie kratki mają grubą ramkę, a nad startem stoi napis „Start”, pod metą „Meta”. Na starcie stoi pierwsza liczba poziomu, na mecie ostatnia. Nad kratką jest jedno zdanie polecenia (zależne od poziomu, US-40); przy nim stoi wybrana postać (US-21).
- Droga idzie po sąsiednich kratkach w prawo, w lewo, w górę albo w dół, bez skosów, i nie wraca na kratkę, na której już była. Przechodzi przez dużą część kratki i nie jest najkrótszą drogą do mety.
- Odpowiedź jest jedna: z każdej kratki drogi dokładnie jedna sąsiednia kratka ma następną liczbę, a ostatnia liczba stoi na mecie. Aplikacja zna drogę i potrafi sprawdzić tę regułę niezależnie od tego, jak ułożyła kartę; karta, która jej nie spełnia, nie jest pokazana.
- Pozostałe kratki to pułapki: liczby z zakresu poziomu, bliskie liczbom drogi obok nich, żeby kusiły (decyzja 2026-11-20). Pułapka nigdy nie jest następną liczbą żadnej sąsiedniej kratki drogi i nie powtarza liczby startu ani mety.
- Karta nie ma „Pokaż rozwiązanie” (decyzja 2026-11-20), kolorów ani kategorii.
- Każde Generuj daje nową kartę: inną drogę albo inne pułapki niż poprzednia karta.
- Karta zajmuje większą część strony A4, nie przekracza marginesu 10 mm i drukuje się jako jedna strona. Druk jest czarny i bez drogi na kartce; postać przy poleceniu drukuje się w kolorze (US-21).
- Te same warunki na telefonie co w US-04: Generuj i Drukuj nie nachodzą na siebie, karta mieści się na A4 w szerokości i w długości, podgląd zostaje. Przeglądarki jak w US-04, w tym Brave.

### US-40: Rodzic wybiera poziom „Labiryntu liczbowego”

- **Given** rodzic jest na stronie „Labirynt liczbowy”
- **When** wybierze poziom (Poziom 1–6)
- **Then** karta ma wielkość kratki, zakres liczb i krok liczenia zgodne z tym poziomem

#### Acceptance Criteria

- Poziomy to numery bez nazw wieku i bez wieku pod opisem (jak karty z M-5): Poziom 1 liczby 1–15 na kratce 5×5; Poziom 2 1–20 na 5×6; Poziom 3 1–30 na 6×7; Poziom 4 1–50 na 8×9; Poziom 5 liczenie co 2 od 2 do 60 na 6×7; Poziom 6 liczenie co 5 od 5 do 200 na 7×8 (decyzja 2026-11-20). Każdy wiersz listy poziomów ma nazwę i pół zdania o tym, co się zmienia. Reguły są w Business Logic.
- Zmiana poziomu przy pokazanej karcie od razu układa nową kartę (US-22).
- Każdy poziom mieści się na jednej stronie A4 z marginesem 10 mm.
- Poziom jest na pasku strony. Profil i ostatnie parametry pamiętają go same (US-08).

### US-41: Rodzic generuje kartę „Cienie” do druku

> Dodane 2026-11-20 (M-7, S-47, GitHub 419). Kształt karty, obrazki i poziomy ustaliła użytkowniczka 2026-11-20 na makiecie v2 (`context/changes/shadows-card/`); pierwsza makieta z sylwetkami z katalogu szablonów odpadła, bo pikselowe obrazki źle wyglądały, a poziomy różniły się liczbą par zamiast podobieństwem obrazków. Wartości w Business Logic są startowe i zostają potwierdzone na wydruku.

- **Given** rodzic otworzył z katalogu stronę „Cienie”
- **When** uruchomi generowanie
- **Then** otrzymuje gotową do wydruku kartę A4 z dwiema kolumnami: po lewej kolorowe obrazki, po prawej ich czarne cienie w innej kolejności; dziecko łączy kreską kropkę przy obrazku z kropką przy jego cieniu

#### Acceptance Criteria

- Karta ma kilka par (4–6 zależnie od poziomu, US-42). Obrazki stoją jeden pod drugim w lewej kolumnie, cienie w prawej; przy każdym jest kropka po wewnętrznej stronie kolumny. Żaden cień nie stoi w rzędzie swojego obrazka. Nad kolumnami jest jedno zdanie polecenia: „Połącz każdy obrazek z jego cieniem.”; przy nim stoi wybrana postać (US-21).
- Obrazki to własny katalog tej karty: gładkie, uproszczone rysunki wektorowe z ciemnym konturem (od 2026-11-28 pozy Poziomu 4 to także oryginalne rysunki rastrowe użytkowniczki, US-42), w prawdziwych kolorach rzeczy (choinka zielona, jabłko czerwone, cytryna żółta), jednolitymi barwami, bez cieniowania (decyzja użytkowniczki 2026-11-20 po makiecie v2). Nie są to sylwetki z kratek katalogu szablonów ani ikony z „Który nie pasuje”. Karta nie zdradza nazwy obrazka.
- Cień to ten sam rysunek bez detali wewnątrz obrysu (okna, pestki, oczy), cały czarny, tej samej wielkości co obrazek. Obrazek i cień nie są obrócone ani odbite.
- Obrazki są zawsze w kolorze; karta nie ma przełącznika „Kolory”, bo czarny obrazek byłby swoim cieniem (decyzja 2026-11-20). Na drukarce czarno-białej kolory schodzą do odcieni szarości, a cień zostaje czarny.
- Odpowiedź jest jedna: żadne dwa cienie na karcie nie są takie same ani prawie takie same. Aplikacja zna pary i potrafi sprawdzić, że cienie karty różnią się wyraźnie (Business Logic); karta, która tego nie spełnia, nie jest pokazana.
- Karta nie ma kategorii (decyzja użytkowniczki 2026-11-20 po makiecie v2): rodzinę obrazków losuje generator. Nie ma też „Pokaż rozwiązanie”: parę obrazka z cieniem rodzic sprawdza okiem na kartce.
- Każde Generuj daje nową kartę: inne obrazki albo inną kolejność niż poprzednia karta.
- Karta zajmuje większą część strony A4, nie przekracza marginesu 10 mm i drukuje się jako jedna strona. Obrazki drukują się w kolorze, cienie na czarno, bez kresek odpowiedzi na kartce; postać przy poleceniu drukuje się w kolorze (US-21).
- Te same warunki na telefonie co w US-04: Generuj i Drukuj nie nachodzą na siebie, karta mieści się na A4 w szerokości i w długości, podgląd zostaje. Przeglądarki jak w US-04, w tym Brave.

### US-42: Rodzic wybiera poziom karty „Cienie”

- **Given** rodzic jest na stronie „Cienie”
- **When** wybierze poziom (Poziom 1–4)
- **Then** obrazki na karcie są tym bardziej do siebie podobne, im wyższy poziom

#### Acceptance Criteria

- Trudność rośnie z podobieństwa obrazków, nie z drobniejszego rysunku (decyzja użytkowniczki 2026-11-20 po makiecie v2): łatwy to 4 pary zupełnie różnych rzeczy z różnych rodzin (np. auto, domek, choinka, jabłko); średni to 5 par różnych rzeczy z jednej rodziny o podobnym kształcie (np. truskawka, gruszka, cytryna, pomarańcza, jabłko); trudny to 6 par wariantów jednej rzeczy, które różnią się szczegółem obrysu (np. kubek, kubek z dwoma uszami, filiżanka na spodku, szklanka, dzbanek). Od 2026-11-22 (GitHub 452) poziomy to numery: dawny łatwy, średni i trudny to Poziom 1, 2 i 3, a dochodzi najtrudniejszy Poziom 4: 6 par jednej rzeczy (np. kot, pies, królik, ptak, miś) w różnych pozach, z których każde dwie różnią się co najmniej jednym szczegółem obrysu (ogon w górze albo w dół, ucho postawione albo zgięte, łapka w górze albo na dole); żadna poza nie jest lustrzanym odbiciem innej (decyzja użytkowniczki 2026-11-22 po makiecie póz). Od 2026-11-28 pozy to także oryginalne rysunki użytkowniczki z arkuszy (koty, bałwanki, rakiety, stracharze; Business Logic „Pozy z arkuszy”). Od 2026-11-28 (GitHub 494) poziom rodziny wynika z pomiaru podobieństwa jej cieni, nie z rodzaju: Poziom 4 to rodziny z najbliższymi cieniami (motyle, autka, pozy zwierząt…), Poziom 2 z najbardziej różnymi; od GitHub 503 rodzina dostaje trudniejszy z dwóch poziomów, z miary cienia i z „wyglądu” (cień × kolor rysunku; Business Logic „Karta „Cienie””); koty, bałwanki, rakiety i stracharze przeszły z Poziomu 4 na 2 i 3. Poziomy nie mają wieku pod opisem (jak karty z M-5). Każdy wiersz listy poziomów ma nazwę i pół zdania o tym, co się zmienia. Reguły są w Business Logic.
- Zmiana poziomu przy pokazanej karcie od razu układa nową kartę (US-22).
- Każdy poziom mieści się na jednej stronie A4 z marginesem 10 mm.
- Poziom jest na pasku strony. Profil i ostatnie parametry pamiętają go same (US-08).

### US-43: Rodzic daje dziecku sudoku do rozwiązania na ekranie

> Dodane 2026-11-29 (M-8). Framing i klikalna makieta: `context/changes/interactive-cards-sudoku/` (`frame.md`, `mockup-notes.md`, strona tymczasowa `/mockup-sudoku.html`, już usunięta; skrypt `mockup.mts` zostaje). Użytkowniczka sprawdziła makietę sama na iPhonie i komputerze; test z dzieckiem jest po tym wpisie i rozstrzyga Open Questions 23–25. Wartości (wielkość pola, palety) są startowe.

- **Given** rodzic wygenerował kartę sudoku na stronie „Sudoku”
- **When** stuknie „Rozwiąż na ekranie” i poda urządzenie dziecku
- **Then** dziecko widzi tę samą planszę na całym ekranie, wstawia brakujące kształty albo cyfry stuknięciem, sprawdza planszę przyciskiem ✓, a za dobre rozwiązanie chwali je postać

#### Acceptance Criteria

- Przycisk „Rozwiąż na ekranie” stoi obok Drukuj na stronie sudoku i działa przy pokazanej karcie. Gra używa tej karty i ustawień z paska (rozmiar, poziom, „Kształty / Cyfry”, kolory; US-13, US-14), bez osobnych ustawień. Inne karty nie mają tego przycisku.
- Widok gry zajmuje cały ekran, bez paska ustawień, rogu profilu i stopki, i nie ma tekstu do czytania: plansza, pod nią (na szerokim ekranie obok) paleta z symbolami karty w kolejności ramki „Użyj:” i gumką oraz przycisk ✓. Polecenie karty dziecko może za to usłyszeć: obok strzałki wyjścia stoi przycisk z głośnikiem, bez tekstu, który czyta je głosem języka polecenia tylko po stuknięciu (Business Logic „Karty na ekranie”; decyzja 2026-12-20, GitHub 683).
- Rodzic wychodzi z widoku strzałką do tyłu w lewym górnym rogu albo Wstecz przeglądarki (także gestem wstecz). Gdy gra trwa (dziecko wstawiło coś na planszę i jej nie rozwiązało), oba wyjścia pytają rodzica w okienku „Gra trwa. Wyjść?” z dużym „Zostań” i mniejszym „Wyjdź”, żeby dziecko nie wyszło przypadkiem; przy pustej albo rozwiązanej planszy wychodzą od razu. Okienko jest jedynym tekstem widoku gry, bo czyta je rodzic (decyzja 2026-11-30, wcześniej przytrzymanie przycisku ok. 1 s, które rodzicowi wydało się nieintuicyjne). Po wyjściu strona pokazuje tę samą kartę, a Drukuj działa jak dotąd.
- Pola podane wyglądają inaczej niż pola dziecka (szare tło) i nie da się ich zmienić.
- Wstawianie działa na dwa sposoby naraz, bez przełącznika: symbol z palety, a potem stuknięcia w pola („stempel”; ponowne stuknięcie tym samym symbolem czyści pole, ponowne stuknięcie symbolu w palecie wyłącza stempel), albo pole, a potem symbol. Gumka działa tak samo i czyści pole. Nie ma przeciągania (decyzja 2026-11-29 po makiecie).
- Symbol, którego na planszy jest już tyle, ile ma rząd, zamienia się w palecie w puste, kreskowane pole z blado widocznym symbolem i nie da się go wybrać (nie szarzeje, bo niektóre symbole, np. księżyc, są same szare i dziecko brało je za zablokowane; decyzja 2026-12-02 po teście z dzieckiem); aktywny stempel takiego symbolu wyłącza się sam, a gumka i czyszczenie pola zwalniają symbol (decyzja 2026-12-01 po teście z dzieckiem na poziomie łatwym; wcześniej dało się go wstawić).
- Na komputerze działa też klawiatura: strzałki wybierają pole, cyfry 1–N wstawiają symbol w kolejności palety, Backspace czyści pole, Enter sprawdza.
- W trakcie gry karta nie mówi, czy pole jest dobre. Przycisk ✓ jest aktywny, gdy plansza jest pełna, a po sprawdzeniu dopiero po zmianie planszy. Sprawdzenie porównuje planszę z jedynym rozwiązaniem karty (US-12, US-13); sprawdzania samego, bez przycisku, nie ma (decyzja 2026-11-29 po makiecie).
- Po złym sprawdzeniu karta pokazuje bez słów, że coś nie gra, i nie zdradza dobrej odpowiedzi. Zły rząd albo pole ma ciągłą ramkę w bordowym kolorze motywu (`--destructive`), na każdej karcie na ekranie tak samo (GH 558). Wskazywanie złych pól potwierdził test z dzieckiem (decyzja 2026-12-06, Open Questions 23).
- Po dobrym rozwiązaniu wybrana postać (z profilu, z ostatnich parametrów albo z paska, także własny obrazek rodzica) wskakuje na planszę i cieszy się, a dookoła lecą gwiazdki; przy „Brak” są same gwiazdki. W trakcie gry postaci nie ma (decyzja 2026-11-29 po makiecie: postać stojąca przez całą grę nie miała celu). Po pochwale jest przycisk nowej planszy z tymi samymi ustawieniami.
- Kolory działają jak na karcie do druku: domyślnie czarne kontury, po włączeniu na pasku kredki kształtów (US-14). Przy cyfrach kolorów nie ma.
- Gra nie zapisuje niczego: zamknięcie widoku albo przeładowanie strony kończy grę, a profil i ostatnie parametry zostają bez zmian. Wynik dla rodzica i zapis trwającej gry to Open Questions 25.
- Plansza, paleta i ✓ mieszczą się bez przewijania na telefonie w pionie i w poziomie, na tablecie i na komputerze, a pole i przycisk palety są dość duże dla palca dziecka. Przeglądarki jak w US-04, w tym Brave.
- Druk nadal nie wymaga profilu i nie zmienia się; widok gry się nie drukuje.
- Strona „Jak to działa” mówi w wierszu sudoku jednym zdaniem, że kartę można rozwiązać na ekranie.

### US-44: Rodzic daje dziecku kartę „Kto ma więcej” do rozwiązania na ekranie

> Dodane 2026-12-02 (M-8, S-61). US-44–US-48 dokładają do widoku gry z US-43 pięć kart; zasady wspólne (pełny ekran, wyjście, brak tekstu, głośnik z poleceniem, brak oceny w trakcie, ✓, pochwała, brak zapisu) są w Business Logic „Karty na ekranie” i nie są tu powtarzane. Odpowiedź każdej karty to ta sama odpowiedź co na papierze (US-23, US-25, US-37, US-10, US-41).

- **Given** rodzic wygenerował kartę „Kto ma więcej”
- **When** stuknie „Rozwiąż na ekranie” i poda urządzenie dziecku
- **Then** dziecko widzi te same rzędy kupek, stuka w każdym rzędzie `<`, `>` albo `=`, sprawdza ✓, a za dobre rozwiązanie chwali je postać

#### Acceptance Criteria

- Przycisk „Rozwiąż na ekranie” stoi obok Drukuj i działa przy pokazanej karcie; gra używa tej karty i ustawień z paska (poziom, waluta, kolory), bez osobnych ustawień.
- Pole znaku w rzędzie i trzy duże przyciski `<`, `>`, `=` działają na dwa sposoby naraz jak paleta sudoku: znak, potem pola rzędów (stempel), albo pole, potem znak. Ponowne stuknięcie tym samym znakiem czyści pole. Czwarty przycisk to gumka (bez tekstu, jak w sudoku): działa tak samo jak znak, ale czyści: wybrana jako stempel czyści każdy stuknięty rząd, a po stuknięciu rzędu czyści go raz (decyzja 2026-12-07, GitHub 600). Znaków nie ubywa, bo ten sam znak może stać w kilku rzędach.
- ✓ jest aktywny, gdy w każdym rzędzie jest znak. Sprawdzenie porównuje znaki z odpowiedzią karty (US-23).
- Kupki i nominały wyglądają jak na papierze, z kolorami, gdy są włączone na pasku; widok nie dodaje tekstu.
- Strona „Jak to działa” mówi w wierszu karty jednym zdaniem, że można ją rozwiązać na ekranie.

### US-45: Rodzic daje dziecku kartę „Który nie pasuje” do rozwiązania na ekranie

- **Given** rodzic wygenerował kartę „Który nie pasuje”
- **When** stuknie „Rozwiąż na ekranie” i poda urządzenie dziecku
- **Then** dziecko stuka w każdym rzędzie obrazek, który nie pasuje, sprawdza ✓, a za dobre rozwiązanie chwali je postać

#### Acceptance Criteria

- Stuknięty obrazek dostaje grubą obwódkę w kolorze akcentu (jak zakreślenie na papierze); w rzędzie jest najwyżej jeden zaznaczony, stuknięcie innego przenosi obwódkę, a ponowne stuknięcie tego samego ją zdejmuje. Gumki nie ma: pomyłkę poprawia ponowne stuknięcie zaznaczonego obrazka (decyzja 2026-12-12, GitHub 613).
- ✓ jest aktywny, gdy w każdym rzędzie jest zaznaczony obrazek. Sprawdzenie porównuje wybory z odpowiedzią karty (US-25).
- Kolory z paska układają nową kartę jak dotąd (US-26); karta na ekranie jest tą, którą widać na stronie. Karta nie ma „Pokaż rozwiązanie”.
- Obrazki, rzędy i ich liczba są jak na papierze; pole stuknięcia obejmuje cały obrazek i ma co najmniej 56 px.
- Wiersz karty na stronie „Jak to działa” wspomina o ekranie.

### US-46: Rodzic daje dziecku kartę „Od najmniejszego” do rozwiązania na ekranie

- **Given** rodzic wygenerował kartę „Od najmniejszego”
- **When** stuknie „Rozwiąż na ekranie” i poda urządzenie dziecku
- **Then** dziecko przeciąga obrazki w rzędzie i wstawia je między inne, aż stoją od najmniejszego, sprawdza ✓, a za dobre rozwiązanie chwali je postać

#### Acceptance Criteria

- Dziecko przeciąga obrazek w rzędzie palcem albo myszą i wstawia go między inne; pozostałe obrazki przesuwają się, co widać już w trakcie przeciągania (zmiana 2026-12-05, decyzja użytkowniczki po próbie stukania: stuknięcie z kolejnym miejscem nie pozwalało poprawić obrazka w środku rzędu bez utraty następnych). Kolejność obrazków w rzędzie od lewej do prawej jest odpowiedzią dziecka; obrazki zaczynają w kolejności karty. Nie ma kropek, cyfr ani pola odpowiedzi: dziecko nie pisze. Obrazek zostaje w swoim rzędzie; upuszczenie poza rzędem, w tym samym miejscu albo przerwane przeciąganie niczego nie zmienia.
- Na komputerze działa też klawiatura: strzałki wybierają obrazek, spacja go podnosi i upuszcza, a przy podniesionym strzałki w lewo i w prawo przesuwają go w rzędzie; Enter sprawdza.
- Gumki nie ma: dziecko nie stawia znaków, tylko ustawia kolejność, a pomyłkę poprawia, przeciągając obrazek na inne miejsce (decyzja 2026-12-07, GitHub 600).
- ✓ jest aktywny, gdy w którymkolwiek rzędzie coś przesunięto i coś zmieniło się od ostatniego sprawdzenia; żaden rząd nie stoi na starcie w kolejności (US-37), więc rząd, którego dziecko nie ruszyło, wychodzi przy sprawdzeniu jako zły (decyzja 2026-12-18, GitHub 658). Sprawdzenie porównuje kolejność w każdym rzędzie z odpowiedzią karty (US-37).
- Obrazki rzędu pozostają w jednej skali na wspólnej linii dolnej, jak na papierze; kolory z paska nie zmieniają karty (US-38).
- Bez tekstu widok mówi dziecku, co robić: nad planszą stoi raz znak z trzema rosnącymi kropkami (od najmniejszej), a na starcie dłoń sunie z pierwszego obrazka na drugi i pokazuje przeciąganie, nie wskazując dobrego miejsca. Dłoń znika po pierwszym dotyku planszy albo klawiszu i wraca w nowej grze; przy ograniczonym ruchu w systemie stoi (decyzja 2026-12-18, GitHub 658).
- Wiersz karty na stronie „Jak to działa” wspomina o ekranie.

### US-47: Rodzic daje dziecku kartę Sekwencji do rozwiązania na ekranie

- **Given** rodzic wygenerował kartę Sekwencji
- **When** stuknie „Rozwiąż na ekranie” i poda urządzenie dziecku
- **Then** dziecko wstawia stuknięciem kształt albo liczbę w puste pola ciągów, sprawdza ✓, a za dobre rozwiązanie chwali je postać

#### Acceptance Criteria

- Paleta ma kształty karty w kolejności katalogu (w kolorach z paska, gdy kolory są włączone) i gumkę. Kształt wstawia się jak symbol w sudoku: kształt, potem pola (stempel), albo pole, potem kształt. Stempel wstawia kształt w każde puste pole, także w pole, w którym odpowiedzią jest liczba, jak pomyłka na papierze. Kształty nie zamieniają się w puste pola, bo ten sam kształt może stać w kilku miejscach.
- Liczby (Poziom 4) stoją w tej samej palecie co kształty, po nich, przed gumką, w kolejności rosnącej: każda liczba będąca odpowiedzią pustego pola karty (raz) i 4 obce liczby w granicach 1–20, wybrane najpierw z dziur między najmniejszą a największą odpowiedzią, a potem spoza tego zakresu, żeby lista nie składała się z samych odpowiedzi. Zestaw jest ten sam przez całą kartę i przy każdym polu. Liczbę wstawia się jak kształt (stempel albo pole, potem liczba), także w pole, w którym odpowiedzią jest kształt, jak pomyłkę na papierze; nie szarzeje, bo ta sama liczba może być odpowiedzią w kilku polach. Karta bez odpowiedzi liczbowej nie ma liczb w palecie (decyzja 2026-12-18, GitHub 636; wcześniej 2026-12-04, Open Questions 28).
- Pola podane wyglądają jak na papierze i nie da się ich zmienić; puste pole ma ramkę przerywaną.
- Od otwarcia widoku gry zaznaczone jest pierwsze puste pole. Po wstawieniu kształtu albo liczby w zaznaczone pole (pole, potem symbol) zaznaczenie przechodzi na następne puste pole w kolejności czytania, od początku, gdy dalej nie ma pustego; gdy pustych pól nie ma, na następne pole oznaczone jako złe po sprawdzeniu; bez takich pól zaznaczenie znika. Gumka po zaznaczeniu pola czyści je i zdejmuje zaznaczenie. Stempel i klawiatura komputera nie przesuwają zaznaczenia (decyzja 2026-12-19, GitHub 636).
- Paleta stoi na własnym panelu w kolorze tła motywu, więc odpowiedzi są wyraźnie oddzielone od planszy. Na ekranie obróconym w poziomie plansza jest tak wysoka, jak ekran, a panel stoi pośrodku miejsca między planszą a prawą krawędzią ekranu i układa przyciski w rzędach, po tyle w rzędzie, żeby wszystkie zmieściły się w wysokości (krótszy jest ostatni rząd, wyrównany do lewej); gumka i ✓ stoją pod nim. Przycisk palety jest mniej więcej tak duży jak pole planszy, nie mniejszy niż 44 px (w pionie najwyżej 56 px, w poziomie 128 px), więc odpowiedzi i pola wyglądają podobnie i oba dają się stuknąć; ✓ ma co najmniej 56 px (decyzja 2026-12-19, GitHub 636).
- ✓ jest aktywny, gdy wszystkie puste pola mają element. Sprawdzenie porównuje je z odpowiedzią karty (US-10); ciąg, który spełnia inną regułę z listy dająca tę samą odpowiedź, jest dobry, bo karta ma jedną odpowiedź.
- Wiersz karty na stronie „Jak to działa” wspomina o ekranie.

### US-48: Rodzic daje dziecku kartę „Cienie” do rozwiązania na ekranie

- **Given** rodzic wygenerował kartę „Cienie”
- **When** stuknie „Rozwiąż na ekranie” i poda urządzenie dziecku
- **Then** dziecko łączy dwoma stuknięciami obrazek z jego cieniem, sprawdza ✓, a za dobre rozwiązanie chwali je postać

#### Acceptance Criteria

- Dziecko stuka obrazek albo jego kropkę, potem cień albo jego kropkę (albo odwrotnie); między kropkami pojawia się gruba kreska w kolorze akcentu. Pierwsze stuknięcie zaznacza kropkę; stuknięcie tej samej kropki zdejmuje zaznaczenie, a innej kropki po tej samej stronie przenosi je. Nie ma przeciągania.
- Pod planszą jest gumka (przycisk bez tekstu, jak w sudoku). Gdy jest wybrana, stuknięcie kropki z kreską zdejmuje tę kreskę, a stuknięcie samej kreski w dowolnym miejscu jej długości (z zapasem na palec) też ją zdejmuje; przy skrzyżowaniu kresek znika ta, do której stuknięcie jest bliżej. Stuknięcie kropki bez kreski zdejmuje najbliższą kreskę, jeśli jest w zasięgu palca; poza zasięgiem żadnej kreski (także puste miejsce) nic nie robi; bez gumki środek kreski nic nie robi. Gumka zostaje wybrana, aż dziecko stuknie ją ponownie albo zdejmie ostatnią kreskę; bez żadnej kreski na planszy jest nieaktywna i nie da się jej wybrać (decyzja 2026-12-07, GitHub 600 i 603; 2026-12-18, GitHub 659).
- Kropka ma najwyżej jedną kreskę. Stuknięcie połączonej kropki, gdy nic nie jest zaznaczone, zdejmuje jej kreskę; kreska do kropki, która już ma kreskę, przejmuje ją (stara kreska znika). Pole stuknięcia to cała połowa rzędu (obrazek albo cień z kropką), co najmniej 56 px (decyzja 2026-12-06, Open Questions 27).
- Po złym sprawdzeniu złe kreski są bordowe (kolor błędu innych kart), bez pokazania dobrej pary.
- ✓ jest aktywny, gdy każdy obrazek ma kreskę. Sprawdzenie porównuje pary z odpowiedzią karty (US-41).
- Obrazki są w kolorze, cienie czarne, jak na papierze; karta nie ma „Pokaż rozwiązanie”.
- Wiersz karty na stronie „Jak to działa” wspomina o ekranie.

### US-49: Rodzic daje dziecku kartę „Zegar” w trybie Połącz do rozwiązania na ekranie

> US-49–US-52 dokładają do widoku gry cztery kolejne karty (decyzja 2026-12-14, GitHub 620–623). Zasady wspólne są w Business Logic „Karty na ekranie” i nie są tu powtarzane. Odpowiedź każdej karty to ta sama odpowiedź co na papierze (US-33, US-35, US-39, US-31).

- **Given** rodzic wygenerował kartę „Zegar” w trybie Połącz
- **When** stuknie „Rozwiąż na ekranie” i poda urządzenie dziecku
- **Then** dziecko łączy dwoma stuknięciami każdą tarczę z zegarem cyfrowym tej samej godziny, sprawdza ✓, a za dobre rozwiązanie chwali je postać

#### Acceptance Criteria

- Gra kreską jest w trybie Połącz. Odczytaj ma własną grę (US-53), a w Dorysuj (rysowanie wskazówek) „Rozwiąż na ekranie” jest ukryte. Karta ma tag „Interaktywna”, a pora dnia przy „24 h” zostaje pod tarczą w widoku gry (jedyny tekst widoku).
- Kreska działa jak w „Cieniach” (US-48): tarcza albo jej kropka, potem zegar cyfrowy albo jego kropka (albo odwrotnie); zaznaczenie, zdejmowanie kreski, przejmowanie kropki i gumka tak samo. Pole stuknięcia co najmniej 56 px.
- ✓ jest aktywny, gdy każda tarcza ma kreskę. Sprawdzenie porównuje pary z odpowiedzią karty (US-33); złe kreski są bordowe, bez pokazania dobrej pary.
- Tarcze, zegary cyfrowe i ich kolejność są jak na papierze, z poziomem i „24 h” z paska.
- Wiersz karty na stronie „Jak to działa” wspomina o ekranie w trybach Odczytaj i Połącz.

### US-50: Rodzic daje dziecku kartę kodowania do rozwiązania na ekranie

- **Given** rodzic wygenerował kartę kodowania
- **When** stuknie „Rozwiąż na ekranie” i poda urządzenie dziecku
- **Then** w trybie Zapisz dziecko wstawia strzałki drogi w pola pod kratką, w trybie Wykonaj prowadzi postać po kratce zgodnie ze strzałkami, aż droga skończy się na obrazku; sprawdza ✓, a za dobre rozwiązanie chwali je postać

#### Acceptance Criteria

- Kratka, przeszkody, postać na starcie (przy „Brak” kółko „Start”), meta albo trzy obrazki są jak na papierze; postać na starcie jest częścią zadania, nie tylko pochwały.
- Zapisz, Poziomy 1–3: paleta ma cztery strzałki (→ ← ↑ ↓) i gumkę; strzałkę wstawia się jak symbol w sudoku (strzałka, potem pola, albo pole, potem strzałka). Pola przykładu są polami podanymi i nie da się ich zmienić.
- Zapisz, Poziom 4: pole przyjmuje polecenie „n →” i ma dwie części, liczbę i strzałkę. Pod polami są zawsze dwie palety: liczby 1–9 oraz strzałki z gumką. Liczbę i strzałkę wstawia się osobno, tak samo jak strzałkę na Poziomach 1–3; ponowne stuknięcie pola tym samym stemplem czyści tę część, gumka czyści całe pole. Pole jest pełne, gdy ma liczbę i strzałkę.
- Zapisz, pole, potem symbol: od otwarcia widoku gry zaznaczone jest pierwsze puste pole dziecka, więc dziecko od razu wstawia strzałki; stuknięcie zaznaczonego pola zdejmuje zaznaczenie i paleta działa jak stempel. Po wypełnieniu pustego pola zaznaczenie przechodzi na następne puste pole dziecka (pola przykładu są pomijane, a gdy dalej nie ma pustego, od początku); na Poziomie 4 dopiero, gdy pole ma liczbę i strzałkę. Strzałka wpisana w pole, które było już pełne (poprawianie), przenosi zaznaczenie na następne błędne pole ze sprawdzenia, a gdy żadnego nie ma, na następne puste; bez oznaczonych błędnych pól na następne pole dziecka, także pełne. Liczba na Poziomie 4 i gumka zostawiają zaznaczenie na miejscu.
- Wykonaj: dziecko prowadzi postać po kratce, stukając sąsiednie kratki albo prowadząc palcem, tak jak w „Labiryntu liczbowym” (US-51). Droga zaczyna się na starcie, nie wchodzi na przeszkodę ani na kratkę, na której już była, i nie ma więcej kroków niż strzałek; stuknięcie wcześniejszej kratki ucina ją do tej kratki. Droga jest swobodna: widok niczego nie ocenia w trakcie. Postać stoi na końcu drogi i idzie z nią; przy „Brak” kółko „Start” zostaje na starcie, a na końcu linii drogi stoi mała kropka. Strzałki pod planszą zapalają się według zrobionych kroków (Poziom 4: polecenie „n →” po swoich n krokach), bez względu na to, czy droga jest dobra. Obrazka nie stuka się: odpowiedzią jest obrazek, na którym droga się kończy.
- ✓ jest aktywny, gdy każde pole ma strzałkę (Zapisz) albo droga ma wszystkie kroki (Wykonaj). Pól jest tyle, ile kroków (Poziom 4: poleceń) jedynej najkrótszej drogi, więc sprawdzenie porównuje pola z drogą karty (US-35). W Wykonaj kartę rozwiązuje tylko droga równa drodze karty; inna, także kończąca się na dobrym obrazku, jest zła. Zła droga ma pierwszą kratkę poza drogą karty w ciągłej bordowej ramce, a drogę od niej w bordowym `--destructive`; dobra droga nie jest pokazana, a ucięcie drogi przed tą kratką zdejmuje ramkę. Po dobrej drodze pochwała jest od razu (decyzja 2026-12-19, GitHub 657).
- Zapisz, sprawdzenie: po ✓ postać idzie po wpisanych strzałkach, pole po polu, i staje przed przeszkodą albo brzegiem kratki; bez postaci („Brak”) kółko „Start” zostaje na starcie, a buduje się sama linia drogi z kropką na końcu. W czasie chodu pola, paleta i ✓ odpoczywają, a ramki i pochwała pokazują się dopiero po nim. Każde pole dziecka różne od polecenia karty (Poziom 4: liczba albo strzałka) dostaje ciągłą bordową ramkę jak złe pole sudoku, a pierwsze z nich jest zaznaczone; nie ma pochwały. Dobra odpowiedź nie jest pokazana. Pole, które dziecko zmieni, traci ramkę, pozostałe zachowują swoją aż do kolejnego sprawdzenia; poprawianie opisuje akapit o polu, potem symbolu. Po dobrym sprawdzeniu, po chodzie, jest pochwała (decyzje 2026-12-15, 2026-12-16, 2026-12-18 i 2026-12-20, GitHub 621, 659 i 657).
- Wiersz karty na stronie „Jak to działa” wspomina o ekranie.

### US-51: Rodzic daje dziecku „Labirynt liczbowy” do rozwiązania na ekranie

- **Given** rodzic wygenerował „Labirynt liczbowy”
- **When** stuknie „Rozwiąż na ekranie” i poda urządzenie dziecku
- **Then** dziecko prowadzi drogę od startu, stukając kolejne sąsiednie kratki albo prowadząc palcem, sprawdza ✓, a za dobre rozwiązanie chwali je postać

#### Acceptance Criteria

- Droga zaczyna się na starcie. Stuknięcie kratki sąsiedniej (bez skosów) z końcem drogi przedłuża drogę. Stuknięcie kratki wcześniej na drodze ucina drogę do niej. Stuknięcie innej kratki nic nie robi. Droga kończy się na mecie: dalej da się ją tylko uciąć. Nie ma gumki ani przycisku cofania (decyzja 2026-12-14, GitHub 622).
- Stuknięcie z zapasem: stuknięcie, które nie trafia w kratkę drogi ani w wolną kratkę obok końca drogi, ale leży do 1,5 kratki od środka końca drogi, przedłuża drogę o najbliższą wolną kratkę obok końca. Kratki drogi ucina się tylko stuknięciem w nie same.
- Prowadzenie palcem działa obok stuknięć: palec (albo mysz) położony na kratce drogi albo na kratce, którą stuknięcie przedłuża drogę, a potem przeciągany, dokłada każdą wolną kratkę obok końca drogi, na którą wejdzie, a cofnięty na wcześniejszą kratkę drogi ucina drogę do niej. Plansza się wtedy nie przewija.
- Droga to gruba, półprzezroczysta linia w kolorze akcentu przez środki kratek, pod liczbami, a kratki drogi mają blade tło akcentu; liczby zostają czytelne. Koniec drogi ma pulsujące kółko, dopóki droga nie doszła do mety.
- W trakcie gry karta nie ocenia kratek: droga może wejść na pułapkę, jak ołówek na papierze.
- ✓ jest aktywny, gdy droga doszła do mety, a po sprawdzeniu dopiero po zmianie drogi. Sprawdzenie porównuje drogę dziecka z jedyną drogą karty (US-39).
- Po złym sprawdzeniu pierwsza kratka drogi dziecka poza drogą karty (pierwsza, której liczba nie jest następną po poprzedniej) ma ciągłą bordową ramkę jak złe pole sudoku, a droga od tej kratki do mety staje się bordowa. Dobra droga nie jest pokazana. Ucięcie drogi przed tą kratką zdejmuje ramkę i bordowy kolor.
- Kratka i liczby są jak na papierze, z poziomem z paska: grube ramki startu i mety oraz napisy „Start” nad kratką i „Meta” pod nią (część karty z papieru, nie polecenie).
- Na komputerze działa też klawiatura: strzałka przedłuża drogę o kratkę w tę stronę albo, gdy tam stoi poprzednia kratka drogi, ucina ostatnią kratkę; Backspace ucina ostatnią kratkę; Enter sprawdza.
- Plansza i ✓ mieszczą się bez przewijania na telefonie w pionie i w poziomie. Kratka Poziomów 4 i 6 jest na telefonie mniejsza niż pole 56 px innych kart; wyrównują to stuknięcie z zapasem i prowadzenie palcem (pomiary: `context/changes/number-maze-on-screen/mockup-decisions.md`).
- Wiersz karty na stronie „Jak to działa” wspomina o ekranie.

### US-52: Rodzic daje dziecku krzyżówkę matematyczną do rozwiązania na ekranie

- **Given** rodzic wygenerował krzyżówkę matematyczną
- **When** stuknie „Rozwiąż na ekranie” i poda urządzenie dziecku
- **Then** dziecko stuka puste pole, wpisuje liczbę klawiaturą cyfr, sprawdza ✓, a za dobre rozwiązanie chwali je postać

#### Acceptance Criteria

- Stuknięcie pustego pola je zaznacza (ramka w kolorze akcentu). Klawiatura cyfr pod planszą ma dwa rzędy: 1–5 i cofnięcie, 6–0 i „gotowe”, bez tekstu; w poziomie stoi z boku planszy jako siatka 3 × 4. Jest zawsze widoczna, a bez zaznaczonego pola jej klawisze są nieaktywne. Cyfra dopisuje się do liczby w polu, najwyżej trzy cyfry; zero na początku liczby zastępuje następna cyfra. Klawiatura jest częścią widoku gry, nie klawiaturą systemu (decyzja 2026-12-14, Open Questions 32).
- Wpis kończy „gotowe” (zdejmuje zaznaczenie), stuknięcie innego pustego pola (zaznacza tamto), stuknięcie zaznaczonego pola albo miejsca poza pustymi polami. Po zaznaczeniu pola, które ma już liczbę, pierwsza cyfra zastępuje całą liczbę, a cofnięcie usuwa ostatnią cyfrę.
- Liczby podane, znaki i „=” stoją na szarym tle jak pola podane sudoku, zakreskowane miejsca jak na papierze; nie da się ich zmienić. Liczba dziecka jest w kolorze akcentu. „Pokaż rozwiązanie” z paska nie przechodzi do widoku gry.
- Każdy poziom ma grę na każdym urządzeniu. Gdy kratka planszy jest na ekranie mniejsza niż ok. 40 px (telefon od Poziomu 3, w poziomie od Poziomu 1), stuknięcie pustego pola przybliża planszę wokół niego do kratki ok. 48 px; plansza przesuwa się palcem, dwa palce ją przybliżają i oddalają, a przycisk z lupą (bez tekstu) wraca do całej planszy. Wartości są startowe, z makiety.
- ✓ jest aktywny, gdy każde puste pole ma liczbę. Sprawdzenie porównuje pola z jedynym rozwiązaniem karty (US-31); złe pole ma bordową ramkę, bez dobrej liczby.
- Wiersz karty na stronie „Jak to działa” wspomina o ekranie.

### US-53: Rodzic daje dziecku kartę „Zegar” w trybie Odczytaj do rozwiązania na ekranie

- **Given** rodzic wygenerował kartę „Zegar” w trybie Odczytaj
- **When** stuknie „Rozwiąż na ekranie” i poda urządzenie dziecku
- **Then** dziecko wpisuje klawiaturą cyfr godzinę i minuty każdej z sześciu tarcz, sprawdza ✓, a za dobre rozwiązanie chwali je postać

#### Acceptance Criteria

- Widok pokazuje jedną dużą tarczę, a pod nią pola godziny i minut z dwukropkiem. Pasek sześciu małych tarcz z wpisanymi godzinami stoi nad tarczą; stuknięcie małej tarczy ją pokazuje. Przy „24 h” nad polami stoi słowo pory dnia, jedyny tekst widoku.
- W poziomie i na komputerze widok jest jednym zwartym blokiem na środku ekranu: po lewej duża tarcza, tuż przy niej strzałka wyjścia i głośnik, po prawej panel z paskiem małych tarcz, polami z ✓ obok i klawiaturą cyfr w dwóch rzędach po sześć klawiszy.
- Przy dole dużej tarczy, po bokach, stoją strzałki do poprzedniej i następnej tarczy, w pionie przy brzegach ekranu. Zaznaczają jej pole godziny; na pierwszej i ostatniej tarczy strzałka bez celu jest nieaktywna. Gestów nie ma.
- Obok pory dnia stoi mały głośnik: stuknięcie słowa albo ikony czyta samo słowo („rano”), nigdy godzinę, drugie stuknięcie przerywa. Zasady głosu są jak w głośniku z poleceniem; bez głosu języka strony zostaje samo słowo.
- Od otwarcia zaznaczone jest pole godziny pierwszej tarczy. Gdy po wpisanej godzinie żadna cyfra już się nie zmieści („7”, „12”), zaznaczenie samo przechodzi na minuty; po „0” i „1”, a przy „24 h” też po „2”, czeka. Po minutach tarcza sama się nie zmienia.
- Ostatni klawisz to „dalej” (→). Prowadzi z godziny do minut, a z minut do następnej tarczy z pustym polem albo oznaczonej jako zła, od początku, gdy dalej takiej nie ma; gdy nie ma żadnej, zdejmuje zaznaczenie. W pustych minutach jest nieaktywny, żeby dziecko nie przeskoczyło minut; tarczę pomija się strzałką albo paskiem.
- Pole przyjmuje najwyżej dwie cyfry. Klawisz cyfry, z której nie powstanie godzina ani minuta, jest nieaktywny: godzina do 12, przy „24 h” do 23, minuty do 59. Zakres nie zależy od odpowiedzi ani od poziomu. Jedna cyfra minut dostaje na koniec wpisu zero z przodu („5” → „05”).
- Po zaznaczeniu pola, które ma już cyfry, pierwsza cyfra zastępuje całość, a cofnięcie usuwa ostatnią. Cofnięcie w pustych minutach wraca do godziny.
- ✓ jest aktywny, gdy każde pole ma cyfrę. Sprawdzenie porównuje godziny z odpowiedzią karty (US-33, US-34): bez „24 h” 1:00–12:59, z „24 h” godzina 24-godzinna zgodna z porą dnia.
- Zła tarcza ma bordową ramkę wokół obu pól i na małej tarczy, bez wskazania, czy zła jest godzina, czy minuty, i bez dobrej odpowiedzi. Widok pokazuje pierwszą złą tarczę z zaznaczonym polem godziny. Zmiana jej pola zdejmuje ramkę.
- Na komputerze działa też klawiatura: cyfry i Backspace jak klawiatura cyfr, Enter jak „dalej”, a bez zaznaczonego pola sprawdza; strzałki w lewo i w prawo przechodzą między polami, w górę i w dół między tarczami.
- Klawiatura nie zasłania tarczy ani pól. Mała tarcza i klawisz mają co najmniej 52 px, na najmniejszych telefonach w poziomie co najmniej 48 px.
- W trybie Dorysuj „Rozwiąż na ekranie” jest ukryte.
- Wiersz karty na stronie „Jak to działa” wspomina o ekranie w trybach Odczytaj i Połącz.

### US-54: Rodzic generuje kartę „Policz” do druku

> M-9, S-79. Kształt karty ustaliła użytkowniczka na makiecie (`context/changes/count-card/`); wartości w Business Logic są startowe i zostają potwierdzone na wydruku (Open Questions 33).

- **Given** rodzic otworzył z katalogu stronę „Policz”
- **When** uruchomi generowanie
- **Then** otrzymuje gotową do wydruku kartę A4 z rozrzuconymi obrazkami; dziecko liczy je i pokazuje, ile ich jest: kropkami, zakreśloną liczbą albo wpisaną liczbą

#### Acceptance Criteria

- Na Poziomach 1–2 karta ma cztery rzędy, jeden pod drugim. W rzędzie po lewej leżą rozrzucone obrazki jednego rodzaju, a po prawej jest miejsce na odpowiedź, zgodne z wyborem „Odpowiedź” (US-55).
- Na Poziomach 3–4 karta ma jedno duże pole z wymieszanymi obrazkami kilku rodzajów. Pod polem stoi po jednym obrazku każdego rodzaju, a pod nim puste pole; dziecko wpisuje tam, ile takich obrazków jest w dużym polu. Obrazek pod polem pokazuje, co liczyć, i sam się nie liczy.
- Co liczyć, pokazuje obrazek, nie nazwa: na kartce jest jedno polecenie bez nazw rzeczy, takie samo dla każdego zestawu obrazków (zdania w Business Logic). Przy poleceniu stoi wybrana postać (US-21).
- „Takie same” znaczy identyczne: ten sam rysunek, w tej samej wielkości, bez obrotu i odbicia. Dwa różne rysunki jednej rzeczy nigdy nie stoją na jednej karcie.
- Odpowiedź jest jedna w rzędzie, a na Poziomach 3–4 jedna dla każdego rodzaju: obrazki się nie stykają ani nie zasłaniają i leżą w całości w swoim polu. Aplikacja zna liczby i potrafi je sprawdzić; karta, która łamie reguły, nie jest pokazana.
- Karta nie ma kategorii ani „Pokaż rozwiązanie”: rodzic sprawdza wynik, licząc obrazki na kartce.
- Każde Generuj daje nową kartę: inne obrazki, inne liczby albo inne rozłożenie niż poprzednia karta.
- Karta zajmuje większą część strony A4, nie przekracza marginesu 10 mm i drukuje się jako jedna strona. Domyślnie druk jest czarny; po włączeniu kolorów (US-55) obrazki drukują się w kolorach; bez odpowiedzi na kartce, a postać przy poleceniu drukuje się w kolorze (US-21).
- Te same warunki na telefonie co w US-04: Generuj i Drukuj nie nachodzą na siebie, karta mieści się na A4 w szerokości i w długości, podgląd zostaje. Przeglądarki jak w US-04, w tym Brave.

### US-55: Rodzic wybiera poziom i „Odpowiedź” karty „Policz” i włącza kolory

- **Given** rodzic jest na stronie „Policz”
- **When** wybierze poziom (Poziom 1–4), „Odpowiedź” albo włączy kolory
- **Then** karta ma zakres liczenia i układ zgodne z poziomem, miejsce na odpowiedź i polecenie zgodne z „Odpowiedzią”, a obrazki mają kolory po włączeniu kolorów

#### Acceptance Criteria

- Poziom mówi, co i do ilu dziecko liczy, a „Odpowiedź”, jak pokazuje wynik; te dwa wybory są niezależne, bo dziecko, które liczy do 10, może jeszcze nie znać cyfr.
- Poziomy to numery bez nazw wieku i bez wieku pod opisem: Poziom 1 do 5, jeden rodzaj w rzędzie; Poziom 2 do 10, jeden rodzaj w rzędzie; Poziom 3 do 10, cztery rodzaje wymieszane; Poziom 4 do 20, trzy rodzaje wymieszane. Każdy wiersz listy poziomów ma nazwę i pół zdania o tym, co się zmienia. Domyślny jest Poziom 1.
- „Odpowiedź” ma trzy wartości: „Narysuj kropki” (dziecko nie zna cyfr), „Zakreśl liczbę” (zna cyfry, ale ich nie pisze) i „Wpisz liczbę” (pisze cyfry). Domyślna jest „Narysuj kropki”. Wybiera się ją na pasku z listy, tak jak tryb zegara (US-34).
- „Odpowiedź” jest na pasku tylko na Poziomach 1–2. Na Poziomach 3–4 dziecko zawsze wpisuje liczbę; wybrana wcześniej „Odpowiedź” zostaje zapamiętana i wraca po powrocie na Poziom 1 albo 2.
- Przy „Zakreśl liczbę” trzy liczby stoją rosnąco w jednej wspólnej ramce, oddzielone od obrazków; dokładnie jedna z nich to liczba obrazków w rzędzie.
- Zmiana poziomu przy pokazanej karcie od razu układa nową kartę (US-22). Zmiana „Odpowiedzi” zostawia te same obrazki w tych samych miejscach; zmienia się tylko miejsce na odpowiedź i polecenie.
- Kolory to osobny przełącznik na pasku, niezależny od poziomu, domyślnie wyłączony. Włączony daje obrazkom ich naturalne kolory; wszystkie obrazki jednego rodzaju mają te same. Przełącznik zostawia tę samą kartę.
- Każdy poziom i każda „Odpowiedź” mieści się na jednej stronie A4 z marginesem 10 mm.
- Profil i ostatnie parametry pamiętają poziom, „Odpowiedź” i kolory (US-08).

### US-56: Rodzic daje dziecku kartę „Policz” do rozwiązania na ekranie

- **Given** rodzic wygenerował kartę „Policz”
- **When** stuknie „Rozwiąż na ekranie” i poda urządzenie dziecku
- **Then** dziecko liczy obrazki, podaje, ile ich jest, sprawdza ✓, a za dobre rozwiązanie chwali je postać

#### Acceptance Criteria

- Gra jest na wszystkich czterech poziomach i przy każdej „Odpowiedzi”. Obrazki, ich miejsca, liczby, „Odpowiedź” i kolory są te same co na karcie na stronie.
- Poziomy 1–2: widok pokazuje jeden rząd naraz, na dużym polu. Nad nim stoi pasek czterech rzędów: obrazek rzędu i odpowiedź dziecka. Stuknięcie w pasku pokazuje ten rząd; strzałki po bokach odpowiedzi prowadzą do poprzedniego i następnego, a strzałka bez celu jest nieaktywna.
- „Narysuj kropki”: stuknięcie w puste miejsce pola stawia tam kropkę, stuknięcie w kropkę ją zdejmuje. Kropki się nie stykają: postawiona tuż obok innej staje w najbliższym wolnym miejscu. Liczy się liczba kropek, nie ich miejsce.
- „Zakreśl liczbę”: trzy liczby z karty to trzy duże przyciski; wybrana ma ramkę, a stuknięcie innej zmienia wybór.
- „Wpisz liczbę” i Poziomy 3–4: dziecko wpisuje liczbę klawiaturą cyfr, najwyżej dwie cyfry, bez zera na początku. Granica nie zależy od poziomu ani od odpowiedzi. Po powrocie do wpisanej liczby pierwsza cyfra zastępuje całość, a cofnięcie usuwa ostatnią. Ostatni klawisz „dalej” (→) prowadzi do następnego rzędu albo rodzaju bez odpowiedzi lub oznaczonego jako zły.
- Poziomy 3–4: widok pokazuje całe pole z wymieszanymi obrazkami, a pod nim po jednym polu odpowiedzi z obrazkiem każdego rodzaju. Stuknięcie pola je zaznacza.
- Stuknięty obrazek blednie, drugie stuknięcie to cofa. Odhaczanie pomaga pamiętać, co już policzone: niczego nie wpisuje, ✓ go nie sprawdza, a widok nie podaje, ile obrazków jest odhaczonych.
- ✓ jest aktywny, gdy każdy rząd albo rodzaj ma odpowiedź. Zła odpowiedź ma bordową ramkę, także w pasku, bez dobrej liczby i bez wskazania, czy jest za dużo, czy za mało. Widok pokazuje pierwszą złą. Zmiana odpowiedzi zdejmuje jej ramkę, a ✓ czeka na zmianę.
- W poziomie i na komputerze obrazki stoją po lewej, a pasek, odpowiedź, klawiatura i ✓ po prawej.
- Klawisze, przyciski liczb i pola odpowiedzi mają co najmniej 52 px. Strzałki po bokach odpowiedzi mają na telefonie 44 px, bo do rzędu prowadzi też stuknięcie w pasku. Obrazek może być mniejszy: na telefonie na Poziomie 4 ma ok. 25–30 px, bo odhaczanie jest tylko pomocą.
- Na komputerze działa też klawiatura: cyfry i Backspace jak klawiatura cyfr, Enter jak „dalej”, a gdy wszystko jest wpisane, sprawdza; strzałki w lewo i w prawo przechodzą między rzędami albo rodzajami.
- Karta ma tag „Interaktywna”, a jej wiersz na stronie „Jak to działa” wspomina o ekranie.

### US-57: Rodzic generuje kartę „Sklepik” do druku

> M-9, S-82. Kształt karty jest na makiecie (`context/changes/shop-card/`); wartości w Business Logic są startowe i zostają potwierdzone na wydruku (Open Questions 34).

- **Given** rodzic otworzył z katalogu stronę „Sklepik”
- **When** uruchomi generowanie
- **Then** otrzymuje gotową do wydruku kartę A4: po lewej towary z metkami, po prawej kupki pieniędzy w innej kolejności; dziecko łączy kreską cenę z kupką, która jest dokładnie tyle warta

#### Acceptance Criteria

- Kartka ma jedno polecenie („Ile zapłacisz? Połącz cenę z potrzebnymi pieniędzmi.”), przy którym stoi wybrana postać (US-21), a pod nim tyle samo towarów i kupek. Nie ma kupki bez pary.
- Odpowiedź jest jedna: ceny na karcie się nie powtarzają, a każda kupka jest warta dokładnie tyle, ile jedna z cen. Aplikacja zna pary i potrafi je sprawdzić; karta, która łamie reguły, nie jest pokazana.
- Żadna kupka nie stoi w rzędzie swojego towaru.
- Cena pasuje do towaru: każdy towar ma przedział cen osobno w każdej walucie. Towary na karcie są różne; pojazdy, dinozaury i roboty to zabawki.
- Towary nie mają na kartce nazw. Karta nie ma kategorii, działów sklepu ani „Pokaż rozwiązanie”: rodzic sprawdza wynik, licząc pieniądze.
- Każde Generuj daje nową kartę: inne towary, ceny, kupki albo inną kolejność niż poprzednia karta.
- Karta zajmuje większą część strony A4, nie przekracza marginesu 10 mm i drukuje się jako jedna strona. Domyślnie druk jest czarny; po włączeniu kolorów (US-58) towary i pieniądze drukują się w kolorach. Postać przy poleceniu drukuje się zawsze w kolorze (US-21).
- Te same warunki na telefonie co w US-04: Generuj i Drukuj nie nachodzą na siebie, karta mieści się na A4 w szerokości i w długości, podgląd zostaje. Przeglądarki jak w US-04, w tym Brave.

### US-58: Rodzic wybiera poziom i walutę karty „Sklepik” i włącza kolory

- **Given** rodzic jest na stronie „Sklepik”
- **When** wybierze poziom (Poziom 1–4) albo walutę, albo włączy kolory
- **Then** karta ma ceny i kupki zgodne z poziomem i walutą, a towary i pieniądze mają kolory po włączeniu kolorów

#### Acceptance Criteria

- Poziom 1 jest dla dziecka, które zna cyfry, ale jeszcze nie dodaje: kupka to same jedynki albo jedna sztuka warta 2 lub 5, a towary to drobiazgi. Od Poziomu 2 dziecko dodaje kilka sztuk.
- Poziomy to numery bez wieku pod opisem: Poziom 1 „ceny do 5, jeszcze bez dodawania”, Poziom 2 „ceny do 10”, Poziom 3 „ceny do 20”, Poziom 4 „ceny do 50”. Domyślny jest Poziom 1.
- Waluta to osobny wybór na pasku: złote, euro, dolary albo funty, z tą samą walutą domyślną języka strony co w „Kto ma więcej”. Wybór na jednej karcie nie zmienia drugiej. Grosze, centy, pensy i reszta nie występują.
- Zmiana poziomu albo waluty przy pokazanej karcie od razu układa nową kartę (US-22).
- Kolory to osobny przełącznik na pasku, niezależny od poziomu, domyślnie wyłączony. Wyłączone: towary to rysunki w jasnych odcieniach szarości (decyzja 2026-12-31, GitHub 819), a pieniądze czarny kontur. Włączone: kolorowe rysunki i kolorowe pieniądze. Przełącznik zostawia tę samą kartę.
- Profil i ostatnie parametry pamiętają poziom, walutę i kolory (US-08).

### US-59: Rodzic wybiera kształt labiryntu

- **Given** rodzic jest na stronie „Labirynt”
- **When** wybierze na pasku „Kształt”
- **Then** otrzymuje labirynt w tym kształcie, na wybranym poziomie, gotowy do wydruku na jednej stronie A4

#### Acceptance Criteria

- Kształtów jest sześć: Kwadraty, Plaster miodu, Koło, Serce, Sześciany i Duży sześcian. Domyślne są Kwadraty. To jedna lista gotowych kształtów, bez osobnego wyboru pola i obrysu.
- Na Poziomie 1 lista ma tylko Kwadraty i Plaster miodu, od Poziomu 2 wszystkie sześć (decyzja 2026-12-31).
- Kształt, którego poziom nie ma, zostaje zapamiętany. Karta i pasek używają wtedy Kwadratów, a po powrocie na wyższy poziom kształt wraca.
- Każdy kształt ma dokładnie jedną drogę od startu do mety i nie ma pól, do których nie da się dojść.
- Szerokość alejki zależy od poziomu, a nie od kształtu. Wyjątkiem jest Koło, które od Poziomu 3 ma węższą alejkę (decyzja 2027-01-01). Droga w Kole, Sercu, Sześcianach i Dużym sześcianie jest zwykle trochę krótsza niż w Kwadratach na tym samym poziomie.
- Zmiana kształtu przy pokazanej karcie od razu daje nową kartę (US-22).
- Sześciany i Duży sześcian mają na podglądzie i na wydruku stałe jasne cienie na bocznych ścianach. To część rysunku, a nie kolory: przełącznika nie ma.
- Profil i ostatnie parametry pamiętają poziom i kształt (US-08). Zapis bez kształtu czyta się jako Kwadraty.
- Kształty są tylko na karcie „Labirynt”, nie w „Labiryncie liczbowym”. Nie ma trójkątów, domu ani kształtów sezonowych.

### US-60: Rodzic generuje kartę „Brakujący element” do druku

> M-9, S-81. Kształt karty ustaliła użytkowniczka na wydrukowanej makiecie (`context/changes/missing-piece/`); działanie z dzieckiem sprawdza wydruk próbny (Open Questions 35).

- **Given** rodzic otworzył z katalogu stronę „Brakujący element”
- **When** uruchomi generowanie
- **Then** otrzymuje gotową do wydruku kartę A4 z trzema zagadkami: w każdym obrazku brakuje kwadratowego kawałka, a obok stoją cztery kawałki, z których pasuje dokładnie jeden

#### Acceptance Criteria

- Kartka ma jedno polecenie („Którego kawałka brakuje? Zakreśl go.”), przy którym stoi wybrana postać (US-21), a pod nim trzy zagadki. Każda ma obrazek o boku 7 cm z dziurą i cztery kawałki dokładnie tej wielkości co dziura.
- Odpowiedź jest jedna: pasuje kawałek wycięty z dziury, a trzy błędne nie pasują do obrazka wokół niej. Błędne kawałki są z tego samego obrazka, więc dobrego nie zdradza sam kolor. Aplikacja zna odpowiedź i potrafi ją sprawdzić; karta, która łamie reguły, nie jest pokazana.
- Karta drukuje się zawsze w kolorze, bez przełącznika. Wydrukowana na drukarce czarno-białej też ma jedną dobrą odpowiedź.
- Trzy obrazki na karcie są z różnych rodzin rysunków, a dobre kawałki nie stoją we wszystkich zagadkach na tym samym miejscu.
- Karta nie ma nazw rzeczy, kategorii ani „Pokaż rozwiązanie”.
- Każde Generuj daje inną kartę niż poprzednia.
- Karta nie przekracza marginesu 10 mm i drukuje się jako jedna strona.
- Te same warunki na telefonie co w US-04: Generuj i Drukuj nie nachodzą na siebie, karta mieści się na A4 w szerokości i w długości, podgląd zostaje. Przeglądarki jak w US-04, w tym Brave.

### US-61: Rodzic wybiera poziom karty „Brakujący element”

- **Given** rodzic jest na stronie „Brakujący element”
- **When** wybierze poziom (łatwy, średni albo trudny)
- **Then** karta ma dziury i kawałki zgodne z tym poziomem

#### Acceptance Criteria

- Łatwy jest dla dziecka, które rozpoznaje rzecz, ale nie porównuje jeszcze brzegów: zawsze brakuje części, którą umie nazwać (głowa, koło, ucho kubka).
- Na średnim brakuje dowolnego miejsca obrazka. Na trudnym też, a kawałek jest mniejszy.
- Opisy poziomów: łatwy „brakuje głowy, koła albo ucha”, średni „brakuje dowolnego miejsca”, trudny „dowolne miejsce, mniejsze kawałki”. Bez wieku pod opisem. Domyślny jest łatwy.
- Zmiana poziomu przy pokazanej karcie od razu układa nową kartę (US-22), a zmiana postaci zostawia tę samą.
- Profil i ostatnie parametry pamiętają poziom (US-08).

### US-62: Rodzic daje dziecku kartę „Sklepik” do rozwiązania na ekranie

- **Given** rodzic wygenerował kartę „Sklepik”
- **When** stuknie „Rozwiąż na ekranie” i poda urządzenie dziecku
- **Then** dziecko łączy dwoma stuknięciami każdy towar z kupką, która jest tyle warta, sprawdza ✓, a za dobre rozwiązanie chwali je postać

#### Acceptance Criteria

- „Rozwiąż na ekranie” jest na wszystkich czterech poziomach i w każdej walucie. Gra pokazuje kartę z paska: te same towary, ceny, kupki i kolejność co na kartce.
- W pionie metka z ceną stoi pod towarem, żeby zostało miejsce na kreski, a w poziomie (układ `play-wide`: telefon i tablet obrócone, komputer) obok towaru, jak na kartce. Obrót w trakcie gry zostawia kreski. Cena jest zapisana jak w języku strony.
- Towary są zawsze w kolorze. Pieniądze idą za przełącznikiem „Kolory”: wyłączone to czarny kontur, włączone to kolorowe pieniądze.
- Gdy moneta ma na ekranie mniej niż 42 px (telefon w pionie i w poziomie, na każdym poziomie), każda kolorowa moneta i każdy banknot mają na środku dużą, ciemną cyfrę z wartością na gładkim polu w kolorze obrazka. Na tablecie, komputerze, na kartce i w „Kto ma więcej” zostają same obrazki.
- Kreska działa jak w „Cieniach” (US-48): towar, metka albo kropka, potem kupka albo jej kropka (albo odwrotnie); zaznaczenie, zdejmowanie kreski, przejmowanie kropki i gumka tak samo. Pole stuknięcia ma co najmniej 56 px.
- ✓ jest aktywny, gdy każdy towar ma kreskę. Sprawdzenie porównuje pary z odpowiedzią karty (US-57); złe kreski są bordowe, bez pokazania dobrej pary.
- „Nowa karta” po pochwale ma ten sam poziom, walutę i kolory.
- Wiersz karty na stronie „Jak to działa” wspomina o ekranie.

## Functional Requirements

### Generator i druk

- FR-001: Rodzic może wybrać jeden z poziomów trudności danego rodzaju karty: łatwy / średni / trudny przy kartach z trzema poziomami, Poziom 1…N przy kartach z większą liczbą poziomów; każdy poziom ma krótki opis tego, co zmienia, a przy labiryncie, symetrii, sekwencjach i dyktandzie, które miały dawną nazwę wiekową, także typowy wiek pod opisem. Priority: must-have
  > Socrates: Counter-argument considered: nazwy poziomów mogą wprowadzać w błąd bez mierzalnych reguł. Resolution: revised (2026-10-26); poziomy nazwane wiekiem oceniały dziecko i nie pasowały do kart, w których umiejętności rosną w innym tempie, więc żadna karta nie nazywa poziomów wiekiem. Reguły (szerokość alejki, długość drogi, kratka, ciągi) są w Business Logic. Poziom 3 labiryntu i Poziom 3 symetrii nie oznaczają tej samej trudności.
- FR-002: Rodzic może wybrać postać z dostarczonego zestawu. Priority: must-have
  > Socrates: Counter-argument considered: przygotowanie i prawa do postaci mogą opóźnić podstawowy przepływ. Resolution: kept; źródło postaci i prawa zamknięte 2026-11-17 (Open Questions 3).
- FR-003: Rodzic może wygenerować strukturalnie poprawny labirynt zgodny z wybranymi parametrami. Priority: must-have
  > Socrates: Counter-argument considered: poprawność i trudność mogą być niemożliwe do potwierdzenia bez ludzkiego oka. Resolution: kept; połączenie start–meta, unikalność rozwiązania, zakręty, długość i punkty wyboru mają być sprawdzalne według jawnych reguł.
- FR-004: Rodzic może zobaczyć kartę A4 przed uruchomieniem standardowego drukowania. Priority: must-have
  > Socrates: Counter-argument considered: osobny podgląd może dublować standardowe okno drukowania. Resolution: revised; karta ma być widoczna przed drukiem, ale nie wymaga osobnego dodatkowego ekranu.
- FR-005: Rodzic może wydrukować kartę jako jedną stronę A4. Priority: must-have
  > Socrates: Counter-argument considered: przeglądarki i drukarki różnie stosują marginesy oraz skalowanie. Resolution: kept; obsługiwane środowiska i mierzalne granice wydruku wymagają doprecyzowania.
- FR-006: Rodzic bez profilu dziecka otrzymuje jako widoczne, edytowalne wartości domyślne ostatnio użyte parametry: ustawienia osobno dla każdego rodzaju karty i jedną ostatnio użytą postać dla wszystkich kart. Priority: must-have

  > Socrates: Counter-argument considered: wspólne urządzenie może podstawić ustawienia innego dziecka. Resolution: revised; wartości są zawsze widoczne i można je zmienić przed generowaniem, a osobne dzieci mają osobne profile.

- FR-072: Rodzic może wybrać kształt labiryntu (Kwadraty, Plaster miodu, Koło, Serce, Sześciany, Duży sześcian; na Poziomie 1 Kwadraty i Plaster miodu); każdy kształt ma jedną drogę i mieści się na jednej stronie A4. Priority: must-have
  > Socrates: Counter-argument considered: Koło, Serce i oba sześciany mają na tym samym poziomie krótszą drogę niż Kwadraty, więc „poziom” znaczy co innego. Resolution: kept; poziom mówi, czy dziecko zmieści kreskę w alejce, a na Poziomie 1, gdzie droga miałaby tylko kilka pól, tych kształtów nie ma.

### Profile dzieci

- FR-007: Rodzic może utworzyć opcjonalny lokalny profil dziecka z imieniem i ulubioną postacią. Priority: must-have
  > Socrates: Counter-argument considered: profile nie są potrzebne do podstawowej wartości i zwiększają zakres MVP. Resolution: kept; korzystanie z profilu pozostaje opcjonalne, ale możliwość zarządzania profilami należy do MVP. Od 2026-10-26 tworzenie nie pyta o poziom; ustawienia kart profil zbiera sam (FR-017).
- FR-008: Rodzic może wyświetlić i wybrać zapisany profil dziecka, gdy istnieje rzeczywisty wybór profilu. Priority: must-have
  > Socrates: Counter-argument considered: selektor jest zbędny dla rodzica jednego dziecka. Resolution: revised; wybór profilu nie jest pokazywany, gdy nie ma rzeczywistego wyboru.
- FR-009: Rodzic może jawnie zmienić ulubioną postać profilu w oknie profilu albo wyborem „Ustaw jako ulubioną” przy pasku; ustawienia kart profil zapamiętuje sam (FR-017). Priority: must-have
  > Socrates: Counter-argument considered: jednorazowa zmiana parametrów karty nie powinna przypadkiem zmieniać profilu, np. gdy rodzeństwo drukuje na profilu Oli. Resolution: revised (2026-10-26); jawny zapis zostaje tylko dla ulubionej postaci, bo jest wspólna dla wszystkich kart. Ustawienia karty zapisują się same, bo są zawsze widoczne na pasku i plakietkach katalogu, a każdą zmianę cofa jeden wybór; ręczny zapis dla każdej z sześciu kart byłby uciążliwy.
- FR-010: Rodzic może usunąć profil dziecka po potwierdzeniu operacji. Priority: must-have
  > Socrates: Counter-argument considered: przypadkowe usunięcie lokalnego profilu może być nieodwracalne. Resolution: revised; usunięcie wymaga potwierdzenia.

### Gotowe karty

- FR-011: Rodzic może wybrać gotowy labirynt z biblioteki, zobaczyć podgląd i wydrukować go na A4. Priority: nice-to-have
  > Socrates: Counter-argument considered: przygotowanie i utrzymywanie przykładów zabiera czas podstawowym funkcjom. Resolution: kept as nice-to-have outside MVP.

### Katalog postaci i telefon

- FR-012: Rodzic może wybrać dowolną postać z dostarczonego katalogu trzydziestu dziewięciu postaci: jedenastu stałych (Samochodzik, Rakieta, Dinozaur, Jednorożec, Kot, Pies, Robot, Smok, Strażak, Syrenka i Wróżka), dwóch świątecznych (Mikołaj, Renifer), które lista pokazuje tylko 1.12–6.01, trzech zimowych (Bałwanek, Pingwin, Niedźwiedź polarny), które pokazuje tylko 1.12–29.02, ośmiu postaci pór roku (Bocian, Motyl, Pszczółka 1.03–31.05; Biedronka, Krab 1.06–31.08; Jeż, Lis, Wiewiórka 1.09–30.11) i piętnastu postaci wydarzeń specjalnych w oknach 14 dni przed okazją i 1 dzień po niej (Babcia, Dziadek, Miś, Amorek, Zajączek, Kurczaczek, Mama, Miś z balonem, Tata, Sowa, Chłopiec z plecakiem, Dziewczynka z plecakiem, Duszek, Nietoperz, Pająk na nitce; GitHub 513). Priority: must-have
- FR-013: Rodzic może na telefonie wygenerować labirynt, zobaczyć kartę i wydrukować ją jako jedną stronę A4. Priority: must-have

### Rodzaje kart i symetria

- FR-014: Rodzic może wybrać rodzaj karty w katalogu z miniaturami na stronie głównej i zawęzić katalog chipem umiejętności („Co dziś ćwiczymy?”, jeden wybór, bez zapamiętywania); każdy rodzaj ma własną stronę generatora, a labirynt na niej nie zmienia działania. Priority: must-have
  > Socrates: Counter-argument considered: katalog to dodatkowe kliknięcie dla rodzica, który chce tylko labirynt. Resolution: kept; miniatura pokazuje, jak wygląda karta, więc rodzic nie zgaduje po nazwie, a strona generatora zostaje taka jak dziś. Skrót „ostatnio użyte” jest możliwym dodatkiem poza tym kamieniem.
- FR-015: Rodzic może wygenerować kartę symetrii z połową obiektu z katalogu szablonów i jedną sprawdzalną odpowiedzią, zobaczyć jej podgląd i wydrukować ją jako jedną stronę A4, także na telefonie. Priority: must-have
  > Socrates: Counter-argument considered: dorysowanie odbicia na kratce może być za łatwe do zrobienia samemu bez aplikacji. Resolution: kept; wartość to nowa karta na właściwym poziomie na żądanie, ten sam problem co przy labiryncie.
- FR-016: Rodzic może wybrać poziom karty symetrii (Poziom 1–4: rozmiar kratki, katalog obiektów, podpowiedź). Priority: must-have
  > Socrates: Counter-argument considered: bez mierzalnych reguł nazwy poziomów mogą wprowadzać w błąd, a sam rozmiar kratki zmienia głównie motorykę, nie trudność odbicia. Resolution: revised (2026-10-23); poziom łączy kratkę z położeniem obiektu, osią i podpowiedzią, a reguły są w Business Logic. Numery zamiast wieku od 2026-10-26 (FR-001).
- FR-017: Profil dziecka sam pamięta ustawienia każdego rodzaju karty (wszystko z paska poza postacią i „Pokaż rozwiązanie”), zapisuje każdą zmianę na pasku od razu i pokazuje zapamiętany poziom na miniaturach katalogu oraz w podsumowaniu okna profilu; ustawienia karty zmienia się tylko na pasku tej karty. Priority: must-have
  > Socrates: Counter-argument considered: nowe pola w zapisanych profilach mogą zepsuć istniejące dane, a edycja ustawień w dwóch miejscach (okno profilu i pasek) myli. Resolution: revised (2026-10-26); stare profile i ostatnie parametry nadal się wczytują, a dawny poziom zostaje poziomem labiryntu. Okno profilu pokazuje ustawienia tylko do odczytu, więc jest jedno miejsce zmiany, z podglądem karty. Wiek w profilu odpadł: nie wyznacza poziomu żadnej karty.
- FR-018: Rodzic może niezależnie od poziomu włączyć kolory na karcie symetrii; kratki wzoru mają prawdziwe kolory, bez liter i bez legendy, domyślnie czarna sylwetka. Priority: must-have
  > Socrates: Counter-argument considered: kolorowy druk wymaga kolorowej drukarki i łamie wspólną umowę czarnego druku. Resolution: revised (2026-10-23); po makiecie użytkownik wybrał prawdziwe kolory zamiast liter i legendy, a domyślny druk zostaje czarną sylwetką; kolor wymaga kolorowej drukarki, na czarno-białej schodzi do szarości.

### Sekwencje i sudoku

- FR-019: Rodzic może wygenerować kartę sekwencji z kilkoma ciągami liczb i kształtów, w których brakuje elementów, z jedną sprawdzalną odpowiedzią każdego ciągu, zobaczyć jej podgląd i wydrukować ją jako jedną stronę A4, także na telefonie. Priority: must-have
  > Socrates: Counter-argument considered: ciąg z lukami bywa niejednoznaczny, bo do pustego miejsca pasują dwie reguły. Resolution: kept; generator sprawdza jawną listę reguł i odrzuca ciąg, w którym dwie reguły dają różne odpowiedzi.
- FR-020: Rodzic może wybrać poziom karty sekwencji (Poziom 1–4: długość ciągu, rodzaj reguł, liczba pustych pól). Priority: must-have
  > Socrates: Counter-argument considered: poziomy bez mierzalnych reguł wprowadzają w błąd. Resolution: kept; reguły są w Business Logic, wartości startowe potwierdza wydruk. Numery zamiast wieku od 2026-10-26 (FR-001).
- FR-021: Rodzic może wygenerować kartę sudoku 4×4 z prostymi kształtami do narysowania i jednym rozwiązaniem, zobaczyć jej podgląd i wydrukować ją jako jedną stronę A4, także na telefonie. Priority: must-have
  > Socrates: Counter-argument considered: dziecko w wieku przedszkolnym nie rysuje postaci w małych polach. Resolution: revised (2026-10-24); zamiast postaci z katalogu proste kształty (koło, kwadrat, trójkąt, serce, krzyżyk, gwiazdka, romb, księżyc, kropla), które dziecko umie narysować; legenda numerów odpada, a z nią pytanie o prawa do postaci w sudoku.
- FR-022: Rodzic może wybrać rozmiar sudoku (4×4, 6×6, 9×9) i poziom (łatwy, średni, trudny: liczba pustych pól), a przy 6×6 i 9×9 kształty albo cyfry. Priority: must-have
  > Socrates: Counter-argument considered: im więcej pustych pól, tym łatwiej o wiele rozwiązań, a dwa paski odchodzą od poziomów nazwanych wiekiem jak w innych kartach. Resolution: revised (2026-10-24); generator zostawia tylko takie pola, przy których rozwiązanie jest dokładnie jedno; użytkowniczka wybrała dwa paski, bo 7-latek robi już 9×9 i wiek nie wyznacza rozmiaru.
- FR-023: Rodzic może włączyć kolory kształtów na karcie sudoku; każdy kształt ma stały kolor kredki, domyślnie czarne kontury. Priority: must-have
  > Socrates: Counter-argument considered: kolorowy druk łamie wspólną umowę czarnego druku. Resolution: kept; jak w symetrii (FR-018) domyślny druk zostaje czarny, a kolor jest wyborem rodzica.

### Nonogram, dyktando graficzne i obiekty z szablonów

- FR-024: Rodzic może wygenerować nonogram, którego rozwiązaniem jest sylwetka obiektu z katalogu szablonów, z jednym sprawdzalnym rozwiązaniem, zobaczyć jego podgląd i wydrukować go jako jedną stronę A4, także na telefonie. Priority: must-have
  > Socrates: Counter-argument considered: sylwetka narysowana do symetrii nie musi dawać nonogramu z jednym rozwiązaniem, a „Nonogram postaci” czekał na bitmapy postaci. Resolution: revised (2026-10-25); obrazkiem jest obiekt z szablonów symetrii zamiast postaci, a generator sprawdza solverem jedno rozwiązanie i nie pokazuje wariantu, który go nie ma.
- FR-025: Rodzic może wybrać poziom nonogramu (łatwy, średni, trudny): łatwy to prosty wariant ze znaczkami przy wierszach, średni i trudny to klasyczny nonogram 12×15 i 18×24. Priority: must-have
  > Socrates: Counter-argument considered: poziomy nazwane wiekiem jak w innych kartach. Resolution: revised (2026-10-25); poziomy nazwane łatwy, średni, trudny, nie wiekiem, jak sudoku (FR-022). Po makiecie użytkowniczka uznała klasyczny nonogram za zbyt trudny dla przedszkolaków, więc łatwy to prosty wariant ze znaczkami (biały, szary, czarny z liczbą kratek), a klasyczny jest dla starszych dzieci.
- FR-026: Rodzic może wygenerować kartę dyktanda graficznego z poleceniami (liczba kratek i strzałka), które prowadzą po liniach kratki wzdłuż obrysu obiektu z katalogu szablonów albo z katalogu kształtów dyktanda, z jedną sprawdzalną odpowiedzią, zobaczyć jej podgląd i wydrukować ją jako jedną stronę A4, także na telefonie. Priority: must-have
  > Socrates: Counter-argument considered: obrys sylwetki może dotykać sam siebie w narożniku kratki i wtedy polecenia są dwuznaczne dla dziecka. Resolution: kept; generator odrzuca warianty, których obrys się przecina albo dotyka sam siebie. Revised (2026-10-30, GitHub 115): obiekty tylko dla dyktanda nie muszą być symetryczne; rysuje się je ręcznie jako całe sylwetki, a te same reguły obrysu obowiązują je tak samo.
- FR-027: Rodzic może wybrać poziom dyktanda graficznego (łatwy, średni, trudny: rozmiar kratki, katalog obiektów, liczba poleceń). Priority: must-have
  > Socrates: Counter-argument considered: poziomy bez mierzalnych reguł wprowadzają w błąd. Resolution: kept; reguły są w Business Logic, wartości startowe potwierdza wydruk. Revised (2026-10-26): łatwy / średni / trudny zamiast 5, 6 i 7 lat, jak nonogram (FR-025), z którym dyktando dzieli trzy rozmiary obiektów.
- FR-028: Rodzic dostaje więcej obiektów z katalogu szablonów, pogrupowanych w dziesięć kategorii po co najmniej cztery obiekty, na karcie symetrii, nonogramie, dyktandzie i „Skopiuj obrazek”. Priority: must-have
  > Socrates: Counter-argument considered: każda gotowa lista szablonów to znowu skończona biblioteka (Open Questions 7). Resolution: kept; więcej obiektów z losowanymi częściami odsuwa powtórki, a trzy karty dzielą jeden katalog, więc każdy nowy obiekt działa trzy razy. Revised (2026-10-25): lista z przykładów (jabłko, motyl, korona) zamieniona na obiekty pionowe, bo wszystkie siatki są wyższe niż szersze, a szeroki obiekt zajmuje tylko pas kartki. Revised (2026-10-30, GitHub 115): dyktando ma dodatkowo własne kształty bez osi symetrii (Business Logic „Karta dyktanda graficznego”); kategoria „Kształty” z figurami geometrycznymi weszła w GitHub 198. Revised (2026-10-30, GitHub 124): kotwica (Kosmos i maszyny) i lizak (Jedzenie) wchodzą do istniejących kategorii, a istniejące obiekty dostają kolejne warianty części; korona zostaje poza listą. Revised (2026-10-31, GitHub 198): szósta kategoria „Kształty” z ośmioma figurami geometrycznymi (symetrycznymi lewo–prawo, o własnych proporcjach); korona nie weszła, bo jest szeroka i niska. Revised (2026-11-14, GitHub 369): siódma kategoria „Boże Narodzenie” z oknem dat 15.11–6.01, od 2026-11-29 1.12–6.01 (bombka, dzwonek, prezent, piernik, bałwanek, aniołek, a z istniejących choinka i gwiazda oraz renifer jako kształt dyktanda); święta mają zdążyć przed grudniem, więc to kategoria na istniejącym mechanizmie, a nie tag z S-43. Revised (2026-11-23, S-54): ósma kategoria „Zima” z oknem 1.12–29.02 (płatek śniegu, czapka, iglo, szalik, niedźwiedź polarny też w Zwierzętach, bałwanek przeniesiony z Bożego Narodzenia, pingwin też w Zwierzętach oraz łyżwa i rękawiczka jako kształty dyktanda); narty odpadły po makiecie, bo nie dają jednego zamkniętego obrysu. Revised (2026-12-05, GitHub 562): dziewiąta kategoria „Wiosna” z oknem 1.03–31.05 (pisanka z dziesięcioma wzorami, krokus, stokrotka, ul, a z istniejących tulipan w doniczce i biedronka oraz bocian i konewka jako kształty dyktanda); baranek, kalosze i konwalia odpadły po makiecie.
- FR-029: Rodzic może wybrać na pasku symetrii, nonogramu i dyktanda jedną kategorię obiektów albo „Wszystkie”. Priority: must-have
  > Socrates: Counter-argument considered: wąska kategoria szybciej się powtarza, a zaznaczanie kilku kategorii daje więcej swobody. Resolution: kept as single choice (2026-10-25, decyzja użytkownika); „Wszystkie” to osobna kategoria, a każda kategoria ma co najmniej cztery obiekty w każdym rozmiarze, więc kolejne karty się nie powtarzają. Revised (2026-11-14, GitHub 369): kategorie mogą mieć okno dat; lista na pasku zależy od daty urządzenia, a „Wszystkie” zostaje pełnym katalogiem przez cały rok.

### Postać na kartach i podpowiedzi

- FR-030: Na każdej karcie poza labiryntem wybrana postać stoi przy zdaniu polecenia i „mówi” je w dymku; drukuje się zawsze w kolorze. Priority: must-have
  > Socrates: Counter-argument considered: kolorowa postać łamie umowę czarnego druku, a pasek „Postać” wraca na strony, które go celowo nie miały. Resolution: kept (2026-10-26); postać jest ozdobą, nie częścią zadania, więc nie zmienia odpowiedzi; drukuje się w kolorze jak na labiryncie i na czarno-białej drukarce schodzi do szarości. Ulubiona postać z profilu dostaje sens na każdej karcie, a „Brak” zostaje.
- FR-031: Rodzic widzi krótkie podpowiedzi w miejscu wyboru (komunikat o zapamiętaniu, „Tylko na tę kartę”, opis poziomu, zdanie w oknie profilu) i może otworzyć stronę „Jak to działa”. Priority: must-have
  > Socrates: Counter-argument considered: podpowiedzi to łatka na zbyt złożony model ustawień. Resolution: kept; zasada jest prosta (karta pamięta pasek, postać zmienia się jawnie), a podpowiedź pokazuje ją dokładnie wtedy, gdy rodzic coś zmienia. Jeśli wydruk próbny pokaże, że podpowiedzi nie wystarczają, poprawiamy model, a nie dokładamy samouczek.
- FR-032: Rodzic może w oknie profilu przywrócić domyślne ustawienia wszystkich kart („Zacznij od nowa”); imię i ulubiona postać zostają. Priority: nice-to-have
  > Socrates: Counter-argument considered: to kolejny przycisk w oknie, które ma zostać małe. Resolution: kept as nice-to-have; przydaje się, gdy profil przechodzi na młodsze rodzeństwo, ale to samo da się zrobić paskiem każdej karty.

### Kto ma więcej, Który nie pasuje, Skopiuj obrazek i Szlaczki

- FR-033: Rodzic może wygenerować kartę „Kto ma więcej”, na której dziecko porównuje wartość dwóch kupek monet i banknotów (w złotych, euro, dolarach albo funtach, bez groszy, centów i pensów) i wpisuje między nimi „<”, „>” albo „=”, zobaczyć jej podgląd i wydrukować ją jako jedną stronę A4, także na telefonie. Priority: must-have
  > Socrates: Counter-argument considered: remis psuje jedną sprawdzalną odpowiedź. Resolution: remis akceptowalny (2026-11-01); „=” jest dopuszczoną odpowiedzią, a aplikacja liczy wartość każdej kupki i zna poprawne porównanie.
- FR-034: Rodzic może wybrać poziom karty „Kto ma więcej” (łatwy, średni, trudny: nominały, sumy, liczba sztuk myli). Priority: must-have
  > Socrates: Counter-argument considered: dziecko 6 lat nie umie jeszcze dodawać. Resolution: kept; łatwy poziom porównuje tylko liczbę sztuk jednego nominału, a wartości poziomów potwierdza wydruk (Open Questions 14).
- FR-035: Rodzic może wygenerować kartę „Który nie pasuje”, na której w każdym rzędzie jeden obrazek łamie jawną regułę (kształt, kolor, rozmiar, liczba albo kategoria obiektu), zobaczyć jej podgląd i wydrukować ją jako jedną stronę A4, także na telefonie. Priority: must-have
  > Socrates: Counter-argument considered: dwie reguły mogą wskazać inny obrazek. Resolution: kept (2026-11-01); generator sprawdza wszystkie reguły naraz, jak w sekwencjach, i nie pokazuje rzędu, w którym pasuje inna odpowiedź.
- FR-036: Rodzic może wybrać poziom karty „Który nie pasuje” (łatwy, średni, trudny: rodzaj reguł, liczba obrazków w rzędzie, liczba rzędów, rozpraszacze, subtelność różnicy rozmiaru i grupy w regule liczby) i włączyć kolory, co układa nową kartę. Priority: must-have
  > Socrates: Counter-argument considered: kolory jako ozdoba nie mogą zostać, gdy kolor jest regułą i rozpraszaczem. Resolution: revised (2026-11-08, GitHub 265); na tej karcie kolory należą do zadania, więc zmiana układa nową kartę, a ikony kategorii są z kolorami kolorowymi rysunkami, a bez nich rysunkami w odcieniach szarości (decyzja 2026-12-31).
- FR-037: Rodzic może wygenerować kartę „Skopiuj obrazek”, na której dziecko przerysowuje czarną sylwetkę obiektu z katalogu szablonów albo kształtu dyktanda z jednej kratki do pustej, zobaczyć jej podgląd i wydrukować ją jako jedną stronę A4, także na telefonie. Priority: must-have
  > Socrates: Counter-argument considered: dwie kratki obok siebie nie mieszczą się na pionowym A4 z marginesem 10 mm. Resolution: kept (2026-11-01), rozstrzygnięte 2026-11-09 po makiecie (S-35): dwie kratki obok siebie mieszczą się w 10 mm marginesu na każdym poziomie, także trudny z kratką 5 mm (2 × 18 × 5 mm + odstęp 10 mm = 190 mm); kratki nie mają numerów (Open Questions 13).
  > Socrates: Counter-argument considered: kształty dyktanda zmieniają losowanie „Wszystkie” na istniejącej karcie i każdy potrzebuje kolorów. Resolution: revised (2026-11-21, S-55, decyzja użytkowniczki po makiecie); karta nie ma osi, więc symetria nie jest potrzebna, a kształty dają więcej różnych kart. Wchodzą wszystkie kształty dyktanda poza kluczem poziomym, każdy z kolorowym rysunkiem; renifer, ciężarówka, helikopter, dinozaur i skarpeta dostały przy tym nowe rysunki, wspólne z dyktandem.
- FR-038: Rodzic może wybrać poziom karty „Skopiuj obrazek” (łatwy, średni, trudny: rozmiar kratki i katalog obiektów) oraz kategorię obiektów i włączyć kolory sylwetki. Priority: must-have
- FR-039: Rodzic może wygenerować kartę szlaczków, na której dziecko prowadzi ołówek po kropkach (niższe poziomy) albo kontynuuje pokazany wzór (wyższe poziomy), zobaczyć jej podgląd i wydrukować ją jako jedną stronę A4, także na telefonie. Priority: must-have
  > Socrates: Counter-argument considered: dwa tryby w jednej karcie mieszają różne umiejętności. Resolution: kept (2026-11-01); opis poziomu mówi wprost, który tryb to jest, a poziom jest jedynym wyborem na pasku.
- FR-040: Rodzic może wybrać poziom szlaczków (Poziom 1–4: tryb, pula wzorów, łagodność kształtu, liczba rzędów), a na Poziomach 3–4 włączyć albo wyłączyć linie pomocnicze. Priority: must-have
  > Socrates: Counter-argument considered: sztywne przypisanie sześciu wzorów do poziomów szybko się powtarza, a Poziom 1 z makiety był za trudny dla 3-latka. Resolution: revised (2026-11-09, makiety w `context/changes/pattern-lines-card/`); poziomy celują w 3–4, 5–6, 6–7 i 8–10 lat (cel projektu, nie etykieta), mają pule wzorów i losowaną łagodność, a Poziom 4 pomaga w nauce pisania (liniatura, elementy liter).

### Krzyżówka matematyczna

- FR-041: Rodzic może wygenerować krzyżówkę matematyczną, w której działania „a ○ b = c” (dodawanie, odejmowanie, mnożenie, dzielenie) krzyżują się we wspólnych polach z liczbami, część liczb jest wpisana, a reszta pusta i da się ją wyliczyć bez zgadywania; zobaczyć jej podgląd, w razie potrzeby pokazać rozwiązanie na ekranie i wydrukować ją jako jedną stronę A4, także na telefonie. Priority: must-have
  > Socrates: Counter-argument considered: samo dodawanie z pustym składnikiem to odejmowanie, więc karta nie uczy niczego nowego. Resolution: kept (2026-11-13); tak działają zeszyty ćwiczeń, które pokazała użytkowniczka, a krzyżówka daje nową kartę na właściwym poziomie na żądanie, ten sam problem co przy innych kartach.
- FR-042: Rodzic może wybrać poziom krzyżówki matematycznej (Poziom 1–7: rodzaj działań, największa liczba, liczba działań, kratka, puste pola i łańcuch). Priority: must-have
  > Socrates: Counter-argument considered: siedem poziomów to dużo do wyboru, a poziomy bez mierzalnych reguł wprowadzają w błąd. Resolution: kept (2026-11-13); użytkowniczka chciała więcej niż trzy poziomy, a każdy zmienia jedną rzecz naraz (rodzaj działań, zakres liczb albo wielkość), z jawną tabelą w Business Logic; wartości startowe potwierdza wydruk (Open Questions 17).

### Zegar

- FR-043: Rodzic może wygenerować kartę „Zegar” z tarczami zegara ze wskazówkami w trzech trybach (odczytaj godzinę, dorysuj wskazówki, połącz tarczę z zegarem cyfrowym), z jedną sprawdzalną odpowiedzią przy każdej tarczy, zobaczyć jej podgląd i wydrukować ją jako jedną stronę A4, także na telefonie. Priority: must-have
  > Socrates: Counter-argument considered: trzy tryby na jednej karcie mieszają różne umiejętności, a tryb Połącz zdradza odpowiedź, bo stoi obok. Resolution: kept (2026-11-15); tryb to jeden wybór na pasku, jak tryb szlaczków wynikający z poziomu, a Połącz jest celowo najłatwiejszy (rozpoznanie zamiast przypomnienia). Dorysuj ćwiczy położenie wskazówki godzinowej, czego sam odczyt nie sprawdza.
- FR-044: Rodzic może wybrać poziom karty „Zegar” (Poziom 1–5: pełne godziny, wpół do, kwadranse, co 5 minut, co minutę), tryb i zapis 24-godzinny z porą dnia pod tarczą. Priority: must-have
  > Socrates: Counter-argument considered: tarcza ze wskazówkami nie odróżnia 7:30 od 19:30, więc zapis 24-godzinny nie ma jednej odpowiedzi. Resolution: revised (2026-11-15); przy włączonym 24 h pod tarczą stoi słowami pora dnia, a generator unika godzin na granicach pór, więc odpowiedź jest jedna. Ikony słońca i księżyca odpadły, bo są dwuznaczne.

### Kodowanie

- FR-045: Rodzic może wygenerować kartę kodowania z kratką, przeszkodami i postacią na starcie w dwóch trybach (zapisz strzałkami jedyną najkrótszą drogę do mety; wykonaj podane strzałki i zakreśl obrazek na końcu drogi), z jedną sprawdzalną odpowiedzią, zobaczyć jej podgląd i wydrukować ją jako jedną stronę A4, także na telefonie. Priority: must-have
  > Socrates: Counter-argument considered: „najkrótsza droga” jest dla przedszkolaka abstrakcyjna, a na kratce z przeszkodami bywa kilka dróg tej samej długości. Resolution: kept (2026-11-17); generator liczy najkrótsze drogi i nie pokazuje kratki, w której jest ich więcej niż jedna, a pól na strzałki jest dokładnie tyle, ile kroków jedynej najkrótszej drogi. Samo to nie wyklucza objazdu o tej samej liczbie kroków ani dłuższego, który mieści się w polach, więc polecenie mówi „najkrótszą”, żeby dziecko wiedziało, której drogi szukamy. Wykonaj nie potrzebuje najkrótszej drogi, bo strzałki są podane.
- FR-046: Rodzic może wybrać poziom karty kodowania (Poziom 1–4: kratka, długość drogi, zakręty, przeszkody, zapis „3 →” na Poziomie 4) i tryb (Zapisz, Wykonaj). Priority: must-have
  > Socrates: Counter-argument considered: dwa tryby w jednej karcie mieszają planowanie z czytaniem poleceń, a tryb mógłby wynikać z poziomu. Resolution: kept (2026-11-17, decyzja użytkowniczki po makiecie); tryb to osobny wybór na pasku, jak w zegarze, bo obie umiejętności rosną z kratką i długością drogi, a rodzic wybiera, co dziecko ćwiczy.

### Od najmniejszego

- FR-047: Rodzic może wygenerować kartę „Od najmniejszego” z rzędami tego samego obrazka (kształt albo rysunek) w kilku wielkościach, pod którymi dziecko wpisuje kolejność od najmniejszego cyfrą albo kropkami, z jedną sprawdzalną odpowiedzią w rzędzie, zobaczyć jej podgląd i wydrukować ją jako jedną stronę A4, także na telefonie. Priority: must-have
  > Socrates: Counter-argument considered: ten sam obrazek w różnych wielkościach może się różnić tak mało, że dziecko zgaduje, a szeroki i wysoki obrazek mylą „większy” z „wyższym”. Resolution: kept (2026-11-18, makieta); w rzędzie stoi ta sama sylwetka w jednej skali na wspólnej linii dolnej, więc jedyną różnicą jest wysokość, a generator pilnuje najmniejszego kroku poziomu. Krok potwierdza wydruk.
  > Socrates: Counter-argument considered: dziecko 4–5 lat nie pisze jeszcze cyfr. Resolution: revised (2026-11-18, decyzja użytkowniczki); polecenie pozwala narysować kropki zamiast cyfry, a pole jest dość szerokie na jedno i drugie; bez klucza i bez przełącznika, żeby karta została prosta.
- FR-048: Rodzic może wybrać poziom karty „Od najmniejszego” (łatwy, średni, trudny: 3, 4 albo 5 obrazków w rzędzie, liczba rzędów, najmniejsza różnica wielkości) i włączyć kolory, które nie zmieniają karty. Priority: must-have

### Labirynt liczbowy

- FR-049: Rodzic może wygenerować „Labirynt liczbowy”: kratkę wypełnioną liczbami z zaznaczonym startem i metą, na której droga po sąsiednich kratkach (bez skosów) z kolejnymi liczbami prowadzi od startu do mety, a pozostałe kratki to kuszące pułapki; z jedną sprawdzalną drogą, zobaczyć jej podgląd i wydrukować ją jako jedną stronę A4, także na telefonie. Priority: must-have
  > Socrates: Counter-argument considered: pułapka z następną liczbą obok drogi daje dwie drogi, a pułapki z dowolnymi liczbami są za łatwe, bo od razu widać, że nie pasują. Resolution: kept (2026-11-20, makieta); generator zabrania przy drodze tylko następnej liczby, a pułapkę bierze z liczb bliskich liczbom drogi obok niej. Niezależne sprawdzenie idzie od startu i w każdym kroku wymaga dokładnie jednej sąsiedniej kratki z następną liczbą; makieta przeszła 200 z 200 kart na każdym poziomie.
  > Socrates: Counter-argument considered: nazwa „labirynt” myli się z labiryntem ze ścianami. Resolution: kept; w aplikacji karta nazywa się zawsze „Labirynt liczbowy”, a w kodzie `liczby` (glosariusz), nigdy samym „labiryntem”.
- FR-050: Rodzic może wybrać poziom „Labiryntu liczbowego” (Poziom 1–6: wielkość kratki, zakres liczb, liczenie co 1, co 2 albo co 5). Priority: must-have
  > Socrates: Counter-argument considered: Poziom 4 na kratce 7×8 zostawiał drodze 50 z 56 kratek, czyli tylko 6 pułapek, i zagadki prawie nie było. Resolution: revised (2026-11-20, makieta); Poziom 4 ma kratkę 8×9 (50 z 72), a droga na każdym poziomie zajmuje około 60–70% kratki.

### Cienie

- FR-051: Rodzic może wygenerować kartę „Cienie”, na której dziecko łączy kreską kolorowe obrazki z własnego katalogu karty z ich czarnymi cieniami w innej kolejności, z jedną sprawdzalną odpowiedzią (cienie na karcie różnią się wyraźnie), zobaczyć jej podgląd i wydrukować ją jako jedną stronę A4, także na telefonie. Priority: must-have
  > Socrates: Counter-argument considered: katalog szablonów jest gotowy, a własne rysunki to dużo pracy. Resolution: revised (decyzja użytkowniczki 2026-11-20 po makiecie v2); sylwetki z kratek źle wyglądały na tej karcie, a jedna rzecz ma w katalogu tylko 2–4 różne cienie, za mało na trudny poziom z wariantów jednej rzeczy. Karta dostaje własny katalog ok. 100 gładkich rysunków w 13 rodzinach (kwiaty i po 8 obrazków w każdej rodzinie doszły 2026-11-21 na prośbę użytkowniczki).
  > Socrates: Counter-argument considered: przełącznik „Kolory” jak w symetrii dałby kartę na czarno-białą drukarkę. Resolution: revised (2026-11-20, decyzja użytkowniczki); czarny obrazek to już cień, więc obrazki są zawsze w kolorze, a cienie czarne.
- FR-052: Rodzic może wybrać poziom karty „Cienie” (Poziom 1–4: coraz bardziej podobne obrazki, od różnych rzeczy przez warianty jednej rzeczy po jedną rzecz w różnych pozach, i 4, 5 albo 6 par). Priority: must-have
  > Socrates: Counter-argument considered: pozy jednej rzeczy różnią się małym szczegółem, więc dwa cienie mogą wyglądać prawie tak samo, a odbita poza dałaby dwie odpowiedzi. Resolution: kept (2026-11-22, GitHub 452, makieta póz); każdy szczegół zmienia się tylko po jednej stronie rzeczy, więc żadna poza nie jest odbiciem innej, a Poziom 4 ma własny, niższy próg różnicy cieni, który potwierdza wydruk (Open Questions 22). Nazwy łatwy / średni / trudny przeszły na numery, bo kart z czterema poziomami nie nazywa się słowami (FR-001); identyfikatory poziomów zostają, więc zapisane profile wczytują się bez migracji.
  > Socrates: Counter-argument considered: trudność z liczby par i drobniejszego rysunku jest prostsza do wygenerowania. Resolution: revised (decyzja użytkowniczki 2026-11-20 po makiecie v2); takie poziomy różniły się głównie wielkością obrazków, a dziecko na każdym porównywało zupełnie różne kształty. Trudność to podobieństwo obrazków, więc katalog jest ułożony w rodziny.

### Policz

- FR-067: Rodzic może wygenerować kartę „Policz”, na której dziecko liczy rozrzucone obrazki (jeden rodzaj w rzędzie albo kilka rodzajów wymieszanych w jednym polu) i pokazuje, ile ich jest, z jedną sprawdzalną odpowiedzią i poleceniem bez nazw rzeczy, zobaczyć jej podgląd i wydrukować ją jako jedną stronę A4, także na telefonie. Priority: must-have
  > Socrates: Counter-argument considered: pytanie „Ile serc?” mówi wprost, co liczyć. Resolution: kept; wymaga nazwy każdego obrazka odmienionej w każdym języku, a dziecko i tak go nie przeczyta, więc rzecz do policzenia pokazuje obrazek.
  > Socrates: Counter-argument considered: różne rysunki jednej rzeczy (kilka kotów) byłyby ciekawszym liczeniem. Resolution: revised; katalogi obrazków nie mówią, co jest na rysunku, więc odpowiedź mogłaby być dwuznaczna. Liczą się tylko identyczne obrazki.
- FR-068: Rodzic może wybrać poziom karty „Policz” (Poziom 1–4: do 5, do 10, do 10 i do 20 z wymieszanymi rodzajami), na Poziomach 1–2 „Odpowiedź” (narysuj kropki, zakreśl liczbę, wpisz liczbę), i włączyć kolory; „Odpowiedź” i kolory nie zmieniają obrazków do policzenia. Priority: must-have
  > Socrates: Counter-argument considered: sposób odpowiedzi mógłby wynikać z poziomu, bez drugiej kontrolki. Resolution: revised; dziecko, które liczy do 10, może nie znać cyfr albo znać je i jeszcze nie pisać, więc „Odpowiedź” jest osobnym wyborem.

### Sklepik

- FR-070: Rodzic może wygenerować kartę „Sklepik”, na której dziecko łączy kreską cenę każdego towaru z kupką pieniędzy, która jest dokładnie tyle warta, z jedną sprawdzalną odpowiedzią i ceną pasującą do towaru, zobaczyć jej podgląd i wydrukować ją jako jedną stronę A4, także na telefonie. Priority: must-have
  > Socrates: Counter-argument considered: jedna kupka bez pary nie pozwoliłaby zgadnąć ostatniej pary. Resolution: kept bez niej; ćwiczy się samo łączenie, jak w „Cieniach” i „Zegarze”, a niepołączona kupka wygląda na błąd karty.
- FR-071: Rodzic może wybrać poziom karty „Sklepik” (Poziom 1–4: ceny do 5 bez dodawania, do 10, do 20 i do 50) i walutę (złote, euro, dolary, funty) oraz włączyć kolory; kolory nie zmieniają karty. Priority: must-have
  > Socrates: Counter-argument considered: karta mogłaby zaczynać od dodawania monet, jak „Kto ma więcej”. Resolution: revised; dziecko, które zna cyfry, ale jeszcze nie dodaje, nie miałoby wtedy żadnej karty o pieniądzach.

### Brakujący element

- FR-073: Rodzic może wygenerować kartę „Brakujący element” z trzema obrazkami, w których brakuje kwadratowego kawałka, a dziecko zakreśla pasujący spośród czterech, z jedną sprawdzalną odpowiedzią także na wydruku czarno-białym, zobaczyć jej podgląd i wydrukować ją jako jedną stronę A4, także na telefonie. Priority: must-have
  > Socrates: Counter-argument considered: wystarczy, że cztery kawałki różnią się od siebie. Resolution: revised; dziecko widzi dziurę, a nie dobry kawałek, więc każdy błędny kawałek musi nie pasować do obrazka wokół niej.
- FR-074: Rodzic może wybrać poziom karty „Brakujący element” (łatwy, średni, trudny: część, którą dziecko umie nazwać, dowolne miejsce, mniejszy kawałek). Priority: must-have
  > Socrates: Counter-argument considered: kawałki podobnych rzeczy, na przykład innej lokomotywy, byłyby trudniejsze. Resolution: kept bez nich; dobry kawałek często zdradzałby wtedy kolor.

### Karty na ekranie

- FR-053: Rodzic może dać dziecku kartę sudoku do rozwiązania na ekranie telefonu, tabletu albo komputera, bez drukowania: dziecko wstawia symbole stuknięciem (symbol, potem pola, albo pole, potem symbol), wykorzystane symbole zamieniają się w puste pola, sprawdza planszę przyciskiem ✓ przy pełnej planszy, a po dobrym rozwiązaniu chwali je postać; gra niczego nie zapisuje. Priority: must-have
  > Socrates: Counter-argument considered: produkt to karta do druku A4, a ekran to inny produkt i więcej czasu dziecka przed ekranem. Resolution: kept (2026-11-29, framing); problem z wizji (nowa karta na właściwym poziomie) się nie zmienia. Ekran zdejmuje koszt rysowania kształtów na karcie, która ćwiczy logikę, a nie rękę, i przejmuje sprawdzanie, które dziś robi rodzic. Druk zostaje bez zmian, a widok gry otwiera rodzic.
  > Socrates: Counter-argument considered: sudoku wybrano, bo wydaje się najprostsze technicznie. Resolution: revised (2026-11-29, framing); sudoku zostaje pierwszą kartą, ale z innego powodu: ma tylko umiejętność „Logika”, a rysowanie kształtów jest kosztem, nie ćwiczeniem. Kolejne karty na ekran wybiera się według tego kryterium (Business Logic „Karty na ekranie”).
  > Socrates: Counter-argument considered: dziecko bez rodzica potrzebuje podpowiedzi od razu, jak w aplikacjach dla przedszkolaków. Resolution: revised (2026-11-29, decyzja użytkowniczki); błąd pokazuje się dopiero po sprawdzeniu, jak dziś przy sprawdzaniu przez rodzica. Jedyną podpowiedzią w trakcie jest oznaczenie wykorzystanego symbolu pustym polem; czy dziecko to wytrzymuje, sprawdza test makiety.
- FR-054: Rodzic może dać dziecku kartę „Kto ma więcej” do rozwiązania na ekranie: dziecko stuka `<`, `>` albo `=` w każdym rzędzie, sprawdza ✓, a po dobrym rozwiązaniu chwali je postać; gra niczego nie zapisuje. Priority: must-have
  > Socrates: Counter-argument considered: wpisanie znaku jest na papierze trywialne, więc ekran nic nie daje. Resolution: kept (2026-12-02, decyzja użytkowniczki); karta ma ćwiczyć porównanie wartości, a nie pisanie, a ekran przejmuje sprawdzanie, które dziś robi rodzic. Wybrana jako pierwsza po sudoku, bo ma najprostszą odpowiedź i sprawdza zasady wspólne na karcie z wieloma rzędami.
- FR-055: Rodzic może dać dziecku kartę „Który nie pasuje” do rozwiązania na ekranie: dziecko stuka w każdym rzędzie jeden obrazek, sprawdza ✓, a po dobrym rozwiązaniu chwali je postać. Priority: must-have
- FR-056: Rodzic może dać dziecku kartę „Od najmniejszego” do rozwiązania na ekranie: dziecko przeciąga obrazki w rzędzie i wstawia je między inne (pozostałe się przesuwają), aż stoją od najmniejszego, sprawdza ✓, a po dobrym rozwiązaniu chwali je postać. Priority: must-have
  > Socrates: Counter-argument considered: na papierze dziecko ćwiczy też zapis cyfry albo kropek. Resolution: kept (2026-12-02); karta ćwiczy porównanie wielkości, a zapis cyfry był kosztem. Revised (2026-12-05, decyzja użytkowniczki po próbie): zamiast stukania z kropkami dziecko ustawia obrazki przeciąganiem, bo stuknięcie nie pozwalało poprawić obrazka w środku rzędu; ustawianie rzędu jest tu samą umiejętnością porównania, a nie rysowaniem.
- FR-057: Rodzic może dać dziecku kartę Sekwencji do rozwiązania na ekranie: dziecko wstawia stuknięciem kształt albo liczbę z palety w puste pola ciągów, sprawdza ✓, a po dobrym rozwiązaniu chwali je postać. Priority: must-have
- FR-058: Rodzic może dać dziecku kartę „Cienie” do rozwiązania na ekranie: dziecko łączy dwoma stuknięciami obrazek z jego cieniem, sprawdza ✓, a po dobrym rozwiązaniu chwali je postać. Priority: must-have
  > Socrates: Counter-argument considered: łączenie kreską to rysowanie, które z kryterium wyboru kart na ekran wypada. Resolution: kept (2026-12-02); na papierze karta ćwiczy spostrzegawczość, a poprowadzenie kreski jest kosztem. Na ekranie dziecko stuka obrazek i cień, więc nie rysuje (mechanika z makiety, Open Questions 27).
- FR-059: Rodzic widzi w katalogu, które karty mają wersję na ekranie (tag „Interaktywna” na miniaturze), może zawęzić katalog przełącznikiem „Interaktywne karty” (łączy się z chipem umiejętności) i czyta o grze na ekranie na stronie „Jak to działa” (wiersz „Karty na ekranie” i zdanie w wierszu każdej takiej karty). Priority: must-have
  > Socrates: Counter-argument considered: tag miesza się z umiejętnościami, więc rodzic szuka „interaktywnej” umiejętności. Resolution: kept (2026-12-02, decyzja użytkowniczki); tag stoi osobno, wygląda jak tagi, ale nie jest umiejętnością i ma osobny chip, a karta zyskuje go dopiero z wdrożoną wersją na ekranie.
- FR-060: Rodzic może dać dziecku kartę „Zegar” w trybie Połącz do rozwiązania na ekranie: dziecko łączy dwoma stuknięciami tarczę z zegarem cyfrowym tej samej godziny, sprawdza ✓, a po dobrym rozwiązaniu chwali je postać. Priority: must-have
  > Socrates: Counter-argument considered: karta ćwiczy odczyt zegara, więc ekran nic nie zdejmuje. Resolution: kept (2026-12-14); w trybie Połącz kreska jest kosztem jak w „Cieniach”, a ćwiczeniem jest rozpoznanie godziny. Dorysuj ćwiczy rysowanie wskazówek i zostaje tylko do druku.
- FR-061: Rodzic może dać dziecku kartę kodowania do rozwiązania na ekranie: w trybie Zapisz dziecko wstawia strzałki drogi w pola, w trybie Wykonaj prowadzi postać po planszy zgodnie ze strzałkami, sprawdza ✓, a po dobrym rozwiązaniu chwali je postać. Priority: must-have
- FR-062: Rodzic może dać dziecku „Labirynt liczbowy” do rozwiązania na ekranie: dziecko prowadzi drogę stuknięciami kolejnych sąsiednich kratek od startu do mety, sprawdza ✓, a po dobrym rozwiązaniu chwali je postać. Priority: must-have
  > Socrates: Counter-argument considered: poprowadzenie linii ołówkiem jest na papierze tanie. Resolution: kept (2026-12-14); karta ćwiczy liczenie, nie rękę, a ekran przejmuje sprawdzanie drogi, które dziś robi rodzic.
- FR-063: Rodzic może dać dziecku krzyżówkę matematyczną do rozwiązania na ekranie: dziecko wpisuje liczby w puste pola klawiaturą cyfr, sprawdza ✓, a po dobrym rozwiązaniu chwali je postać. Priority: must-have
  > Socrates: Counter-argument considered: pasek liczb z Sekwencji (5 liczb z dobrą) jest prostszy niż klawiatura. Resolution: revised (2026-12-14); w krzyżówce wybór z pięciu liczb zamieniłby liczenie w zgadywanie, więc dziecko wpisuje liczbę cyframi.
- FR-064: Na każdej karcie na ekranie dziecko może usłyszeć polecenie z głośnika obok strzałki wyjścia: czyta ono tylko po stuknięciu, głosem przeglądarki w języku polecenia, a bez głosu tego języka przycisku nie ma (Business Logic „Karty na ekranie”). Priority: should-have
- FR-066: Rodzic może dać dziecku kartę „Zegar” w trybie Odczytaj do rozwiązania na ekranie: dziecko wpisuje klawiaturą cyfr godzinę i minuty wskazane na tarczy, sprawdza ✓, a po dobrym rozwiązaniu chwali je postać. Priority: must-have
  > Socrates: Counter-argument considered: wpisanie godziny ćwiczy pisanie cyfr, więc ekran zabiera ćwiczenie. Resolution: kept; karta ćwiczy odczyt zegara, a zapis cyfr jest kosztem, jak w krzyżówce matematycznej.
- FR-069: Rodzic może dać dziecku kartę „Policz” do rozwiązania na ekranie: dziecko liczy obrazki, odhaczając je stuknięciem, stawia kropki, wybiera jedną z trzech liczb albo wpisuje liczbę klawiaturą cyfr, sprawdza ✓, a po dobrym rozwiązaniu chwali je postać. Priority: must-have
  > Socrates: Counter-argument considered: „Narysuj kropki” to rysowanie, które z kryterium wyboru kart na ekran wypada. Resolution: kept; karta ćwiczy liczenie, a kropka jest zapisem wyniku dla dziecka, które nie zna cyfr. Stuknięcie robi to samo co ołówek.
  > Socrates: Counter-argument considered: odhaczanie robi z liczenia stukanie po kolei. Resolution: kept; na kartce dziecko odhacza palcem albo ołówkiem, a widok nie podaje liczby odhaczonych obrazków, więc policzyć musi samo.
- FR-075: Rodzic może dać dziecku kartę „Sklepik” do rozwiązania na ekranie: dziecko łączy dwoma stuknięciami towar z ceną z kupką pieniędzy, która jest dokładnie tyle warta, sprawdza ✓, a po dobrym rozwiązaniu chwali je postać. Priority: must-have
  > Socrates: Counter-argument considered: po złym sprawdzeniu dziecko może zamienić dwie bordowe kreski bez liczenia. Resolution: kept; tak samo działają „Cienie” i „Zegar”, a próba z dzieckiem sprawdzi, czy liczy.

### Wersje językowe

- FR-065: Rodzic może przełączyć aplikację na inny język przyciskiem obok rogu profilu: przechodzi na tę samą stronę w tym języku, a urządzenie pamięta wybór; każda strona ma adres w każdym dostępnym języku (Business Logic „Wersje językowe”). Priority: must-have

## Non-Functional Requirements

- Od uruchomienia generowania do pokazania gotowej karty upływa nie więcej niż 5 sekund.
- Karta mieści się na jednej stronie A4 i zachowuje margines co najmniej 10 mm z każdej strony. Margines dotyczy ścian i ramki labiryntu; znak postaci przy starcie może wejść w ten pas.
- Generowanie, podgląd i druk działają w aktualnych desktopowych wersjach Chrome, Edge, Brave, Firefox i Safari.
- Generowanie, podgląd i druk działają na telefonie w aktualnych mobilnych wersjach Chrome, Edge, Brave, Firefox i Safari.
- Na telefonie kontrolki generowania i drukowania nie nachodzą na siebie.
- Na telefonie labirynt mieści się na jednej stronie A4 w szerokości i w długości, z marginesem co najmniej 10 mm. Margines dotyczy ścian i ramki labiryntu; znak postaci przy starcie może wejść w ten pas.
- Karta symetrii spełnia te same granice co labirynt: generowanie do 5 sekund, jedna strona A4, margines co najmniej 10 mm (ściany i ramka kratki), domyślny druk czarny, a przy włączonych kolorach prawdziwe kolory kratek bez liter i legendy, te same przeglądarki na komputerze i na telefonie, w tym Brave.
- Karty sekwencji i sudoku spełniają te same granice co labirynt: generowanie do 5 sekund (także sudoku 9×9 na najtrudniejszym poziomie), jedna strona A4, margines co najmniej 10 mm, domyślny druk czarny bez odpowiedzi (sudoku z włączonymi kolorami drukuje kształty w kolorach), te same przeglądarki na komputerze i na telefonie, w tym Brave.
- Nonogram i dyktando graficzne spełniają te same granice co labirynt: generowanie do 5 sekund (także trudny nonogram ze sprawdzeniem jednego rozwiązania), jedna strona A4, margines co najmniej 10 mm, czarny druk bez odpowiedzi, te same przeglądarki na komputerze i na telefonie, w tym Brave.
- Karty „Kto ma więcej”, „Który nie pasuje”, „Skopiuj obrazek” i szlaczki spełniają te same granice co labirynt: generowanie do 5 sekund, jedna strona A4, margines co najmniej 10 mm, czarny druk bez odpowiedzi na kartce (karty „Który nie pasuje” i „Kto ma więcej” z włączonymi kolorami drukują obrazki w kolorach, a „Skopiuj obrazek” sylwetkę w kolorach kredek), te same przeglądarki na komputerze i na telefonie, w tym Brave.
- Krzyżówka matematyczna (2026-11-13, S-40) spełnia te same granice co labirynt: generowanie do 5 sekund (także Poziom 7 z czterema działaniami do 100 i 20 działaniami), jedna strona A4, margines co najmniej 10 mm, czarny druk bez odpowiedzi na kartce (rozwiązanie tylko na ekranie), te same przeglądarki na komputerze i na telefonie, w tym Brave.
- Karta „Zegar” (2026-11-15) spełnia te same granice co labirynt: generowanie do 5 sekund, jedna strona A4, margines co najmniej 10 mm, czarny druk bez odpowiedzi na kartce, te same przeglądarki na komputerze i na telefonie, w tym Brave.
- Karta kodowania (2026-11-17, S-42) spełnia te same granice co labirynt: generowanie do 5 sekund (także Poziom 4 w trybie Zapisz ze sprawdzeniem jednej najkrótszej drogi), jedna strona A4, margines co najmniej 10 mm, czarny druk bez odpowiedzi na kartce (szare pola przykładu i szare przeszkody to nie odpowiedź), te same przeglądarki na komputerze i na telefonie, w tym Brave.
- Karta „Od najmniejszego” (2026-11-18, S-48) spełnia te same granice co labirynt: generowanie do 5 sekund, jedna strona A4, margines co najmniej 10 mm, czarny druk bez odpowiedzi na kartce (z włączonymi kolorami obrazki w kolorach kredek), te same przeglądarki na komputerze i na telefonie, w tym Brave.
- „Labirynt liczbowy” (2026-11-20, S-49) spełnia te same granice co labirynt: generowanie do 5 sekund (także Poziom 4 z drogą przez 50 kratek na 8×9), jedna strona A4, margines co najmniej 10 mm, czarny druk bez drogi na kartce, te same przeglądarki na komputerze i na telefonie, w tym Brave.
- „Cienie” (2026-11-20, S-47) spełniają te same granice co labirynt: generowanie do 5 sekund, jedna strona A4, margines co najmniej 10 mm, obrazki w kolorze i czarne cienie, bez kresek odpowiedzi na kartce, te same przeglądarki na komputerze i na telefonie, w tym Brave. Obrazki tej karty drukują się w kolorze bez przełącznika, jak postać.
- Karta „Policz” spełnia te same granice co labirynt: generowanie do 5 sekund (także Poziom 4 z rozłożeniem wszystkich obrazków bez stykania), jedna strona A4, margines co najmniej 10 mm, czarny druk bez odpowiedzi na kartce (z włączonymi kolorami obrazki w kolorach), te same przeglądarki na komputerze i na telefonie, w tym Brave.
- Karta „Sklepik” spełnia te same granice co labirynt: generowanie do 5 sekund w każdej walucie, jedna strona A4, margines co najmniej 10 mm, czarny druk bez odpowiedzi na kartce (z włączonymi kolorami towary i pieniądze w kolorach), te same przeglądarki na komputerze i na telefonie, w tym Brave.
- Karta „Brakujący element” spełnia te same granice co labirynt: generowanie do 5 sekund, jedna strona A4, margines co najmniej 10 mm, obrazki w kolorze bez przełącznika i bez zaznaczonej odpowiedzi na kartce, te same przeglądarki na komputerze i na telefonie, w tym Brave.
- Postać przy poleceniu (US-21) jest jedynym elementem, który drukuje się w kolorze niezależnie od przełącznika kolorów karty.
- Lokalne profile dzieci, zapamiętane w nich ustawienia kart i ostatnie parametry pozostają dostępne między wizytami do czasu usunięcia ich przez rodzica albo wyczyszczenia danych przeglądarki.
- Dane profili dzieci, zapamiętane w nich ustawienia kart, ostatnie parametry i zapamiętany język nie opuszczają urządzenia; aplikacja nie przekazuje ich nikomu. Wyjątkiem jest zdanie głośnika w widoku gry, które może zdradzić poziom i tryb karty, i słowo pory dnia w „Zegarze” (punkt niżej). Licznik odsłon to osobna sprawa: na produkcji (nie na stagingu) strony ładują zewnętrzny skrypt Cloudflare Web Analytics, a przeglądarka wysyła mu dane odsłony, m.in. adres strony i adres IP; skrypt nie dostaje od aplikacji profili ani ustawień (`src/lib/analytics.ts`, GitHub 271). Formularz opinii ze stopki (US-22) jest zewnętrzny i anonimowy; rodzic wypełnia go sam, a aplikacja nic do niego nie przekazuje.
- Sudoku na ekranie (2026-11-29, M-8) działa w tych samych przeglądarkach na komputerze, telefonie i tablecie, w tym Brave; plansza odpowiada na stuknięcie bez widocznego opóźnienia, a nowa plansza po pochwale pojawia się do 5 sekund, jak Generuj. Widok gry nie wysyła niczego poza urządzenie, z jednym wyjątkiem: głośnik czyta stałe zdanie polecenia przez syntezę mowy przeglądarki, a przy głosie sieciowym (gdy przeglądarka nie podaje żadnego głosu języka polecenia jako lokalnego) przeglądarka wysyła to zdanie do swojej usługi głosu; zdanie może zdradzić poziom i tryb karty, a aplikacja nie przekazuje profilu, imienia ani innych ustawień (decyzja 2026-12-20, GitHub 683). Tak samo działa głośnik przy porze dnia w „Zegarze” (US-53): do usługi głosu może trafić słowo pory dnia („rano”), nigdy godzina ani odpowiedź dziecka. To samo dotyczy gry na ekranie na kartach „Kto ma więcej”, „Który nie pasuje”, „Od najmniejszego”, Sekwencje i „Cienie” (2026-12-02): stuknięcie w pole, obrazek, kropkę albo symbol (w „Od najmniejszego” chwyt obrazka, którego przeciąganie podąża za palcem bez widocznego opóźnienia) odpowiada bez widocznego opóźnienia, a pole stuknięcia albo chwytu ma co najmniej 56 px. W Sekwencjach 56 px dotyczy palety, paska liczb i ✓; pole ciągu ma obszar stuknięcia na wysokość rzędu, a dwa sąsiednie puste pola dzielą szerokość (ok. 40 px na 8 polach w pionie), jak pola sudoku 9×9 (decyzja 2026-12-04).
- Wygenerowane karty nie są przechowywane po zakończeniu przepływu drukowania ani po zamknięciu widoku gry na ekranie.

## Business Logic

Aplikacja zawsze tworzy labirynt z dokładnie jednym rozwiązaniem, a poziom wyznaczają szerokość alejki i sposób losowania labiryntu.

Rodzic wybiera jeden z sześciu numerowanych poziomów (Poziom 1–6) oraz jedną z trzydziestu dziewięciu postaci dostarczonego katalogu: Samochodzik, Rakieta, Dinozaur, Jednorożec, Kot, Pies, Robot, Smok, Strażak, Syrenka, Wróżka, od 1.12 do 6.01 Mikołaj i Renifer, od 1.12 do 29.02 Bałwanek, Pingwin i Niedźwiedź polarny oraz w swojej porze roku Bocian, Motyl, Pszczółka (wiosna), Biedronka, Krab (lato), Jeż, Lis, Wiewiórka (jesień) oraz wokół wydarzeń specjalnych Babcia, Dziadek, Miś, Amorek, Zajączek, Kurczaczek, Mama, Miś z balonem, Tata, Sowa, Chłopiec z plecakiem, Dziewczynka z plecakiem, Duszek, Nietoperz, Pająk na nitce. Może też zostać bez postaci. Wybiera też kształt labiryntu; domyślne Kwadraty są pionowym prostokątem z kwadratowych pól, a pozostałe opisuje „Kształty labiryntu” niżej. Osobnej kontrolki długości drogi nie ma. Każdy poziom ma inną szerokość alejki. Każde Generuj daje nowy labirynt.

Siatka i droga w tabeli dotyczą Kwadratów, alejka wszystkich kształtów.

| Poziom   | Dawna nazwa | Alejka       | Siatka | Losowanie                         | Droga do mety (typowo) |
| -------- | ----------- | ------------ | ------ | --------------------------------- | ---------------------- |
| Poziom 1 | 3 lata      | około 21 mm  | 9×11   | krótka droga, dużo krótkich odnóg | około 23 komórki       |
| Poziom 2 | 4 lata      | około 17 mm  | 11×13  | kręta droga                       | około 47 komórek       |
| Poziom 3 | 5 lat       | około 15 mm  | 13×16  | dłuższa, kręta droga              | około 74 komórki       |
| Poziom 4 | 6 lat       | około 13 mm  | 15×18  | długa, kręta droga                | około 100 komórek      |
| Poziom 5 | 7–8 lat     | około 10 mm  | 19×23  | długa, kręta droga                | około 160 komórek      |
| Poziom 6 | nastolatek  | około 6,6 mm | 29×35  | długa, kręta droga                | około 390 komórek      |

Kolumna „Dawna nazwa” w tej i kolejnych tabelach łączy poziom z dotychczasową etykietą i z zapisanymi danymi; nie jest nazwą poziomu ani etykietą na pasku, ale jest źródłem dopisku o typowym wieku pod opisem w liście poziomów labiryntu, symetrii, sekwencji i dyktanda (Open Questions 12, decyzja 2026-10-26).

Droga do mety nie jest progiem. To typowa długość dla siatki i sposobu losowania; pojedyncza karta może być krótsza albo dłuższa.

W Kwadratach na Poziomach 1–5 start jest na środku górnej krawędzi, a znak postaci zostaje na środku wejścia. Wyjście jest w dolnym wierszu, w losowej kolumnie co najmniej 2 kolumny od środka, a napis „Meta” stoi pod nim. Na Poziomie 6 start i meta są w narożnikach; wybrana postać stoi nad narożnym startem, lewą krawędzią równo z lewą krawędzią labiryntu, a pas nad znakiem równa się pasowi pod „Meta”. Pętle w jego ślepych odnogach są dozwolone, jeśli nie powstaje druga droga od startu do mety; odcięte komórki (wyspy, do których nie da się dojść ze startu) nie są dozwolone (decyzja 2026-11-03). W kodzie to kod `unreachable-cells` w `mazeSpec`: karta z taką komórką nie jest pokazana.

Poziom 1 losuje się sposobem, który daje krótszą drogę i więcej krótkich odnóg, żeby krótka droga nie była zagadką ukrytą wśród pułapek. Poziomy 2–6 losują krętą drogę zaczynając od losowej komórki, więc odnogi są równo rozłożone między startem a metą. Generator losuje 20 labiryntów i bierze ten, który ma najwięcej głębokich odnóg przy drodze (ślepy fragment co najmniej 5 komórek) i, w Kwadratach, najmniej drogi w środkowej trzeciej szerokości kartki. Dzięki temu nie trafia się karta z prawie prostą drogą w dół przy środku (GitHub 114, testy na 4-latku i 6-latku 2026-10-30).

Wynikiem jest karta A4. Labirynt zajmuje większą część strony, zachowuje margines co najmniej 10 mm i spełnia reguły wybranego poziomu.

### Kształty labiryntu

| Kształt       | Pola                                                      | Start                        | Meta                                                           | Poziomy |
| ------------- | --------------------------------------------------------- | ---------------------------- | -------------------------------------------------------------- | ------- |
| Kwadraty      | kwadraty w pionowym prostokącie                           | górna krawędź, jak wyżej     | dolna krawędź, jak wyżej                                       | 1–6     |
| Plaster miodu | sześciokąty                                               | środek górnej krawędzi       | losowe pole dolnej krawędzi, co najmniej 15% szerokości od osi | 1–6     |
| Koło          | pierścienie podzielone na pola                            | góra koła, na osi            | środek koła, promień co najmniej 10 mm, jedno wejście          | 2–6     |
| Serce         | sześciokąty w obrysie serca                               | dno wcięcia u góry, na osi   | czubek serca, na osi                                           | 2–6     |
| Sześciany     | romby; trzy sąsiednie to widoczne ściany małego sześcianu | górna krawędź, najbliżej osi | losowe pole dolnej krawędzi, co najmniej 15% szerokości od osi | 2–6     |
| Duży sześcian | romby na trzech widocznych ścianach jednego sześcianu     | górny róg sześcianu, na osi  | jedno z dwóch pól przy dolnym rogu sześcianu                   | 2–6     |

- Dwa pola ze wspólnym bokiem są sąsiadami, a w boku jest ściana albo przejście. W Sześcianach i Dużym sześcianie droga przechodzi też przez krawędź sześcianu.
- Alejka to średnica koła, które mieści się w polu. Jest taka jak na danym poziomie w Kwadratach, z różnicą do 10%, bo Koło i Duży sześcian mają całkowitą liczbę pierścieni i pól. Od Poziomu 3 Koło ma o jeden pierścień więcej, więc jego alejka jest węższa niż w Kwadratach, najwyżej o około 20%.
- Start i meta otwierają wszystkie ukośne boki pola na obrysie, u góry albo u dołu. Meta Koła nie otwiera obrysu.
- Wcięcie Serca ma co najmniej 36 mm szerokości, żeby zmieścił się w nim znak postaci.
- Losowanie jest jak w Kwadratach (Poziom 1: krótsza droga i dużo krótkich odnóg, dalej kręta droga), ale bez warunku o środkowej trzeciej kartki, bo w Kole, Sercu i Dużym sześcianie start i meta leżą na osi.
- Plaster miodu to karta z największą liczbą głębokich odnóg przy drodze z 20 wylosowanych. W Kole, Sercu, Sześcianach i Dużym sześcianie z 60 wylosowanych kart zostaje 10 z najdłuższą drogą, a z nich wygrywa ta z największą liczbą głębokich odnóg.
- Boczne ściany sześcianów mają stałe jasne cienie, górna jest biała.
- Karta w innym kształcie niż wybrany nie jest pokazana.

Typowa długość drogi w polach (nie jest progiem):

| Kształt       | Poziom 1 | Poziom 2 | Poziom 3 | Poziom 4 | Poziom 5 | Poziom 6 |
| ------------- | -------- | -------- | -------- | -------- | -------- | -------- |
| Plaster miodu | 20       | 55       | 70       | 110      | 190      | 440      |
| Koło          | –        | 45       | 75       | 100      | 140      | 280      |
| Serce         | –        | 40       | 60       | 90       | 135      | 275      |
| Sześciany     | –        | 45       | 55       | 85       | 150      | 330      |
| Duży sześcian | –        | 60       | 75       | 95       | 150      | 305      |

### Karta symetrii

Aplikacja zawsze tworzy kartę z dokładnie jedną odpowiedzią: odbiciem wzoru względem osi. Poziom wyznaczają rozmiar kratki, katalog obiektów i podpowiedź; oś jest zawsze pionowa (pozioma odpadła 2026-10-23: obiekty z katalogu są symetryczne lewo–prawo, obrócone leżałyby na boku). Kolory są osobnym ustawieniem rodzica, niezależnym od poziomu.

Rodzic wybiera jeden z czterech numerowanych poziomów (Poziom 1–4). Kartka to pionowy prostokąt A4 z kratką podzieloną osią na dwie równe połowy i jednym zdaniem polecenia nad kratką. Wzór jest połową symetrycznego obiektu (np. rakieta, robot, truskawka, jabłko, motyl, korona) zamalowaną na kratkach po jednej stronie osi; druga strona jest pusta poza kratkami podpowiedzi. Dziecko zamalowuje kratki po drugiej stronie tak, by obiekt odbijał się w osi. Wzór nie używa postaci z katalogu; postać stoi tylko przy poleceniu (US-21).

Obiekty pochodzą z katalogu szablonów zapisanych w kodzie. Szablon ma części, które generator losuje (np. liczba okien i kształt skrzydeł rakiety, pestki truskawki, oczy i ramiona robota), więc ten sam obiekt daje różne karty. Każde Generuj daje inny obiekt albo inny wariant niż poprzednia karta. Szablon musi zmieścić się w połowie siatki danego poziomu. Poziom 1 ma własne, prostsze warianty obiektów rysowane na połowie 4×12; Poziomy 2 i 3 używają szablonów 6×15; Poziom 4 ma bogatsze warianty (więcej części i szczegółów) rysowane na połowie 9×24.

| Poziom   | Dawna nazwa | Kratka      | Siatka (cała) | Obiekty             | Podpowiedź                       |
| -------- | ----------- | ----------- | ------------- | ------------------- | -------------------------------- |
| Poziom 1 | 4 lata      | około 20 mm | 8×12          | proste, połowa 4×12 | 3 kratki odbicia przy osi, blade |
| Poziom 2 | 5 lat       | około 15 mm | 12×16         | szablony 6×15       | brak                             |
| Poziom 3 | 6 lat       | około 12 mm | 14×20         | szablony 6×15       | brak                             |
| Poziom 4 | 7 lat       | około 10 mm | 18×24         | bogate, połowa 9×24 | brak                             |

Obiekt zawsze dotyka osi, a dziecko go przedłuża. Odsunięcie obiektu od osi odpadło (2026-10-23): odsunięta połowa przestaje być jednym obiektem. Trudność rośnie przez mniejszą kratkę, większą siatkę, bogatsze obiekty i brak podpowiedzi. Wartości są startowe i zostają potwierdzone na wydruku.

Kolory (US-09): przy włączonych kolorach każda kratka obiektu ma prawdziwy kolor kredki (czerwony, zielony, żółty, niebieski, pomarańczowy, szary, czarny albo brązowy; brązowy doszedł 2026-10-25 z katalogiem obiektów), bez liter i bez legendy. Detale będące dziurami w sylwetce (okno, oczy, usta, pestki) wykrywa generator i maluje kolorem szablonu albo zostawia białe, gdy szablon tak ustala (brzuch pingwina, kropki muchomora). Odpowiedź to odbicie wraz z kolorem każdej kratki. Przełącznik nie zmienia karty. Przy wyłączonych kolorach obiekt jest czarną sylwetką.

Reguły, które generator sprawdza: wzór ma co najmniej jedną zamalowaną kratkę i co najmniej jedną pustą w swojej połowie; żadna zamalowana kratka nie leży na osi; druga połowa zawiera wyłącznie kratki podpowiedzi, które są częścią odbicia, i nie całe odbicie; odpowiedź jest dokładnie odbiciem, przy kolorach razem z literą każdej kratki; obiekt dotyka osi, a liczba podpowiedzi zgadza się z poziomem. Karta, która łamie którąś z tych reguł, nie jest pokazana.

Wynikiem jest karta A4. Kratka zajmuje większą część strony, zachowuje margines co najmniej 10 mm i spełnia reguły wybranego poziomu.

### Karta sekwencji

Aplikacja zawsze tworzy kartę, w której każdy ciąg ma dokładnie jedną odpowiedź. Poziom wyznaczają długość ciągu, rodzaj reguł i liczba pustych pól. Rodzic wybiera jeden z czterech numerowanych poziomów (Poziom 1–4). Kartka to pionowy prostokąt A4 z jednym zdaniem polecenia na górze i ciągami jeden pod drugim; każdy ciąg to rząd pól, część pól jest wypełniona, część pusta.

Elementy to dziesięć kształtów (koło, kwadrat, trójkąt, gwiazdka, serce, krzyżyk, ukośna strzałka, romb, księżyc, kropla; romb, księżyc i kropla to kształty Sudoku, decyzja 2026-12-07, GitHub 555) i liczby. Reguły pochodzą z jawnej listy: powtarzanie wzoru (AB, ABC, AAB, ABB), liczby rosnące o 1 lub o 2, liczby malejące o 1 i mieszanie: kształt na przemian z liczbą rosnącą. Ciąg dla pustego pola jest poprawny, gdy z całej listy reguł pasuje do niego dokładnie jedna odpowiedź. Karta, której którykolwiek ciąg nie spełnia tego, nie jest pokazana.

| Poziom   | Dawna nazwa | Długość ciągu | Reguły                                         | Puste pola w ciągu | Liczba ciągów |
| -------- | ----------- | ------------- | ---------------------------------------------- | ------------------ | ------------- |
| Poziom 1 | 4 lata      | 5 pól         | wzór AB z dwoma kształtami                     | 1                  | 5             |
| Poziom 2 | 5 lat       | 7 pól         | wzór AB, AAB, ABC z kształtami                 | 1–2                | 6             |
| Poziom 3 | 6 lat       | 8 pól         | wzór AB, AAB, ABC z kształtami                 | 2                  | 7             |
| Poziom 4 | 7 lat       | 8 pól         | mieszane: kształt z liczbą, malejące, wzór ABB | 2–3                | 7             |

Pola wypełniają szerokość wiersza, więc krótszy ciąg daje większe pole na odpowiedź; dlatego najłatwiejszy poziom ma najkrótszy ciąg. Wszystkie pola mają cienką ramkę, puste pole ma ramkę przerywaną i mały znak zapytania w rogu. Kształty są obrysami. Polecenie: „Co pasuje w puste pole? Uzupełnij.” Na Poziomach 1 i 2 jedno puste pole jest zawsze na końcu ciągu, drugie (jeśli jest) leży w drugiej połowie, a wzór pokazuje się w całości przed pierwszą luką.

Doprecyzowanie z planu poziomów (2026-10-24):

- Rosnące grupy to bloki A, AB, ABB, ABBB… sklejone i ucięte do długości ciągu (przy 8 polach: A A B A B B A B). Karta ich nie losuje (od 2026-10-30, GitHub 117: na 8 polach nie widać wzrostu grup), ale sprawdzenie dwuznaczności je zna, także w wariantach, w których bloki zaczynają się od ABB, ABBB… albo rośnie pierwszy kształt (AAB, AAAB…).
- Mieszane to jeden stały kształt na przemian z liczbą rosnącą o 1 (kształt na polach parzystych albo nieparzystych).
- Liczby na karcie mają od 1 do 20, więc w polu są najwyżej dwie cyfry. Liczba to gruba cyfra na środku pola, bez ramki.
- Na Poziomach 1 i 2 luki wyglądają jak w tabeli (ostatnie pole, druga luka w drugiej połowie). Na Poziomach 3 i 4 luki leżą w dowolnych polach po tych, które pokazują regułę (liczby: dwa pierwsze pola, wzory ABC, AAB i ABB: trzy pierwsze). Poziom 4 ma trzy ciągi z trzema lukami, pozostałe cztery z dwiema.
- Poziom 3 losuje po dwa ciągi AB, AAB i ABC oraz jeden dowolny z tych trzech; Poziom 4 po dwa ciągi kształt z liczbą, malejące o 1 i wzór ABB oraz jeden dowolny.
- Jedna karta nie pokazuje dwa razy tej samej sekwencji, nawet z lukami w innych polach.
- Dwuznaczność liczy się względem całej listy reguł, także na Poziomach 1 i 2; wiersz, do którego pasuje inna reguła z inną odpowiedzią (np. AAB z dwiema lukami pasujące też do rosnących grup), nie jest pokazany. Dwuznaczność liczy się też względem odczytań, które dziecko widzi na kartce poza listą: rosnące grupy w wariantach (patrz wyżej) oraz powtarzającą się jednostkę o okresie 5–6 pól, gdy każde jej pole jest widoczne, a któreś widać co najmniej dwa razy (decyzja 2026-10-30, GitHub 117). Przez to na Poziomie 2 wiersz AAB z dwiema lukami nie jest pokazany; wiersze AAB mają tam jedną lukę.
- Mieszane pokazują co najmniej dwie liczby, żeby krok liczenia był widoczny w wierszu (decyzja 2026-10-30, GitHub 117).

Kolory są osobnym ustawieniem rodzica, niezależnym od poziomu. Domyślnie kształty są czarnymi konturami. Po włączeniu każdy kształt tej karty ma jedną kredkę, tę samą w każdym wierszu, wylosowaną przy Generuj z dziewięciu kredek. Gdy karta pokazuje więcej niż dziewięć różnych kształtów, kredki rozdaje się cyklicznie w kolejności katalogu kształtów, więc dziesiąty kształt ma kredkę pierwszego (kształty różnią się formą, więc wzór zostaje czytelny). Liczby, „?” i puste pola zostają jak przy wyłączonych kolorach. Przełącznik nie układa nowej karty.

Wartości są startowe i zostają potwierdzone na wydruku. Wynikiem jest karta A4; ciągi zajmują większą część strony i zachowują margines co najmniej 10 mm.

### Karta sudoku

Przebudowane 2026-10-24: zamiast planszy 4×4 z postaciami z katalogu trzy rozmiary z prostymi kształtami albo cyframi, a rozmiar i poziom są dwoma osobnymi wyborami, nie wiekiem (7-latek robi już 9×9).

Aplikacja zawsze tworzy planszę z dokładnie jednym rozwiązaniem. Zasada: w każdym wierszu, w każdej kolumnie i w każdym bloku każdy symbol występuje raz. Generator układa pełne poprawne sudoku, potem usuwa pola tak, by pozostałe wypełnione pola nadal miały jedno rozwiązanie, aż do liczby pustych pól dla rozmiaru i poziomu. Plansza, która tego nie spełnia, nie jest pokazana. Plansza nie używa postaci z katalogu; postać stoi tylko przy poleceniu (US-21).

Kształty to: koło, kwadrat, trójkąt, serce, krzyżyk, gwiazdka, romb, księżyc, kropla — proste do narysowania przez dziecko. Plansza 4×4 losuje cztery z pięciu najprostszych (koło, kwadrat, trójkąt, serce, krzyżyk), 6×6 sześć, 9×9 używa wszystkich dziewięciu. Przy 6×6 i 9×9 rodzic wybiera kształty albo cyfry (przełącznik „Kształty / Cyfry”, 9×9 z cyframi to zwykłe sudoku). Pod planszą z kształtami jest ramka o szerokości planszy z napisem „Użyj:” i samymi rysunkami figur tej karty (bez nazw), w kolejności katalogu, ta sama wielkość (13 mm) na każdym rozmiarze. Lewa i prawa krawędź ramki leżą równo z krawędziami planszy, a odstęp od dołu planszy do ramki jest taki sam jak od polecenia do planszy; kształty stoją zwartą grupą (odstęp do 8 mm, na 9×9 ok. 5 mm) obok napisu (decyzja 2026-10-30, GitHub 174, po makiecie 9×9). Karta z cyframi ramki nie ma.

| Rozmiar | Bloki | Symbole                                  | Poziom | Puste pola                                     |
| ------- | ----- | ---------------------------------------- | ------ | ---------------------------------------------- |
| 4×4     | 2×2   | 4 kształty                               | jeden  | 4 z 16: jedno w każdym wierszu, miejsce losowe |
| 6×6     | 2×3   | 6 kształtów albo cyfry 1–6 (przełącznik) | łatwy  | 12 z 36                                        |
| 6×6     | 2×3   | jak wyżej                                | średni | 18 z 36                                        |
| 6×6     | 2×3   | jak wyżej                                | trudny | 22 z 36                                        |
| 9×9     | 3×3   | 9 kształtów albo cyfry 1–9 (przełącznik) | łatwy  | 35 z 81                                        |
| 9×9     | 3×3   | jak wyżej                                | średni | 45 z 81                                        |
| 9×9     | 3×3   | jak wyżej                                | trudny | 52 z 81                                        |

Plansza 4×4 z jednym pustym polem w każdym wierszu ma zawsze jedno rozwiązanie: brakujący kształt wynika z samego wiersza.

Kolory (US-14): przy kształtach rodzic może włączyć kolory. Każdy kształt ma wtedy jeden stały kolor kredki na całej planszy, bez liter i bez legendy kolorów. Rysunek na liście używa tej samej kredki. Przypisanie (zatwierdzone na wydruku 2026-10-25, kształty wypełnione kolorem): serce czerwone, koło niebieskie, trójkąt zielony, kwadrat pomarańczowy, krzyżyk fioletowy, gwiazdka żółta, romb brązowy, księżyc szary, kropla czarna. Przełącznik nie zmienia planszy. Domyślnie kształty są czarnymi konturami. Przy cyfrach kolorów nie ma.

Wartości są startowe i zostają potwierdzone na wydruku; użytkowniczka nie jest pewna, czy 6×6 i 9×9 nie są za trudne (Open Questions 9). Wynikiem jest karta A4: plansza zajmuje większą część strony i zachowuje margines co najmniej 10 mm.

### Katalog szablonów obiektów

Dodane 2026-10-25. Karta symetrii, nonogram i dyktando graficzne biorą obiekty z jednego katalogu szablonów zapisanych w kodzie (patrz „Karta symetrii”). Szablon to połowa obiektu symetrycznego lewo–prawo z częściami losowanymi przez generator i kolorem kredki każdej kratki; cała sylwetka to połowa i jej odbicie. Każdy obiekt ma trzy rozmiary: połowa 4×12 (cała 8×12), 6×15 (cała 12×15) i 9×24 (cała 18×24). Kształty bez osi symetrii mają własny katalog (patrz „Karta dyktanda graficznego”); używają ich dyktando i, od 2026-11-21 (S-55), „Skopiuj obrazek”, a symetria i nonogram nie.

Katalog ma 63 obiekty (tabela poniżej). Obiekt pasuje do katalogu, gdy jest symetryczny lewo–prawo, pionowy (wszystkie siatki są wyższe niż szersze), rozpoznawalny po samej czarnej sylwetce także w połowie 4×12, szeroki przy osi, ma dziury na detale i warianty, mieści się w ośmiu kolorach kredek (z brązowym) i nie ma części stykających się tylko rogiem kratki (psują obrys dyktanda). Wyjątkiem od „pionowy” są auto i autobus (2026-10-30, GH #118): widok z boku, niski i szeroki, symetryczny, bo oba końce są takie same (kabina na osi, koło po każdej stronie); wypełniają całą szerokość siatki, a nie jej wysokość. Do tego wyjątku należy też rogalik (decyzja 2026-12-08, GitHub 555): niski, szeroki i symetryczny, sierp z garbem na osi i dwoma zwisającymi końcami; ma dwie części zmieniające sylwetkę (garb, długość końców), więc nie potrzebuje trzech części. Drugim wyjątkiem są figury „Kształty” (2026-10-31, GH #198): koło, romb, trójkąt, serce, gwiazda, krzyżyk, księżyc (poziomy sierp) i chmurka zachowują własne proporcje, więc koło jest tak wysokie jak szerokie, a chmurka szeroka i niska; zajmują pas siatki, nie jej całą wysokość.

Obiekty są pogrupowane w dziesięć kategorii (US-19). Obiekt ma co najmniej jedną kategorię i może mieć kilka. Lista (✓ — już jest):

| Kategoria        | Obiekty                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Zwierzęta        | sowa ✓, biedronka ✓, pingwin ✓ (też Zima), kot ✓, królik ✓, niedźwiedź polarny ✓ (też Zima), krab ✓ (też Lato)                                                                                                                                                                                                                                                                                                                     |
| Jedzenie         | truskawka ✓, babeczka ✓, gruszka ✓, marchewka ✓, ananas ✓, lizak ✓, rogalik ✓, kawałek arbuza ✓ (też Lato)                                                                                                                                                                                                                                                                                                                         |
| Przyroda         | choinka ✓, tulipan w doniczce ✓, muchomor ✓, kaktus ✓, słonecznik ✓, szyszka ✓, żołądź ✓, rozgwiazda ✓ (też Lato)                                                                                                                                                                                                                                                                                                                  |
| Kosmos i maszyny | rakieta ✓, robot ✓, balon na ogrzane powietrze ✓, UFO ✓, auto ✓, autobus ✓, kotwica ✓                                                                                                                                                                                                                                                                                                                                              |
| Domy i budowle   | domek ✓, wieża zamku ✓, latarnia morska ✓, wieżowiec ✓, kościół ✓, wieża zegarowa ✓, brama zamku ✓                                                                                                                                                                                                                                                                                                                                 |
| Kształty         | koło ✓, romb ✓, trójkąt ✓, serce ✓, gwiazda ✓ (też Boże Narodzenie), krzyżyk ✓, księżyc ✓, chmurka ✓                                                                                                                                                                                                                                                                                                                               |
| Boże Narodzenie  | bombka ✓, dzwonek ✓, prezent ✓, piernik ✓, aniołek ✓, choinka ✓ (też Przyroda), gwiazda ✓ (też Kształty), renifer ✓ (kształt dyktanda, też Zwierzęta)                                                                                                                                                                                                                                                                              |
| Wiosna           | pisanka ✓ (dziesięć wzorów), krokus ✓, stokrotka ✓, ul ✓, żonkil ✓ (decyzja 2026-12-06), tulipan w doniczce ✓ (też Przyroda), biedronka ✓ (też Zwierzęta), bocian ✓, konewka ✓, jaskółka ✓ i kurczak ✓ (kształty dyktanda; jaskółka i kurczak też Zwierzęta)                                                                                                                                                                       |
| Zima             | płatek śniegu ✓, czapka ✓, iglo ✓, szalik ✓, niedźwiedź polarny ✓ (też Zwierzęta), bałwanek ✓ (do 2026-11-23 w Bożym Narodzeniu), pingwin ✓ (też Zwierzęta), łyżwa i rękawiczka ✓ (kształty dyktanda)                                                                                                                                                                                                                              |
| Lato             | słońce ✓, kawałek arbuza ✓ (też Jedzenie), parasol plażowy ✓, rozgwiazda ✓ (też Przyroda), namiot ✓, krab ✓ (też Zwierzęta), truskawka ✓ i ananas ✓ (też Jedzenie), kaktus ✓ i słonecznik ✓ (też Przyroda), latarnia morska ✓ (też Domy i budowle), biedronka ✓ (też Zwierzęta i Wiosna); kształty dyktanda: żaglówka ✓, wiaderko z łopatką ✓, flaming ✓, krab ✓, parasol ✓, kawałek arbuza ✓, rożek z lodami ✓, łódka z masztem ✓ |

Kategorie „Boże Narodzenie” (1.12–6.01, okno przechodzi przez Nowy Rok), „Zima” (1.12–29.02, w roku nieprzestępnym do 28.02), „Wiosna” (1.03–31.05) i „Lato” (1.06–31.08) mają okno dat: pasek pokazuje je według daty lokalnej urządzenia, ustalonej przy wejściu na stronę. Okno steruje tylko listą na pasku i tym, jak pasek czyta zapamiętaną kategorię (poza oknem czyta się ją jako „Wszystkie”); „Wszystkie” zawsze losuje z pełnego katalogu, także poza oknem, bo „Skopiuj obrazek” sprawdza kartę i koloruje ją względem pełnego katalogu. Obiekt może mieć kilka kategorii (choinka: Przyroda i Boże Narodzenie; gwiazda: Kształty i Boże Narodzenie; renifer, kształt dyktanda: Boże Narodzenie i Zwierzęta; niedźwiedź polarny i pingwin: Zwierzęta i Zima). Bałwanek w kolorach ma szary korpus, czarny kapelusz i pomarańczowy nos; piernik ma czarne oczy i czerwony uśmiech.

Lista jest startowa; obiekt, który nie daje się narysować czytelnie w połowie 4×12, zastępuje inny obiekt tej samej kategorii. Szerokie obiekty (motyl, korona) nie wchodzą, bo nie spełniają warunków pasowania do katalogu wyżej. Kolejne warianty części dokładamy najpierw obiektom, którym nonogram lub dyktando odrzuca najwięcej wariantów. Kategoria „Morze” i jesień czekają na więcej obiektów.

Rodzic wybiera jedną kategorię albo „Wszystkie” (US-20); „Wszystkie” to osobna kategoria, kilku naraz nie da się zaznaczyć. Generator losuje obiekt tylko z wybranej kategorii. Nowy obiekt spełnia reguły karty symetrii w każdym rozmiarze. Nonogram i dyktando mogą pomijać warianty, które łamią ich reguły (nonogram bez jednego rozwiązania, obrys dotykający sam siebie); każda kategoria musi zostawić każdej karcie w każdym rozmiarze co najmniej kilka obiektów albo wariantów, żeby kolejne Generuj się nie powtarzało.

### Karta nonogramu

Dodane 2026-10-25. Aplikacja zawsze tworzy nonogram z dokładnie jednym rozwiązaniem. Rozwiązaniem jest cała sylwetka obiektu z katalogu szablonów: zamalowane kratki czarne, puste białe, dziury w sylwetce zostają puste. Kolory szablonu nonogram pomija. Rodzic wybiera poziom: łatwy, średni albo trudny (nie wiek, jak w sudoku). Poziomy średni i trudny to klasyczny nonogram opisany wyżej; poziom łatwy to prosty wariant, opisany niżej. Kartka to pionowy prostokąt A4 z jednym zdaniem polecenia, kratką i liczbami: z lewej strony każdego wiersza i nad każdą kolumną długości kolejnych ciągów zamalowanych kratek, w kolejności. Pusty wiersz albo kolumna ma liczbę 0. Polecenie: „Zamaluj kratki według liczb. Co się ukryło?”. Karta nie pokazuje nazwy obiektu.

| Poziom | Karta                  | Siatka (cała) | Obiekty                       | Kratka (około) |
| ------ | ---------------------- | ------------- | ----------------------------- | -------------- |
| łatwy  | znaczki przy wierszach | 8×12          | proste warianty z połowy 4×12 | 14 mm          |
| średni | klasyczna, liczby      | 12×15         | warianty z połowy 6×15        | 12 mm          |
| trudny | klasyczna, liczby      | 18×24         | bogate warianty z połowy 9×24 | 7 mm           |

Poziom łatwy (decyzja 2026-10-25 po makiecie): nie ma liczb przy kolumnach, a każdy wiersz jest opisany w całości znaczkami po kolei, białymi włącznie; liczby kratek w wierszu dają razem 8. Znaczek ma bok około 9,5 mm, a wiersz mieści najwyżej 7 znaczków. Trzy tony powstają z sylwetki obiektu regułą obrysu, bez kolorów szablonu: kratka obiektu z pustym sąsiadem albo na brzegu siatki jest czarna, kratka z czterema zamalowanymi sąsiadami szara, pozostałe (także dziury w sylwetce) białe. Rozwiązanie jest jedno z samej konstrukcji i nie wymaga sprawdzenia solverem. Grubsza linia biegnie co 5 kratek na każdym poziomie.

Kratka średniego poziomu ma 12 mm (makieta 2026-10-25: lepiej wypełnia kartkę niż 10 mm), liczby są pogrubione, ok. 6 mm, a co 5 kratek od lewej i od góry biegnie grubsza linia.

Reguła, którą generator sprawdza: z liczb wiersza i kolumn wynika dokładnie jeden obrazek i jest nim sylwetka obiektu, a dochodzi się do niego bez zgadywania (samym wnioskowaniem w wierszach i kolumnach). Wariant, który dopuszcza drugi obrazek, nie jest pokazany; generator losuje inny. Każde Generuj daje inny obiekt albo inny wariant niż poprzednia karta. Wartości są startowe i zostają potwierdzone na wydruku (Open Questions 11).

### Karta dyktanda graficznego

Dodane 2026-10-25. Aplikacja zawsze tworzy kartę z jedną odpowiedzią: rysunkiem, który wynika z poleceń. Kartka to pionowy prostokąt A4 z jednym zdaniem polecenia, listą poleceń i pustą kratką z zaznaczonym punktem startu. Polecenie to liczba kratek i strzałka (→, ←, ↑, ↓); dziecko rysuje odcinek po linii kratki. Bez skosów. Polecenie: „Rysuj po liniach kratki według strzałek. Zacznij od kropki.”.

Droga to zewnętrzny obrys całej sylwetki obiektu z katalogu szablonów albo z katalogu kształtów dyktanda (niżej), obiegany w jednym kierunku od punktu startu z powrotem do niego. Kolejne odcinki w tym samym kierunku łączą się w jedno polecenie. Dziury w sylwetce (okno, oczy, pestki) nie są rysowane. Kratka jest większa od obiektu o co najmniej jedną kratkę z każdej strony, a punkt startu leży na obrysie (decyzja 2026-11-06: w którym wierzchołku, nie ma znaczenia).

| Poziom | Dawna nazwa | Kratka (około) | Obiekty                        |
| ------ | ----------- | -------------- | ------------------------------ |
| łatwy  | 5 lat       | 14 mm          | proste, z połowy 4×12 (8×12)   |
| średni | 6 lat       | 11 mm          | szablony z połowy 6×15 (12×15) |
| trudny | 7 lat       | 8 mm           | bogate, z połowy 9×24 (18×24)  |

Kształty dyktanda (dodane 2026-10-30, GitHub 115): oprócz obiektów z szablonów dyktando ma własny katalog całych sylwetek, które nie muszą być symetryczne ani pionowe. Rysuje się je ręcznie na kratce (zatwierdzona makieta w `context/changes/gh115-non-symetric-shapes/`), nie mają losowanych części, a ich wariantem jest odbicie w poziomie: kształt i jego lustro to dwa obrysy, więc dwie różne karty. Kształt ma rysunek tylko na poziomach, na których wygląda czytelnie; na łatwej kratce 8 kolumn nie wszystkie się mieszczą. Kształty mają te same kategorie co obiekty szablonów i losują się razem z nimi:

| Kategoria                  | Kształt                                                             | Poziomy               |
| -------------------------- | ------------------------------------------------------------------- | --------------------- |
| Zwierzęta                  | ryba, kaczka                                                        | średni, trudny        |
| Zwierzęta                  | dinozaur                                                            | łatwy, średni, trudny |
| Kosmos i maszyny           | lokomotywa, ciężarówka, statek, łódka z masztem (bez żagla)         | łatwy, średni, trudny |
| Kosmos i maszyny           | helikopter                                                          | średni, trudny        |
| Przyroda                   | parasol                                                             | łatwy, średni, trudny |
| Domy i budowle             | klucz pionowy, klucz poziomy (okrągła główka, zęby po obu stronach) | łatwy, średni, trudny |
| Boże Narodzenie            | skarpeta                                                            | łatwy, średni, trudny |
| Boże Narodzenie            | laska cukrowa, czapka Mikołaja, sanki                               | średni, trudny        |
| Boże Narodzenie, Zwierzęta | renifer                                                             | trudny                |
| Wiosna, Zwierzęta          | bocian                                                              | łatwy, średni, trudny |
| Wiosna                     | konewka (łuk uchwytu na górze, dziobek z sitkiem)                   | łatwy, średni, trudny |
| Lato, Kosmos i maszyny     | żaglówka                                                            | łatwy, średni, trudny |
| Lato, Zwierzęta            | flaming, krab                                                       | łatwy, średni, trudny |
| Lato                       | wiaderko z łopatką (łuk rączki, symetryczna łopatka)                | średni, trudny        |
| Zima                       | łyżwa, rękawiczka (z kciukiem)                                      | łatwy, średni, trudny |
| Jedzenie                   | banan, kawałek pizzy, hot dog, kawałek arbuza, rożek z lodami       | łatwy, średni, trudny |
| Jedzenie                   | kukurydza                                                           | średni, trudny        |
| Kształty                   | błyskawica, strzałka, bumerang, dymek, liść                         | łatwy, średni, trudny |
| Kształty                   | element puzzla                                                      | średni, trudny        |

Parasol, kawałek arbuza, rożek z lodami i łódka z masztem mają też kategorię „Lato”. Kształty świąteczne dyktanda (GitHub 369) mają kategorię „Boże Narodzenie”, renifer także „Zwierzęta”; poziom bez rysunku kształt pomija. Jedzenie i „Kształty” mają obok obiektów z szablonów własne kształty dyktanda (GitHub 555); rogalik jest symetryczny, więc jest szablonem, nie kształtem dyktanda. Figury geometryczne kategorii „Kształty” (GitHub 198) są obiektami z szablonów; kotwica i lizak wchodzą do Kosmosu i maszyn oraz Jedzenia (GitHub 124). Te same reguły obrysu (jedna zamknięta linia, bez rozłączeń i bez styku rogiem, dziury wypełnione) obowiązują kształty tak samo jak obiekty z szablonów.

Kształty dyktanda biorą też udział w karcie „Skopiuj obrazek” (S-55), więc każdy kształt ma kolorowy rysunek wspólny dla obu kart (kredka w każdej kratce, jak w szablonach).

Liczba poleceń wynika z obiektu; im bogatszy obiekt, tym więcej poleceń. Reguły, które generator sprawdza: droga wraca do punktu startu, nie przecina się i nie dotyka sama siebie (także w narożniku kratki), mieści się w kratce, a rysunek z poleceń to dokładnie obrys sylwetki. Wariant, który łamie którąś z tych reguł, nie jest pokazany. Każde Generuj daje inny obiekt albo inny wariant niż poprzednia karta. Rodzic może włączyć „Pokaż rozwiązanie”, żeby zobaczyć na ekranie kreskę zewnętrznego obrysu. Domyślnie wyłączone; przełączenie zostawia tę samą kartę. Udane Generuj oraz zmiana poziomu, która układa nową kartę, wyłączają przełącznik. Zmiana kategorii układa nową kartę i wyłącza przełącznik, tak jak zmiana poziomu. Nieudane Generuj albo nieudana nowa karta nie zostawia poprzedniej karty: w jej miejscu jest przyczyna, a przełącznik jest wyłączony. Wydruk nigdy nie pokazuje obrysu (decyzja 2026-10-25). Wartości są startowe i zostają potwierdzone na wydruku (Open Questions 11). Wynikiem jest karta A4; kratka i polecenia zajmują większą część strony i zachowują margines co najmniej 10 mm.

### Karta „Kto ma więcej”

Dodane 2026-11-01 (M-5). Aplikacja zawsze tworzy kartę, w której każdy rząd ma dokładnie jedną poprawną odpowiedź: kupkę o większej wartości albo równe kupki. Poziom wyznaczają zestaw nominałów, wielkość sum i to, czy liczba sztuk myli. Kartka to pionowy prostokąt A4 z jednym zdaniem polecenia („Gdzie jest więcej pieniędzy? Wskaż <, > lub =.”) i pięcioma rzędami; w rzędzie stoją dwie kupki oddzielone pustym polem na znak „<”, „>” albo „=”, które wpisuje dziecko (decyzja 2026-11-01).

Kupka to zestaw monet i banknotów jednej waluty (złote, euro, dolary, funty; GitHub 324, 2026-11-09; GitHub 700). W złotych monetami są 1, 2 i 5 zł, a banknotami 10, 20, 50 i 100 zł; w euro monetami 1 i 2 €, a banknotami 5, 10, 20, 50 i 100 €; w dolarach wyłącznie banknotami 1, 5, 10, 20, 50 i 100 $, bo moneta 1 $ jest rzadko spotykana (decyzja 2026-11-09; bez 200 €); w funtach monetami są £1 i £2, a banknotami £5, £10, £20 i £50. Wartość ma w jednej walucie jedną postać, więc dolar nie ma monety 1 $ obok banknotu 1 $. Moneta to koło z grubą liczbą, banknot to prostokąt z grubą liczbą; wszystkie monety mają tę samą wielkość, żeby wielkość nie zdradzała wartości, a wszystkie banknoty tę samą (banknot 18 × 9 mm). Wygląd jest stylizowany i nie kopiuje wzorów NBP. Wartość kupki to suma nominałów; grosze i centy nie występują. Czarny rysunek euro i dolara ma przy liczbie mały znak waluty (€, $; złote bez znaku, jak dotąd).

Kolory (US-24): osobne ustawienie rodzica, niezależne od poziomu, domyślnie wyłączone. Wyłączone to czarny kontur opisany wyżej. Włączone rysuje każdy kawałek jako gotowy kolorowy obrazek użytkowniczki (`public/money/<nominał>zl.png`, w euro `<nominał>eur.png`, w dolarach `<nominał>usd.png`, w funtach `<nominał>gbp.png`; srebrna 1 zł, złota 2 zł, dwukolorowa 5 zł, banknoty 10 zł i 20 zł w różnych barwach); kolor jest czystą funkcją nominału, nominał zostaje liczbą na każdym kawałku, a obrazek jest stylizowany, bez zabezpieczeń i dokładnych wzorów NBP. Obrazek skaluje się do średnicy monety albo do rozmiaru banknotu, więc wielkość nadal nie zdradza wartości. Obrazki euro, dolara i funta są wycięte z makiet użytkowniczki. Przełącznik nie zmienia karty.

| Poziom | Nominały w złotych       | Nominały w euro          | Nominały w dolarach                 | Nominały w funtach      | Sumy w kupce | Liczba sztuk w kupce                           | Rzędy, w których liczba sztuk myli |
| ------ | ------------------------ | ------------------------ | ----------------------------------- | ----------------------- | ------------ | ---------------------------------------------- | ---------------------------------- |
| łatwy  | tylko monety 1, 2, 5     | tylko monety 1, 2        | banknoty 1 i 5 (dolar nie ma monet) | tylko monety 1, 2       | do 10        | 1–5                                            | żaden                              |
| średni | monety 1, 2, 5           | monety 1, 2 i banknot 5  | banknoty 1, 5, 10                   | monety 1, 2 i banknot 5 | do 20        | 1–8                                            | dokładnie 2 z 5                    |
| trudny | 1, 2, 5, 10, 20, 50, 100 | 1, 2, 5, 10, 20, 50, 100 | 1, 5, 10, 20, 50, 100               | 1, 2, 5, 10, 20, 50     | do 200       | 1–10, w tym najwyżej 4 banknoty (w dolarach 9) | co najmniej 3 z 5                  |

Rząd „myli”, gdy kupka z ściśle mniejszą liczbą sztuk jest ściśle więcej warta; równa liczba sztuk przy różnej wartości i remis nie „mylą”. Dwie identyczne kupki nie są remisem.

Reguły, które generator sprawdza: suma każdej kupki mieści się w sumach poziomu; kupki w jednym rzędzie różnią się wartością albo są równe tylko w jednym rzędzie na karcie (decyzja 2026-11-01: remis dozwolony); na poziomie łatwym kupki mają tylko monety (dolar nie ma monet, więc ma banknoty 1 i 5 $), najwyżej 5 sztuk i żaden rząd nie myli; w kupce jest najwyżej 4 banknoty, bo więcej nie mieści się w ramce kupki (z czterema banknotami i sześcioma monetami ramka jest pełna); w dolarach, które nie mają monet, najwyżej 9 banknotów (trzy rzędy po trzy); na poziomie średnim dokładnie 2 z 5 rzędów myli, a na trudnym co najmniej 3 z 5; kupka mieści się w polu rzędu na A4. Karta, która łamie którąś z tych reguł, nie jest pokazana. Czarny druk niczego nie traci, bo nominał to liczba, także na kolorowym obrazku. Wartości są startowe i zostają potwierdzone na wydruku (Open Questions 14). Wynikiem jest karta A4; rzędy zajmują większą część strony i zachowują margines co najmniej 10 mm.

### Karta „Który nie pasuje”

Dodane 2026-11-01 (M-5). Aplikacja zawsze tworzy kartę, w której w każdym rzędzie dokładnie jeden obrazek łamie regułę rzędu, a żadna inna reguła z listy nie wskazuje innego obrazka. Kartka to pionowy prostokąt A4 z jednym zdaniem polecenia („Który nie pasuje? Zakreśl go.”) i rzędami obrazków jeden pod drugim.

Reguły pochodzą z jawnej listy: kształt (dziewięć kształtów z katalogu sudoku: koło, kwadrat, trójkąt, serce, krzyżyk, gwiazdka, romb, księżyc, kropla; w jednym rzędzie nie stoją razem kwadrat i romb, bo romb to pochylony kwadrat; decyzja 2026-12-14, GitHub 555), rozmiar (duży lub mały), liczba (grupa 1–6 tych samych kształtów ułożonych jak oczka kostki), kolor (siedem kredek: czerwona, niebieska, zielona, pomarańczowa, fioletowa, żółta, brązowa; bez szarej i czarnej, bo mylą się z konturem) i kategoria obiektu (rysunek: kolorowy z kolorami, w jasnych odcieniach szarości bez nich; decyzja 2026-12-31). Reguła kategorii używa sześciu kategorii i 60 ikon (decyzje 2026-12-10 i 2026-12-11, GitHub 555 i 588): Zwierzęta (kot, ryba, żółw, królik, kaczka, pies, krowa, słoń, pszczoła, biedronka, bocian, pingwin), Jedzenie (marchewka, lody, banan, truskawka, arbuz, ser, babeczka, pizza, pisanka), Przyroda (drzewo, choinka, szyszka, żołądź, słonecznik, stokrotka, chmura, tulipan, bałwanek, płatek śniegu), Kosmos i maszyny (rakieta, auto, samolot, łódka, UFO, traktor, ciężarówka, rower, planeta, autobus), Domy i budowle (domek, wieża zamku, namiot, latarnia morska, wieżowiec, kościół, wiatrak, zamek, pagoda, blok, iglo), Ubrania (czapka, rękawiczka, szalik, but, kalosze, kurtka, sukienka, skarpetka). Ikony sezonowe (biedronka, bocian, pingwin, pisanka, tulipan, bałwanek, płatek śniegu, iglo) nie mają okien dat: stoją w katalogu przez cały rok. Ikony zastąpiły sylwetki z katalogu szablonów, bo pikselowe sylwetki były nieczytelne w rzędzie obrazków (makieta zatwierdzona 2026-11-08, GitHub 265). Kategoria „Kształty” nie bierze w niej udziału, bo myliłaby się z regułą kształtu. W rzędzie tej reguły n−1 różnych ikon jest z jednej kategorii, a odstająca z innej; ikona ma jedną kategorię, więc nie pasuje do dwóch odpowiedzi. Z włączonymi kolorami ikona jest kolorowym rysunkiem, bez nich tym samym rysunkiem w odcieniach szarości. Kolor rysunku nie jest cechą rzędu: `crayon` zostaje null, a reguła „kolor” go nie czyta, więc nie wskazuje odpowiedzi. Ikona nieczytelna na wydruku może być wymieniona na inny obiekt tej samej kategorii.

Rysunki katalogu „Cienie” w regule kategorii (GitHub 498, decyzja 2026-11-28, makiety w `context/changes/gh498-odd-one-out-shadows/`): wiersz reguły kategorii losuje źródło, ikony albo rysunki, i nigdy ich nie miesza, bo oba źródła mają inny podział na kategorie. Rysunki mają dziewięć rozłącznych kategorii zbudowanych z rodzin katalogu: Zwierzęta, Ptaki i owady, Morze, Pojazdy, Ubrania, Jedzenie, Rośliny, Domy i budowle, Naczynia (`PICTURE_CATEGORIES` w `src/lib/drawings/categories.ts`). Rysunki tej karty, „Od najmniejszego” i „Policz” to osobny katalog (`src/lib/drawings/`): obrazki katalogu „Cienie” i nowe rysunki w miejsce części płaskich rysunków wektorowych tej karty; pozostałych płaskich te trzy karty nie używają (decyzja 2026-12-29). Letnie rodziny trafiają do nich tak: owoce lata do Jedzenia, kraby do Morza, kapelusze do Ubrań (decyzja 2026-12-14, GitHub 563); lato na plaży i letnie rzeczy mieszają kategorie, więc nie biorą udziału, tak jak rodziny spoza tych kategorii (klucze, parasole, roboty, rakiety, bałwanki, stracharze) nie biorą udziału. W wierszu n−1 różnych rysunków jest z jednej kategorii, a odstający z innej. Z włączonymi kolorami rysunki są kolorowe, bez nich w odcieniach szarości; przełącznik układa nową kartę jak dotąd. Każde dwa cienie w wierszu różnią się co najmniej o 0,08 obrysu (próg karty „Cienie”), żeby obrysy rysunków nie były do siebie zbyt podobne (czajnik, konewka, kubek). Rysunek to jeden obrazek (liczba 1), bez kredki; rozmiar mały i duży działa jak przy ikonach. Reguła „kolor” wymaga włączonych kolorów (US-26); bez nich obrazki są czarnymi konturami.

Jeden rząd opiera się na jednej regule. Pozostałe cechy są albo jednakowe, albo są rozpraszaczami. Rozpraszacz to cecha inna niż reguła rzędu, która zmienia się tak, że każda jej wartość występuje w rzędzie co najmniej dwa razy, więc niczego nie wskazuje. Rozpraszaczami mogą być kolor (tylko z kolorami), kształt i rozmiar; liczba nigdy, a w rzędzie kategorii tylko rozmiar. Liczba rozpraszaczy z tabeli to górna granica: rząd dostaje tyle, ile cech jest dostępnych. Jednoznaczność: cecha reguły ma dokładnie jeden obrazek z wartością występującą w rzędzie raz (to odpowiedź), a żadna inna cecha nie ma takiego obrazka. Dwuznaczność liczy się względem całej listy reguł, jak w sekwencjach (decyzja 2026-11-08, GitHub 265).

| Poziom | Reguły w karcie                                | Obrazków w rzędzie | Rzędów | Rozpraszacze | Mały / duży | Grupy w regule liczby                   |
| ------ | ---------------------------------------------- | ------------------ | ------ | ------------ | ----------- | --------------------------------------- |
| łatwy  | kształt, rozmiar                               | 4                  | 5      | brak         | 0,5         | nie dotyczy (reguły liczby nie ma)      |
| średni | kształt, rozmiar, liczba, kolor (po włączeniu) | 5                  | 5      | do 1         | 0,55        | większość 2 albo 3 sztuki, odstająca ±1 |
| trudny | wszystkie, w tym kategoria obiektu             | 6                  | 6      | do 2         | 0,6         | większość 4 albo 5 sztuk, odstająca ±1  |

Każda reguła poziomu (kolor tylko z kolorami) występuje na karcie co najmniej raz, dwa sąsiednie rzędy mają różne reguły, a jedna karta nie pokazuje dwa razy tego samego rzędu. Obrazki to proste kontury; przy kategorii obiektu to rysunki, bez nazw. Wielkość „duży” znaczy, że wszystkie dziewięć kształtów ma tę samą obwiednię, czyli ten sam najdłuższy bok: dotąd kwadrat wypełniał 0,88 swojego pola, a koło, krzyżyk i serce prawie całe, więc duży krzyżyk wyglądał na większy od dużego kwadratu i mały krzyżyk był tylko o ok. 15% mniejszy od dużego kwadratu (decyzja 2026-11-28, zgłoszenie autorki; `SHAPE_FILL` w `src/lib/odd-one-out/layout.ts`, kształt „mały” ma 0,5 / 0,55 / 0,6 dużego). Kolory są osobnym ustawieniem rodzica, niezależnym od poziomu, ale na tej karcie należą do zadania: przełącznik przy pokazanej karcie układa nową kartę (jak zmiana poziomu), bo z kolorami dochodzi reguła koloru i kolorowe rozpraszacze (decyzja 2026-11-08, GitHub 265). Karta nie ma „Pokaż rozwiązanie”. Wartości są startowe i zostają potwierdzone na wydruku (Open Questions 14). Wynikiem jest karta A4; rzędy zajmują większą część strony i zachowują margines co najmniej 10 mm.

### Karta „Skopiuj obrazek”

Dodane 2026-11-01 (M-5) jako „Skopiuj rysunek na kratce”; przemianowana 2026-11-13 na życzenie użytkowniczki („na kratce” było oczywiste i zbędne w nazwie). Aplikacja zawsze tworzy kartę z jedną odpowiedzią: tymi samymi zamalowanymi kratkami w drugiej kratce. Kartka to pionowy prostokąt A4 z jednym zdaniem polecenia („Przerysuj obrazek na pustą kratkę.”) i dwiema kratkami tej samej siatki: w jednej czarna sylwetka obiektu, druga pusta. Nie ma osi symetrii ani odbicia; to różni tę kartę od symetrii.

Obiekt pochodzi z katalogu szablonów (połowa i jej odbicie, jak w nonogramie) z losowanymi częściami; detale będące dziurami w sylwetce zostają pustymi kratkami. Kategoria jak w US-20. Kolory (US-28) to osobne ustawienie rodzica, niezależne od poziomu, domyślnie wyłączone: sylwetka jest wtedy czarna. Włączone: każda kratka lewej kratki ma kolor kredki z szablonu, a dziury w sylwetce kolor szablonu albo biel, jak w symetrii (US-09); prawa kratka zostaje pusta. Przełącznik nie układa nowej karty.

Kształty dyktanda (S-55, decyzja użytkowniczki 2026-11-21 po makiecie w `context/changes/copy-drawing-asymmetric-shapes/`): obok obiektów z szablonów karta losuje też kształty z katalogu dyktanda, każdy na poziomach, na których ma rysunek, w swoich kategoriach („Wszystkie” obejmuje oba katalogi). Wchodzi 37 z 38 kształtów, wszystkie poza kluczem poziomym (łyżwa i rękawiczka od S-54, bocian i konewka od GitHub 562); klucz poziomy zostaje tylko w dyktandzie. Kształt nie jest symetryczny, a jego wariantem jest odbicie w poziomie, jak w dyktandzie. Węższy kształt jest wyśrodkowany w poziomie i w pionie. Po włączeniu kolorów kształt ma własny kolorowy rysunek z kredką w każdej kratce, w kredkach szablonów (r, g, y, b, o, s, k, n); pojazdy mają niebieskie szyby, a biel (mankiet skarpety, pasy laski, futerko czapki) jest szara, jak korpus bałwanka. Skarpeta ma szary mankiet i poziome paski czerwone i zielone.

| Poziom | Siatka (cała) | Obiekty                       | Kratka (około)                     |
| ------ | ------------- | ----------------------------- | ---------------------------------- |
| łatwy  | 8×12          | proste warianty z połowy 4×12 | 11 mm                              |
| średni | 12×15         | warianty z połowy 6×15        | 7,5 mm                             |
| trudny | 18×24         | bogate warianty z połowy 9×24 | 5 mm, czytelność potwierdza wydruk |

Dwie kratki stoją obok siebie na każdym poziomie, z odstępem 10 mm, wyśrodkowane w poziomie. Polecenie z kratkami zaczyna się 56 mm od góry strony — dokładnie na wysokości, na której zaczyna się polecenie domyślnego sudoku (4×4, bez postaci) — a nie przypięte do samej góry jak labirynt, sekwencje czy „Kto ma więcej”, ani wyśrodkowane w pionie na całej stronie jak sudoku i nonogram (decyzja 2026-11-13, GitHub 363): ten sam wzór wyśrodkowania dawałby tej karcie głębszy start niż im, bo jej siatka (ograniczona szerokością strony, nie wysokością) jest niższa niż ich. Trudny zajmuje całą szerokość między marginesami (2 × 18 × 5 mm + 10 mm = 190 mm). Kratki nie mają numerów wierszy i kolumn. Sylwetka jest wyśrodkowana w pionie w siatce, żeby szerokie obiekty (autobus, auto) nie zostawiały pustych dolnych wierszy. Jeśli wydruk pokaże, że 5 mm na trudnym jest za mało, trudny wraca do planu z siatką 12×15 i bogatszymi wariantami (decyzja 2026-11-09, Open Questions 13). Reguły, które generator sprawdza: obie kratki mają tę samą siatkę, wzór jest sylwetką obiektu z katalogu szablonów albo kształtu dyktanda (także odbitego), druga kratka jest pusta, a obie kratki mieszczą się na A4 z marginesem 10 mm. Aplikacja nie ocenia rysunku dziecka. Każde Generuj daje inny obiekt albo inny wariant niż poprzednia karta. Wartości są startowe i zostają potwierdzone na wydruku.

### Karta szlaczków

Dodane 2026-11-01 (M-5), przebudowane 2026-11-09 po makietach (`context/changes/pattern-lines-card/frame.md`, `mockup-v6.mts`). Aplikacja zawsze tworzy kartę, na której wzór każdego rzędu wynika z jawnej reguły. Poziom wyznaczają tryb, pula wzorów, łagodność kształtu i liczba rzędów. Kartka to pionowy prostokąt A4 z jednym zdaniem polecenia i rzędami jeden pod drugim, rozłożonymi równo od polecenia do dołu kartki. Karta nie ma obrazków poza postacią przy poleceniu.

Tryby. **Kropki** (Poziomy 1–2): dziecko prowadzi ołówek po kropkach rozstawionych wzdłuż wzoru; pod kropkami biegnie jasnoszara ścieżka, a start oznacza puste kółko wokół pierwszej kropki. Ścieżka jest jedna i się nie krzyżuje (pętle nie wchodzą do trybu kropek). **Kropki na początku** (Poziom 3): dwa pierwsze powtórzenia wzoru są wykropkowane, a resztę rzędu dziecko rysuje samo; jedno powtórzenie nie wystarcza, bo pojedyncza fala i górka wyglądają tak samo. Pętle i pętle w dół w tej wykropkowanej części mogą się z konstrukcji krzyżować (pętla przecina samą siebie); szara ścieżka pokazuje kierunek, a reguła „bez skrzyżowań” ich nie obejmuje (decyzja 2026-11-09, S-36 plan). **Kontynuacja** (Poziom 4): co najmniej trzy powtórzenia narysowane linią, reszta rzędu pusta.

Łagodność. Każdy rząd losuje długość kroku i stosunek wysokości do kroku z zakresu poziomu, więc ten sam wzór bywa na kilku poziomach, coraz wyższy i gęstszy. Rząd losuje wzór z puli poziomu bez powtórzeń na karcie, dopóki pula starcza.

| Poziom   | Cel projektu (nie etykieta) | Tryb                            | Rzędy | Krok     | Wysokość / krok | Pula wzorów                                                                                                                                                                                                                                        |
| -------- | --------------------------- | ------------------------------- | ----- | -------- | --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Poziom 1 | 3–4 lata                    | kropki co ok. 4 mm              | 4     | 40–52 mm | 0,2–0,42        | linia prosta, fala, zygzak, górki, miseczki, płetwy, dzwonki, czubki (ostrołuki), fala i kreska, górka i kreska, zęby smoka (piłka)                                                                                                                |
| Poziom 2 | 5–6 lat                     | kropki co ok. 3,5 mm            | 5     | 30–42 mm | 0,35–0,6        | fala, zygzak, górki, miseczki, schodki, kopce, zęby smoka, górka i kreska, domki (pięć w rzędzie), bramy, czubki, fala i kreska                                                                                                                    |
| Poziom 3 | 6–7 lat                     | dwa powtórzenia po kropkach     | 6     | 22–30 mm | 0,5–0,85        | zygzak, fala, górki, miseczki, schodki, kopce, zęby smoka, pętle, górka i kreska, ząbek i kreska, klocki, rury, domki, bramy, czubki, duży i mały ząbek, pętle w dół (j, g), laseczki (i)                                                          |
| Poziom 4 | 8–10 lat (klasy 1–3)        | kontynuacja linią, w liniaturze | 7     | 12–20 mm | z liniatury     | pętle (e), spirale, pętla wysoka i niska (l e), górka duża i mała (m n), pętla i górka, fala i pętla, górka i ząbek, schodek i górka, zęby smoka, kopce, klocki, rury, czary, pętle w dół (j g), pętla w górę i w dół, duży i mały ząbek, laseczki |

Pula Poziomu 1 ma 11 wzorów bez pętli, spirali, schodków, klocków, rur, domków i bram; kąty proste i ścieżki krzyżujące się same ze sobą zostają dla wyższych poziomów, a zęby smoka (pionowy spadek) są świadomym wyjątkiem (decyzja 2026-12-07, GitHub 555). Poziom 1 ma o 15 mm większy pusty pas na dole kartki, żeby dziecku było wygodniej trzymać kartkę, a ręka, która wyjedzie poza kształt, została na papierze. Na Poziomie 4 wysokość wzoru wyznacza liniatura (małe elementy 6,5 mm, wysokie 13 mm), więc losowany jest tylko krok 12–20 mm; stosunek wysokości do kroku dotyczy Poziomów 1–3 (decyzja 2026-11-09, S-36 plan). Poziom 4 pomaga w nauce pisania: liniatura jak w zeszycie do kaligrafii (górna, przerywana środkowa, dolna i blada linia pod dolną); małe elementy (e, o, i, m n) sięgają linii środkowej, wysokie (l) górnej, pętle w dół (j g) schodzą pod dolną. Przełącznik „Linie” (US-30) na Poziomach 3–4 włącza i wyłącza linie pomocnicze; domyślnie włączony.

Odrzucone po makietach (2026-11-09): kreski pionowe i skośne, fala po skosie, pierścienie, piramidki, obrazki startu i celu w S-36 (wracają z kategoriami, z polem „Brak”) oraz wzory z postaciami i znakami towarowymi; zostają ogólne motywy (klocki, rury, zęby smoka, czary).

Reguły, które generator sprawdza: każdy rząd ma wzór z puli poziomu; dwa rzędy jednej karty nie są takie same; w trybie samych kropek (Poziomy 1–2) ścieżka się nie krzyżuje; Poziom 3 pokazuje dokładnie dwa powtórzenia po kropkach, Poziom 4 co najmniej trzy; wzór mieści się w rzędzie i nie wchodzi w margines. Aplikacja nie ocenia rysunku dziecka (decyzja 2026-11-01). Każde Generuj daje inne parametry, inne wzory albo inną kolejność niż poprzednia karta. Wartości są startowe i zostają potwierdzone na wydruku (Open Questions 15). Wynikiem jest karta A4; rzędy zajmują większą część strony i zachowują margines co najmniej 10 mm.

### Karta krzyżówki matematycznej

Dodane 2026-11-13 (M-6, S-40, GitHub 371); makiety i poziomy zaakceptowała użytkowniczka 2026-11-13. Aplikacja zawsze tworzy kartę, na której każde puste pole da się wyliczyć bez zgadywania, a odpowiedź jest jedna. Kartka to pionowy prostokąt A4 z jednym zdaniem polecenia („Uzupełnij krzyżówkę. Działania czytaj w prawo i w dół.”) i krzyżówką pod nim, wyśrodkowaną w obszarze pod poleceniem. Poziom wyznaczają rodzaj działań, największa liczba, liczba działań (wielkość krzyżówki), kratka i liczba pustych pól razem z „łańcuchem”. Karta nie ma obrazków poza postacią przy poleceniu; nie ma kolorów ani kategorii.

Działanie to dwie liczby, jeden znak i wynik, zapisane „a ○ b = c” w pięciu kratkach w prawo albo w dół: każde pole (liczba, znak, „=”) jest osobną kratką, jak w zeszytach ćwiczeń. Znaki to „+”, „−” (U+2212), „·” i „:”. Wszystkie liczby są od 1 do największej liczby poziomu. Mnożenie jest w tabliczce mnożenia (czynniki 2–10); dzielenie: dzielnik i iloraz 2–10, bez reszty, dzielna różna od dzielnika. Krzyżówka: każde nowe działanie przecina już stojące w polu z liczbą (jedno albo dwa przecięcia); kratki dwóch działań nie stykają się bokiem poza przecięciem, a przed i za działaniem jest pusto. To samo działanie (np. 1 + 1 = 2) powtarza się na karcie tylko wtedy, gdy nie ma innego.

| Poziom | Działania | Największa liczba | Działań (cel) | Kratka do | Puste (cel) | Najwyżej pustych w działaniu | Łańcuch do |
| ------ | --------- | ----------------- | ------------- | --------- | ----------- | ---------------------------- | ---------- |
| 1      | +         | 10                | 5             | 26 mm     | 40%         | 1                            | 1          |
| 2      | + −       | 10                | 9             | 24 mm     | 45%         | 1                            | 1          |
| 3      | + −       | 20                | 13            | 17 mm     | 50%         | 2                            | 2          |
| 4      | + −       | 100               | 12            | 16 mm     | 50%         | 2                            | 3          |
| 5      | ·         | 30                | 12            | 16 mm     | 50%         | 2                            | 3          |
| 6      | · :       | 50                | 15            | 14,5 mm   | 55%         | 2                            | 4          |
| 7      | + − · :   | 100               | 20            | 13,5 mm   | 60%         | 2                            | 4          |

Poziomy to numery bez wieku i bez wieku pod opisem. Domyślny jest Poziom 2. Opisy poziomów w UI: Poziom 1 „dodawanie do 10”, Poziom 2 „dodawanie i odejmowanie do 10”, Poziom 3 „dodawanie i odejmowanie do 20”, Poziom 4 „dodawanie i odejmowanie do 100”, Poziom 5 „mnożenie do 30”, Poziom 6 „mnożenie i dzielenie do 50”, Poziom 7 „wszystkie cztery działania do 100”.

Łańcuch (decyzja 2026-11-13): puste pole ma łańcuch 1, gdy wynika z działania, w którym reszta liczb jest wpisana; łańcuch N, gdy najpierw trzeba wyliczyć pole o łańcuchu N−1. Poziomy 1–2 mają łańcuch 1 (każde puste pole wprost z podanych liczb), Poziom 3 do 2, Poziomy 4–5 do 3, Poziomy 6–7 do 4. W jednym działaniu brakuje najwyżej tylu liczb, ile pokazuje tabela. Puste pola rosną z poziomem (około 40% na Poziomie 1, 60% na Poziomie 7) i nie mają osobnej kontrolki na pasku.

„Cel” w tabeli: generator dąży do tej liczby działań i pustych pól; karta z mniejszą liczbą działań niż cel o więcej niż ustalona tolerancja nie jest pokazana (tolerancja w kodzie poziomów, z komentarzem). Ciaśniejsza siatka może dać mniej działań niż cel.

Zakreskowane miejsca (decyzja 2026-11-14): wolne miejsce w siatce, które ma kratki działań ze wszystkich czterech stron, jest zakreskowane (ukośna, jasnoszara kreska), żeby było jasne, że nic się w nim nie wpisuje; układ karty podaje je jako `gaps`.

Reguły, które generator sprawdza: każde działanie jest prawdziwe; liczby mieszczą się w zakresie poziomu; znak jest z poziomu, a mnożenie i dzielenie mieszczą się w tabliczce; kratki działań nie stykają się poza przecięciem; każde puste pole da się wyliczyć samymi działaniami z jedną brakującą liczbą (bez zgadywania); łańcuch i liczba pustych pól w działaniu mieszczą się w limitach poziomu; karta ma co najmniej jedno puste pole i nie mniej działań niż cel minus tolerancja; kolejne Generuj daje inną kartę. Karta, która łamie którąś z tych reguł, nie jest pokazana. Niezależna wyrocznia w testach potwierdza jedno rozwiązanie.

„Pokaż rozwiązanie” (decyzja 2026-11-13): rodzic może włączyć je na pasku, żeby zobaczyć brakujące liczby na ekranie jako szare cyfry; domyślnie wyłączone, nie zapamiętywane i nie drukowane. Udane Generuj i zmiana poziomu je wyłączają.

Wartości potwierdził wydruk 2026-11-14 (Open Questions 17). Wynikiem jest karta A4: krzyżówka zajmuje większą część strony i zachowuje margines co najmniej 10 mm.

### Karta „Zegar”

Dodane 2026-11-15 (M-6, slot S-41); kształt karty ustaliła użytkowniczka na interaktywnej makiecie. Aplikacja zawsze tworzy kartę, w której każda tarcza ma jedną odpowiedź: godzinę wskazaną przez wskazówki. Kartka to pionowy prostokąt A4 z jednym zdaniem polecenia i tarczami pod nim. Poziom wyznacza, jakie minuty występują i jak wygląda tarcza; tryb wyznacza, co robi dziecko; „24 h” wyznacza zapis. Karta nie ma kolorów, kategorii ani „Pokaż rozwiązanie”.

Tarcza: okrąg, liczby 1–12, kreski godzin (grubsze przy 12, 3, 6 i 9), środek. Wskazówka minutowa jest długa i cienka, godzinowa krótka i gruba; godzinowa przesuwa się z minutami (kąt 30° na godzinę plus 0,5° na minutę), jak na prawdziwym zegarze. Od Poziomu 4 tarcza ma też kreski minut. Tarczy bez liczb nie ma: to umiejętność ok. 9 lat, po nauce odczytu, i rodzic ćwiczy ją na prawdziwym zegarze (decyzja 2026-11-15). Liczby leżą nad wskazówkami z białą obwódką: długa wskazówka przechodzi przez pierścień liczb i bez obwódki zakrywa „12” o pełnej godzinie albo „6” o wpół do (decyzja 2026-11-16, po makiecie). Zegar cyfrowy to ramka z godziną zapisaną cyframi („7:30”, minuty zawsze dwiema cyframi). Pola odpowiedzi w trybie Odczytaj to dwie kratki z dwukropkiem, nie linie (decyzja 2026-11-16).

Układ (makieta zaakceptowana 2026-11-16): Odczytaj i Dorysuj to 2 kolumny × 3 rzędy z tarczą ok. 60 mm (z 24 h ok. 52–54 mm, bo pod tarczą dochodzi słowo pory dnia), kratki odpowiedzi 18 × 13 mm, zegar cyfrowy 42 × 15 mm z cyframi 10 mm; Połącz to 5 rzędów z tarczą 45 mm (z 24 h 38 mm) i kropkami ok. 85–90 mm od siebie. Liczby na tarczy mają ok. 0,2 promienia (ok. 6 mm na karcie Odczytaj). Pora dnia przy 24 h stoi pod każdą tarczą, także w trybie Dorysuj.

| Tryb                | Tarcz na karcie | Co jest na kartce                                                                | Co robi dziecko                        | Polecenie (startowe)                 | Opis w liście trybów (startowy) |
| ------------------- | --------------- | -------------------------------------------------------------------------------- | -------------------------------------- | ------------------------------------ | ------------------------------- |
| Odczytaj (domyślny) | 6 (2 × 3)       | tarcza ze wskazówkami, pod nią pola „__ : __”                                    | wpisuje godzinę                        | „Która godzina? Wpisz pod zegarem.”  | „dziecko wpisuje godzinę”       |
| Dorysuj             | 6 (2 × 3)       | pusta tarcza (tylko środek), pod nią godzina w ramce zegara cyfrowego            | rysuje obie wskazówki                  | „Dorysuj wskazówki: krótką i długą.” | „dziecko rysuje wskazówki”      |
| Połącz              | 5               | tarcze ze wskazówkami po lewej, zegary cyfrowe z tymi samymi godzinami po prawej | łączy kreską tarczę z zegarem cyfrowym | „Połącz zegar z tą samą godziną.”    | „dziecko łączy zegar z godziną” |

Tryb wybiera się na pasku z listy, tak jak poziom: przycisk „Tryb: Odczytaj” otwiera listę trzech trybów, a każdy wiersz ma nazwę i pół zdania o tym, co robi dziecko (decyzja 2026-11-16, S-41).

| Poziom   | Cel projektu (nie etykieta) | Minuty             | Tarcza                     | Opis w UI (startowy)      |
| -------- | --------------------------- | ------------------ | -------------------------- | ------------------------- |
| Poziom 1 | 5–6 lat                     | :00                | liczby 1–12, kreski godzin | „pełne godziny”           |
| Poziom 2 | 6–7 lat                     | :00 i :30          | jak wyżej                  | „pełne godziny i wpół do” |
| Poziom 3 | 7 lat                       | :00, :15, :30, :45 | jak wyżej                  | „kwadranse”               |
| Poziom 4 | 7–8 lat                     | co 5 minut         | dochodzą kreski minut      | „co 5 minut”              |
| Poziom 5 | 8–9 lat                     | dowolna minuta     | jak Poziom 4               | „co minutę”               |

Domyślny jest Poziom 1, tryb Odczytaj i 24 h wyłączone (decyzja 2026-11-15). Cel projektu to szacunek z typowego toku nauki zegara w przedszkolu i klasach 1–3; nie jest etykietą na pasku ani wiekiem pod opisem, jak w szlaczkach. Tryby od najłatwiejszego: Połącz (dziecko rozpoznaje godzinę wśród podanych), Odczytaj (przypomina ją sobie i wpisuje), Dorysuj (musi wiedzieć, gdzie stoi wskazówka godzinowa, i odróżnić długość wskazówek). Od Poziomu 2 co najmniej połowa tarcz na karcie ma minuty nowe dla poziomu (Poziom 2 :30, Poziom 3 :15 i :45, Poziom 4 wielokrotności 5 poza kwadransami, Poziom 5 minuty niepodzielne przez 5), żeby karta wyższego poziomu nie wyszła z samych łatwiejszych godzin (decyzja 2026-11-16, po makiecie).

„24 h”: osobny przełącznik, niezależny od poziomu i trybu, domyślnie wyłączony. Wyłączony: godziny 1:00–12:59 (12:30, nie 0:30). Włączony: godziny z całej doby, zapis 0:00–23:59, a pod każdą tarczą słowami pora dnia: „rano” 5:00–11:59, „po południu” 12:00–17:59, „wieczorem” 18:00–21:59, „w nocy” 22:00–4:59. Zakresy są wspólne dla wszystkich języków. Godziny po północy (0:00–4:59) mają w słowniku osobne słowo, więc język może nazywać je inaczej niż późny wieczór; po polsku, angielsku i niemiecku jest to to samo słowo co przed północą. W każdym języku godziny h i h + 12, które karta może pokazać, mają różne słowa (decyzja 2026-12-26, GitHub 702). Generator nie losuje godzin w pierwszej i ostatniej godzinie pory dnia (np. 12:xx, 17:xx), żeby granica pory nie budziła sporu („w południe” czy „po południu”). Nie losuje też godzin po północy (0:00–0:59), bo dziecko łatwo wpisze 12:30 albo 24:30 zamiast 0:30; „w nocy” daje więc 23:xx i 1:00–3:59 (decyzja 2026-11-16, po makiecie). Pora dnia jest słowem, nie ikoną, bo słońce i księżyc są dwuznaczne, a 24 h jest dla dzieci, które czytają (klasy 2–3) (decyzja 2026-11-15). Granice pór potwierdził wydruk 2026-11-16 i zostają bez zmian.

Reguły, które generator sprawdza: każda godzina ma minuty z poziomu; od Poziomu 2 co najmniej połowa tarcz ma minuty nowe dla poziomu; godziny na jednej karcie się nie powtarzają (przy wyłączonym 24 h 7:30 i 19:30 to ta sama godzina); w trybie Połącz kolejność zegarów cyfrowych różni się od kolejności tarcz i żaden zegar cyfrowy nie stoi na wysokości swojej tarczy; przy 24 h żadna godzina nie leży w godzinie granicznej pory dnia ani po północy (0:xx); kąty wskazówek wynikają z godziny; tarcze mieszczą się na A4 z marginesem 10 mm. Karta, która łamie którąś z tych reguł, nie jest pokazana. Zmiana poziomu, trybu albo „24 h” przy pokazanej karcie od razu układa nową kartę. Każde Generuj daje inne godziny albo inną kolejność niż poprzednia karta. Wartości potwierdził wydruk i próba z dzieckiem (2026-11-16). Wynikiem jest karta A4; tarcze zajmują większą część strony i zachowują margines co najmniej 10 mm.

### Karta kodowania

Dodane 2026-11-17 (M-7, S-42); kształt karty ustaliła użytkowniczka na makiecie (`context/changes/coding-card/mockup.mts`, `frame.md`). Aplikacja zawsze tworzy kartę z jedną odpowiedzią. Kartka to pionowy prostokąt A4 z jednym zdaniem polecenia i kratką pod nim, a pod kratką rzędem pól ze strzałkami; blok kratki i pól jest wyśrodkowany w obszarze pod poleceniem. Poziom wyznacza kratkę, długość drogi, zakręty, przeszkody, zapis i liczbę pól przykładu; tryb wyznacza, co robi dziecko. Karta nie ma kolorów, kategorii ani „Pokaż rozwiązanie”.

Kratka: pola wolne (białe) i przeszkody (szare pola, decyzja 2026-11-17: kreskowanie odpadło). W polu startu stoi wybrana postać (ten sam obrazek co przy poleceniu, także własny obrazek rodzica); przy „Brak” start to kółko z napisem „Start”. Krok to przejście o jedno pole w prawo, w lewo, w górę albo w dół, bez skosów, bez wchodzenia na przeszkodę i poza kratkę. Strzałki są bezwzględne (→ ← ↑ ↓), jak w dyktandzie graficznym; „obróć się w lewo” nie występuje. Strzałki są rysowane kreską, nie znakiem czcionki, żeby telefon i drukarka rysowały je tak samo.

| Tryb              | Co jest na kartce                                                                                             | Co robi dziecko                                             | Polecenie (startowe)                                                                                                                                 |
| ----------------- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Zapisz (domyślny) | postać na starcie, meta (flaga w szachownicę), pod kratką puste pola; pierwsze pola wpisane szarym (przykład) | zapisuje strzałkami drogę postaci do mety                   | „Zapisz strzałkami najkrótszą drogę do mety. Jedna strzałka to jeden krok.” (Poziom 4: „Zapisz najkrótszą drogę do mety. Liczba kratek i strzałka.”) |
| Wykonaj           | postać na starcie, trzy obrazki (gwiazdka, serce, koło), pod kratką podane strzałki                           | idzie za strzałkami i zakreśla obrazek, na którym skończyło | „Idź za strzałkami. Zakreśl, dokąd dojdziesz.”                                                                                                       |

Tryb wybiera się na pasku z listy, tak jak w zegarze: przycisk „Tryb: Zapisz” otwiera listę dwóch trybów, a każdy wiersz ma nazwę i pół zdania o tym, co robi dziecko. Tryb nie zależy od poziomu; domyślny jest Zapisz. Opisy w liście trybów: Zapisz „dziecko zapisuje drogę”, Wykonaj „dziecko idzie za strzałkami”.

| Poziom   | Kratka | Bok pola (około) | Przeszkody (około) | Kroków drogi | Zakrętów (co najmniej) | Zapis                            | Pola przykładu (Zapisz) | Opis w UI (startowy)          |
| -------- | ------ | ---------------- | ------------------ | ------------ | ---------------------- | -------------------------------- | ----------------------- | ----------------------------- |
| Poziom 1 | 5×5    | 34 mm            | 24% pól            | 6–8          | 1                      | jedna strzałka na krok           | 1                       | „kratka 5×5, krótka droga”    |
| Poziom 2 | 6×6    | 29 mm            | 26% pól            | 9–12         | 2                      | jedna strzałka na krok           | 1                       | „kratka 6×6, dłuższa droga”   |
| Poziom 3 | 8×8    | 22 mm            | 28% pól            | 13–17        | 3                      | jedna strzałka na krok           | 2                       | „kratka 8×8, więcej zakrętów” |
| Poziom 4 | 10×10  | 18 mm            | 30% pól            | 18–24        | 4                      | „3 →” (liczba kratek i strzałka) | 2                       | „kratka 10×10, zapis „3 →””   |

Domyślny jest Poziom 1. Poziomy to numery bez wieku i bez wieku pod opisem. Na Poziomie 4 kolejne kroki w tym samym kierunku łączą się w jedno polecenie „liczba kratek i strzałka”, jak w dyktandzie, więc droga 24 kroków to ok. 9 pól zamiast 24. Pola przykładu to pierwsze kroki odpowiedzi wpisane szarym, bledsze niż druk, jak podpowiedź przy osi w symetrii; pokazują, jak się zapisuje strzałki (na Poziomie 4 np. „1 →”, „2 ↑”), a dziecko pisze dalej. W trybie Wykonaj pól przykładu nie ma, bo strzałki są podane.

Zapisz — jedna najkrótsza droga: generator losuje przeszkody, start i metę i liczy wyszukiwaniem wszerz (BFS) odległość i liczbę najkrótszych dróg od startu do każdego pola; kratka jest dobra, gdy do mety prowadzi dokładnie jedna najkrótsza droga, jej długość i liczba zakrętów mieszczą się w poziomie. Pól na strzałki jest dokładnie tyle, ile kroków tej drogi (na Poziomie 4 tyle, ile poleceń „n →”): to jedyna najkrótsza droga. Polecenie mówi „najkrótszą”, żeby dziecko wiedziało, której drogi szukamy, bo objazd o tej samej liczbie kroków albo dłuższy, który mieści się w polach, też bywa możliwy (aplikacja nie ocenia rysunku dziecka). Inne, dłuższe drogi do mety mogą istnieć. Wyszukiwanie drogi labiryntu (`countPaths` w `src/lib/maze/generate.ts`) liczy drogi między ścianami komórek, a nie po polach z przeszkodami, więc karta ma własne, krótkie wyszukiwanie.

Wykonaj — jedna kratka końcowa: droga ze strzałek jest losowana po wolnych polach, bez wracania na to samo pole (dziecko nie gubi się na skrzyżowaniu własnej drogi), z długością i liczbą zakrętów poziomu; nie musi być najkrótsza. Kończy się na jednym z trzech obrazków; dwa pozostałe stoją blisko końca drogi (do 3 kroków), ale nie na niej, żeby dziecko nie zatrzymało się za wcześnie. Który obrazek jest celem, losuje się z kartą.

Reguły, które generator sprawdza: start, meta i obrazki leżą na wolnych polach; droga odpowiedzi nie wchodzi na przeszkodę ani poza kratkę i nie wraca na to samo pole; w Zapisz najkrótsza droga do mety jest dokładnie jedna, ma długość i liczbę zakrętów poziomu, a liczba pól równa się liczbie kroków (Poziom 4: liczbie poleceń); w Wykonaj droga kończy się na obrazku-celu, a pozostałe obrazki nie leżą na drodze; kratka i pola mieszczą się na A4 z marginesem 10 mm. Karta, która łamie którąś z tych reguł, nie jest pokazana. Zmiana poziomu albo trybu przy pokazanej karcie od razu układa nową kartę. Każde Generuj daje inną kratkę albo inną drogę niż poprzednia karta. Wartości potwierdził wydruk (Open Questions 18). Wynikiem jest karta A4; kratka i pola zajmują większą część strony i zachowują margines co najmniej 10 mm.

### Karta „Od najmniejszego”

Dodane 2026-11-18 (M-7, S-48, GitHub 420); kształt karty ustaliła użytkowniczka na makiecie (`context/changes/size-order-card/mockup.mts`). Aplikacja zawsze tworzy kartę, w której każdy rząd ma jedną odpowiedź z samej konstrukcji: różne wielkości jednego obrazka, bez solvera. Kartka to pionowy prostokąt A4 z jednym zdaniem polecenia („Ponumeruj od najmniejszego. Cyfrą albo kropkami.”) i rzędami jeden pod drugim, rozłożonymi równo od polecenia do dołu kartki.

Rząd to jeden obrazek w n wielkościach, w losowej kolejności, która nie jest ani rosnąca, ani malejąca. Obrazek to rysunek jednej z 60 codziennych rzeczy (ikon) karty „Który nie pasuje”, jeden z dziewięciu kształtów sudoku albo rysunek z katalogu rysunków karty „Który nie pasuje” (ok. 600 obrazków, bez płaskich rysunków karty „Cienie”; decyzja 2026-12-29). Karta ma co najmniej jedną codzienną rzecz, jeden kształt i jeden rysunek z całego katalogu, a pozostałe rzędy losuje po równo spośród trzech źródeł (rysunków jest wielokrotnie więcej, więc bez tego zdominowałyby kartę); nie powtarza obrazka ani rodziny rysunków (dwa rysunki jednej rodziny są do siebie podobne). Rysunek ma wysokość i szerokość czarnej sylwetki cienia (maska 64×64 karty „Cienie”), więc szeroki rysunek (korona, łódka) zmniejsza cały rząd, a filtr najmniejszego kroku (2 mm na papierze) odrzuca te zbyt szerokie (decyzja 2026-11-18). Kategorii nie ma: rząd to jeden obrazek w kilku wielkościach, więc karta nie wybiera obiektów według kategorii. Wielkość to wysokość obrysu obrazka; obrazki rzędu mają jedną skalę i stoją na wspólnej linii dolnej, a kontur kształtu ma stałą grubość (ok. 1 mm), żeby grubość kreski nie była drugą wskazówką wielkości. Najwyższy obrazek rzędu wypełnia wysokość rzędu nad polem odpowiedzi; szeroki obrazek (żółw, auto) zmniejsza cały rząd, tak żeby najszerszy mieścił się w swojej części szerokości rzędu.

Pod każdym obrazkiem jest puste pole o wysokości ok. 13 mm i szerokości do 30 mm: mieści cyfrę albo do pięciu kropek. Nie ma klucza ani przełącznika „cyfry / kropki” (decyzja 2026-11-18).

| Poziom | Obrazków w rzędzie | Rzędów | Wysokości (ułamek najwyższego) | Najmniejszy krok | Najwyższy obrazek (około) |
| ------ | ------------------ | ------ | ------------------------------ | ---------------- | ------------------------- |
| łatwy  | 3                  | 4      | 0,48 / 0,74 / 1                | ×1,35            | 36 mm                     |
| średni | 4                  | 4      | 0,5 / 0,63 / 0,79 / 1          | ×1,25            | 36 mm                     |
| trudny | 5                  | 5      | 0,55 / 0,65 / 0,76 / 0,87 / 1  | ×1,14            | 24 mm                     |

„Najmniejszy krok” to stosunek wysokości dwóch najbliższych wielkości w rzędzie. Opisy poziomów w UI: łatwy „3 obrazki, wyraźne różnice”, średni „4 obrazki, mniejsze różnice”, trudny „5 obrazków, małe różnice”. Domyślny jest łatwy. Kierunek jest zawsze „od najmniejszego”.

Kolory (US-38): osobne ustawienie rodzica, niezależne od poziomu, domyślnie wyłączone (rysunki w odcieniach szarości, kształty jako czarne kontury). Włączone: rząd kształtów jest wypełniony jedną kredką z siedmiu kredek „Który nie pasuje” (bez szarej i czarnej), a kolejne rzędy mają różne kredki. Kolor jest ten sam dla wszystkich obrazków rzędu, więc nie zdradza wielkości. Rysunek ma własne barwy i kredka rzędu go nie dotyczy (decyzje 2026-11-28 i 2026-12-29). Przełącznik nie układa nowej karty.

Reguły, które generator sprawdza: obrazki rzędu to ta sama sylwetka w różnych wysokościach; każde dwie sąsiednie wielkości różnią się co najmniej o krok poziomu; rząd nie jest ułożony rosnąco ani malejąco; karta nie powtarza obrazka ani rodziny rysunków i ma co najmniej jeden kształt i jeden rysunek; obrazki i pola mieszczą się w rzędzie i na A4 z marginesem 10 mm. Karta, która łamie którąś z tych reguł, nie jest pokazana. Karta nie ma „Pokaż rozwiązanie”. Każde Generuj daje inne obrazki albo inną kolejność niż poprzednia karta. Wartości są startowe i zostają potwierdzone na wydruku (Open Questions 19). Wynikiem jest karta A4; rzędy zajmują większą część strony i zachowują margines co najmniej 10 mm.

### Karta „Labirynt liczbowy”

Dodane 2026-11-20 (M-7, S-49, GitHub 421); kształt karty i poziomy ustaliła użytkowniczka na makiecie (`context/changes/number-maze-card/mockup.mts`, `stats.md`). Aplikacja zawsze tworzy kartę z jedną drogą od startu do mety. Kartka to pionowy prostokąt A4 z jednym zdaniem polecenia i kratką pod nim, wyśrodkowaną w poziomie; w każdej kratce stoi gruba liczba. Start to lewy górny róg z napisem „Start” nad kratką, meta prawy dolny z napisem „Meta” pod kratką; obie kratki mają grubą ramkę. Karta nie ma obrazków poza postacią przy poleceniu; nie ma kolorów, kategorii ani „Pokaż rozwiązanie” (decyzja 2026-11-20).

Droga: losowa droga bez samoprzecięć po sąsiednich kratkach (w prawo, w lewo, w górę, w dół) od startu do mety przez dokładnie tyle kratek, ile liczb ma poziom. Na drodze stoją kolejne liczby poziomu: pierwsza na starcie, ostatnia na mecie. Liczba kratek drogi ma tę samą parzystość co liczba kratek najkrótszej drogi do mety (inaczej meta jest nieosiągalna); każdy poziom z tabeli ją spełnia.

Pułapki: każda kratka poza drogą dostaje liczbę z zakresu poziomu (w kroku poziomu), bliską liczbom sąsiednich kratek drogi: najwyżej 3 kroki od nich na Poziomach 1–2 i 2 kroki na Poziomach 3–6 (decyzja 2026-11-20: kuszące na każdym poziomie). Pułapka nigdy nie jest następną liczbą żadnej sąsiedniej kratki drogi i nie powtarza pierwszej ani ostatniej liczby. Kratka bez sąsiada na drodze dostaje dowolną liczbę z zakresu poza tymi dwiema.

| Poziom | Liczby            | Kratka | Droga (kratek) | Pułapki | Kratka (około) | Polecenie                                     |
| ------ | ----------------- | ------ | -------------- | ------- | -------------- | --------------------------------------------- |
| 1      | 1–15              | 5×5    | 15 z 25        | 10      | 30 mm          | „Idź po liczbach 1, 2, 3… od startu do mety.” |
| 2      | 1–20              | 5×6    | 20 z 30        | 10      | 30 mm          | jak wyżej                                     |
| 3      | 1–30              | 6×7    | 30 z 42        | 12      | 30 mm          | jak wyżej                                     |
| 4      | 1–50              | 8×9    | 50 z 72        | 22      | 24 mm          | jak wyżej                                     |
| 5      | co 2: 2, 4 … 60   | 6×7    | 30 z 42        | 12      | 30 mm          | „Licz co 2: 2, 4, 6… od startu do mety.”      |
| 6      | co 5: 5, 10 … 200 | 7×8    | 40 z 56        | 16      | 27 mm          | „Licz co 5: 5, 10, 15… od startu do mety.”    |

Poziomy to numery bez wieku i bez wieku pod opisem. Opisy poziomów w UI (startowe): Poziom 1 „liczby do 15, duża kratka”, Poziom 2 „liczby do 20”, Poziom 3 „liczby do 30”, Poziom 4 „liczby do 50, mniejsza kratka”, Poziom 5 „liczenie co 2 do 60”, Poziom 6 „liczenie co 5 do 200”. Domyślny jest Poziom 1. Kratka ma najwyżej 30 mm i wypełnia szerokość albo wysokość pod poleceniem.

Reguły, które generator sprawdza: droga nie wraca na żadną kratkę i idzie tylko po sąsiednich kratkach; pierwsza liczba stoi na starcie, ostatnia na mecie; idąc od startu, z każdej kratki drogi dokładnie jedna sąsiednia kratka ma następną liczbę (sprawdzenie niezależne od budowy karty); pułapki są w zakresie poziomu i nie powtarzają pierwszej ani ostatniej liczby; kratka mieści się na A4 z marginesem 10 mm. Karta, która łamie którąś z tych reguł, nie jest pokazana. Każde Generuj daje inną drogę albo inne pułapki niż poprzednia karta. W makiecie najdłuższe ułożenie karty to ok. 0,6 s na Poziomie 4 (droga przez 50 z 72 kratek), na pozostałych poziomach poniżej 0,1 s. Wartości są startowe i zostają potwierdzone na wydruku (Open Questions 20). Wynikiem jest karta A4: kratka zajmuje większą część strony i zachowuje margines co najmniej 10 mm.

### Karta „Cienie”

Kształt karty, obrazki i poziomy ustaliła użytkowniczka na makiecie v2 (S-47, GitHub 419). Historia decyzji, pomiary i lista rodzin: `context/archive/prd-cienie-historia.md`.

Aplikacja zawsze tworzy kartę z jedną odpowiedzią: każdy obrazek pasuje do dokładnie jednego cienia. Kartka to pionowy prostokąt A4 z jednym zdaniem polecenia („Połącz każdy obrazek z jego cieniem.”) i parami pod nim, rozłożonymi równo od polecenia do dołu kartki. W każdym rzędzie stoi obrazek po lewej i cień po prawej, z kropkami po wewnętrznych stronach kolumn; środek kartki zostaje wolny na kreskę. Kolejność cieni jest losowa, a żaden cień nie stoi w rzędzie swojego obrazka. Karta nie ma kategorii, kolorów do wyboru ani „Pokaż rozwiązanie”.

**Obrazki.** Własny katalog karty, a nie sylwetki z katalogu szablonów ani ikony z „Który nie pasuje”. Obrazek ma ciemny kontur i prawdziwe, uproszczone kolory rzeczy, jednolitymi barwami, bez cieniowania. Części nie nachodzą na siebie tak, żeby w środku kształtu było widać ich krawędzie (choinka to jeden obrys z trzema piętrami). Detal (okno, pestka, oko, pasek) leży wewnątrz obrysu i cień go pomija. Cień to ten sam rysunek bez detali, cały czarny, tej samej wielkości co obrazek, bez obrotu i odbicia. Wszystkie obrazki karty mają jedną wielkość pola.

Są dwa rodzaje rysunków: wektorowe rysowane w kodzie (naczynia, domy, kwiaty, owoce, warzywa, zwierzęta, ubrania, zabawki, pozy zwierząt) i rastrowe, oryginalne rysunki użytkowniczki wycięte z arkuszy (PNG w `public/shadows/`, większość rodzin). Cień rastrowego rysunku to ten sam rysunek w czerni, a jego maska 64×64 jest zapisana w kodzie jako dane. Nowe rysunki wchodzą skryptami `scripts/shadows-cutout.mjs` (wycina i liczy maski; odrzuca rysunek, którego cień jest za podobny do innego w rodzinie) i `scripts/shadows-colors.mjs` (histogramy kolorów).

**Rodziny.** Obrazki są ułożone w rodziny, a trudność karty to podobieństwo obrazków, nie drobniejszy rysunek (decyzja użytkowniczki 2026-11-20). Rodzina to 6–13 rysunków: różne rzeczy jednej tematyki albo jedna rzecz w różnych wariantach lub pozach. Katalog ma 77 rodzin, w tym zwierzęta świata (9 rysunków; decyzja 2027-01-01, GitHub 831) i letnie: lato na plaży (7 rysunków), owoce lata, letnie rzeczy, kapelusze i kraby (po 8; decyzja 2026-12-13, GitHub 563). Katalog nie ma okien dat.

**Poziomy.** Numery bez wieku pod opisem. Identyfikatory w danych zostają: Poziomy 1–3 to dawne łatwy, średni i trudny, więc zapisane profile wczytują się bez migracji. Domyślny jest Poziom 1.

| Poziom   | Par | Obrazki                                                                  | Pole obrazka (około) | Próg różnicy cieni |
| -------- | --- | ------------------------------------------------------------------------ | -------------------- | ------------------ |
| Poziom 1 | 4   | zupełnie różne rzeczy, każda z innej rodziny (rodziny dowolnego poziomu) | 52 mm                | 0,08               |
| Poziom 2 | 5   | różne rzeczy z jednej rodziny, której poziom to 2                        | 43 mm                | 0,08               |
| Poziom 3 | 6   | z jednej rodziny, której poziom to 3 (np. warianty jednej rzeczy)        | 35 mm                | 0,08               |
| Poziom 4 | 6   | z jednej rodziny, której poziom to 4 (bardzo podobne cienie, np. pozy)   | 35 mm                | 0,025              |

Opisy w UI: Poziom 1 „4 pary, różne rzeczy”, Poziom 2 „5 par, wyraźnie różne cienie”, Poziom 3 „6 par, podobne cienie”, Poziom 4 „6 par, bardzo podobne cienie”.

**Poziom rodziny** wynika z pomiaru, nie z rodzaju rodziny (decyzje 2026-11-28, GitHub 494 i 503). Rodzina dostaje trudniejszy z dwóch poziomów:

- Z miary cienia, `familyDifficulty` (`src/lib/shadows/difficulty.ts`): średnia, po wszystkich kartach z 6 rysunków rodziny, najmniejszej różnicy dwóch cieni na karcie (`shadowDifference` na maskach 64×64). Poniżej 0,15 Poziom 4, poniżej 0,26 Poziom 3, inaczej Poziom 2 (`FAMILY_LEVEL_CUTS`).
- Z „wyglądu”, `familyLook` (`src/lib/shadows/look.ts`): iloczyn miary cienia i miary koloru, każda 0 dla obrazków takich samych i 1 dla zupełnie różnych. Cień: średnia po parach rodziny różnicy rozmytych cieni o jednakowym polu, dopasowanych w skali 0,9–1,1 i z przesunięciem. Kolor: średnia po parach tego, jak mało nakładają się histogramy kolorów (przedziały 4×4×4, bez konturu i tła). Poniżej 0,052 Poziom 4, poniżej 0,25 Poziom 3, inaczej Poziom 2 (`FAMILY_LOOK_CUTS`).

Cięcia leżą w lukach zmierzonego katalogu, a test pilnuje, żeby poziom każdej rodziny zgadzał się z jej miarami, bez ręcznych wyjątków. Histogramy rysunków rastrowych są danymi w kodzie, kolor wektorów test liczy z palety `--picture-*`.

**Pozy (Poziom 4).** Rodziny jednej rzeczy w różnych pozach. Pięć rodzin rysowanych w kodzie (kot, pies, królik, ptak, miś) ma po osiem póz: trzy szczegóły obrysu, każdy w dwóch stanach. Szczegół zmienia się tylko po jednej stronie rzeczy, więc żadna poza nie jest lustrzanym odbiciem innej, a zwierzę ma w każdej pozie wszystkie łapy (ptak dwie nogi). Rodziny rastrowe (koty, bałwanki, rakiety, stracharze i inne postacie w pozach) nie podlegają tej zasadzie: ich pozy różnią się całą sylwetką, a wszystkie patrzą w tę samą stronę. Poziom 4 ma niższy próg różnicy cieni, bo pozy różnią się mniejszą częścią obrysu.

**Reguły, które generator sprawdza:**

- karta ma liczbę par poziomu;
- obrazki pochodzą z rodzin zgodnych z poziomem (Poziom 1: każdy z innej rodziny; Poziomy 2–4: jedna rodzina o tym poziomie);
- cienie karty różnią się parami co najmniej o próg poziomu (część obrysu, cienie porównane w jednej siatce);
- żaden cień nie stoi w rzędzie swojego obrazka;
- obrazki mieszczą się na A4 z marginesem 10 mm.

Karta, która łamie którąś z reguł, nie jest pokazana. Każde Generuj daje inne obrazki albo inną kolejność niż poprzednia karta. Wynikiem jest karta A4: pary zajmują większą część strony i zachowują margines co najmniej 10 mm.

Wartości poziomów i progi potwierdził wydruk użytkowniczki (Open Questions 21 i 22; rodziny dodane do 2026-12-05 sprawdzone na ekranie i na wydruku w Safari, Chrome iOS i Brave iOS).

### Karta „Policz”

Kształt karty ustaliła użytkowniczka na makiecie (`context/changes/count-card/mockup.mts`). Aplikacja zawsze tworzy kartę, w której każda grupa do policzenia ma jedną odpowiedź z samej konstrukcji: liczbę ułożonych obrazków, bez solvera. Kartka to pionowy prostokąt A4 z poleceniem i zadaniem pod nim. Poziom wyznacza, co i do ilu dziecko liczy; „Odpowiedź” wyznacza, jak pokazuje wynik.

Obrazek to rysunek z katalogu rysunków karty „Który nie pasuje” (bez płaskich rysunków karty „Cienie”), z jej dziewięciu kategorii, bez 9 rysunków, których czarną sylwetkę trudno nazwać (lista w `src/lib/count/pictures.ts`; pozostałe karty mają je nadal). Wszystkie obrazki jednego rodzaju to ten sam rysunek w tej samej wielkości, bez obrotu i odbicia. Na każdym poziomie każdy rodzaj jest z innej kategorii, a dwa rysunki tej samej rzeczy z różnych kategorii (żółwie morskie; wróbel wśród zwierząt i ptaki) nie stoją na jednej karcie; takie grupy wskazuje się jawnie, bo porównanie cieni ich nie wykrywa. Wielkość obrazka to jego dłuższy bok.

| Poziom | Dziecko liczy                    | Liczby na karcie (startowe) | Układ                            | Obrazek (około) | Najmniejszy odstęp | Odpowiedź           |
| ------ | -------------------------------- | --------------------------- | -------------------------------- | --------------- | ------------------ | ------------------- |
| 1      | do 5, jeden rodzaj w rzędzie     | 2–5                         | 4 rzędy                          | 21 mm           | 4 mm               | do wyboru           |
| 2      | do 10, jeden rodzaj w rzędzie    | 6–10                        | 4 rzędy                          | 14 mm           | 3 mm               | do wyboru           |
| 3      | do 10, cztery rodzaje wymieszane | 4–10                        | jedno pole, pod nim 4 odpowiedzi | 19 mm           | 3,5 mm             | zawsze wpisz liczbę |
| 4      | do 20, trzy rodzaje wymieszane   | 11–20                       | jedno pole, pod nim 3 odpowiedzi | 14 mm           | 3,5 mm             | zawsze wpisz liczbę |

Liczby na jednej karcie się nie powtarzają. Opisy poziomów w UI (startowe): Poziom 1 „do 5, jeden rodzaj w rzędzie”, Poziom 2 „do 10, jeden rodzaj w rzędzie”, Poziom 3 „do 10, cztery rodzaje wymieszane”, Poziom 4 „do 20, trzy rodzaje wymieszane”. Domyślny jest Poziom 1.

| „Odpowiedź”               | Dla dziecka, które           | Miejsce na odpowiedź w rzędzie                | Polecenie                                 | Opis w liście (startowy)               |
| ------------------------- | ---------------------------- | --------------------------------------------- | ----------------------------------------- | -------------------------------------- |
| Narysuj kropki (domyślna) | nie zna cyfr                 | puste pole, 70 × 40 mm (Poziom 2: 62 × 42 mm) | „Narysuj tyle kropek, ile jest obrazków.” | „dziecko rysuje tyle samo kropek”      |
| Zakreśl liczbę            | zna cyfry, ale ich nie pisze | trzy liczby w jednej ramce 62 × 28 mm         | „Zakreśl, ile jest obrazków.”             | „dziecko wybiera jedną z trzech liczb” |
| Wpisz liczbę              | pisze cyfry                  | puste pole 32 × 28 mm                         | „Wpisz, ile jest obrazków.”               | „dziecko pisze liczbę”                 |

Na Poziomach 3–4 polecenie to „Wpisz, ile jest obrazków każdego rodzaju.”, a pole na liczbę ma 28 × 26 mm i stoi pod obrazkiem swojego rodzaju (ok. 19 mm).

Trzy liczby do zakreślenia to trzy kolejne liczby, rosnąco, od 1 do największej liczby poziomu, a wśród nich liczba obrazków w rzędzie. Dobra liczba nie stoi we wszystkich rzędach na tym samym miejscu. Liczby mają ok. 13 mm wysokości czcionki i dość miejsca wokół, żeby zakreślić jedną bez dotykania sąsiedniej.

Rzędy dzieli cienka przerywana szara linia, a miejsca na odpowiedź stoją przy prawym marginesie. Pole z wymieszanymi obrazkami ma ramkę; odpowiedzi stoją pod nią, poza polem.

Kolory (US-55): osobne ustawienie rodzica, niezależne od poziomu, domyślnie wyłączone (rysunki w odcieniach szarości, decyzja 2026-12-31). Włączone: kolorowe rysunki, jak w regule kategorii karty „Który nie pasuje”; ramki i liczby zostają czarne. Ani przełącznik, ani „Odpowiedź” nie układają nowej karty.

Reguły, które generator sprawdza: liczby są w zakresie poziomu i nie powtarzają się na karcie; w polu jest dokładnie tyle obrazków każdego rodzaju, ile wynosi odpowiedź; obrazki jednego rodzaju są identyczne, a rodzaje się nie powtarzają (na Poziomach 3–4 są też z różnych kategorii); dwa obrazki nie są bliżej niż najmniejszy odstęp poziomu; przy zakreślaniu dokładnie jedna z trzech liczb jest dobra; wszystko mieści się w swoich polach i na A4 z marginesem 10 mm. Karta, która łamie którąś z tych reguł, nie jest pokazana. Karta nie ma „Pokaż rozwiązanie” ani kategorii. Każde Generuj daje inne obrazki, inne liczby albo inne rozłożenie niż poprzednia karta. Wartości są startowe i zostają potwierdzone na wydruku (Open Questions 33). Wynikiem jest karta A4: zadanie zajmuje większą część strony i zachowuje margines co najmniej 10 mm.

### Karta „Sklepik”

Aplikacja zawsze tworzy kartę, w której każda cena ma dokładnie jedną kupkę tej wartości. Kartka to pionowy prostokąt A4 z poleceniem „Ile zapłacisz? Połącz cenę z potrzebnymi pieniędzmi.” i rzędami pod nim. W rzędzie po lewej stoi towar z metką, na której jest cena zapisana tak jak w języku strony („5 zł”, „5 $”, a po angielsku „$5”), a po prawej kupka pieniędzy w ramce. Kropki po wewnętrznych stronach zostawiają środek kartki wolny na kreskę.

Towar to rzecz z jawnej listy rzeczy, które da się kupić, z rysunkiem z katalogu rysunków (`src/lib/drawings/`) albo narysowanym tylko dla tej karty. Każdy towar ma przedział cen w pełnych jednostkach, osobno w złotych, euro, dolarach i funtach. Ceny są przybliżone i mają nie dziwić rodzica. Kupka, monety i banknoty są takie jak w karcie „Kto ma więcej”, tylko większe; dolar nie ma nominału 2 ani monet.

| Poziom | Dziecko               | Par | Ceny  | Kupka                                        | Pieniądze większe |
| ------ | --------------------- | --- | ----- | -------------------------------------------- | ----------------- |
| 1      | zna cyfry, nie dodaje | 4   | 1–5   | same jedynki albo jedna sztuka warta 2 lub 5 | 1,5 raza          |
| 2      | dodaje do 10          | 4   | 2–10  | 2–5 sztuk z nominałów 1, 2, 5                | 1,5 raza          |
| 3      | dodaje do 20          | 5   | 8–20  | 2–6 sztuk z nominałów 1, 2, 5, 10            | 1,2 raza          |
| 4      | dodaje do 50          | 5   | 15–50 | 2–6 sztuk z nominałów 1, 2, 5, 10, 20        | 1,2 raza          |

Wartości są startowe. Na Poziomie 1 co najmniej jedna kupka to jedna sztuka warta więcej niż 1, żeby dziecko zobaczyło, że jedna moneta może być warta 5, a co najmniej dwie to kilka jedynek. Towary Poziomu 1 to drobiazgi: owoce, warzywa, pieczywo, słodycze, lody, drobne przybory szkolne i drobne zabawki.

Towary na karcie są wymieszane: najwyżej jeden z rodziny rysunków i najwyżej jeden tego samego rodzaju (czapka jest w dwóch rodzinach). Cienie każdych dwóch towarów na karcie różnią się co najmniej o ten sam próg co w karcie „Który nie pasuje”.

Kolory (US-58): osobne ustawienie rodzica, niezależne od poziomu, domyślnie wyłączone (towary w odcieniach szarości, pieniądze czarnym konturem). Włączone: kolorowe rysunki towarów i kolorowe pieniądze; metki, ramki i ceny zostają czarne. Przełącznik nie układa nowej karty.

Reguły, które generator sprawdza: liczba par, ceny, nominały i liczba sztuk są zgodne z poziomem i walutą; kupka jest warta tyle, ile jej cena, a ceny się nie powtarzają; cena mieści się w przedziale towaru, a na Poziomie 1 towar jest drobiazgiem; towary są z różnych rodzin i różnych rodzajów, a ich cienie się różnią; Poziom 1 ma pojedynczą sztukę i kupki jedynek, bez dodawania; żadna kupka nie stoi w rzędzie swojego towaru; kupka mieści się w ramce, a wszystko na A4 z marginesem 10 mm. Karta, która łamie którąś z tych reguł, nie jest pokazana. W dolarach nie ma cen 39 i 49, bo wymagałyby więcej niż sześciu banknotów. Każde Generuj daje inną kartę niż poprzednia.

### Karta „Brakujący element”

Aplikacja zawsze tworzy kartę, w której do każdej dziury pasuje dokładnie jeden kawałek. Kartka to pionowy prostokąt A4 z poleceniem „Którego kawałka brakuje? Zakreśl go.” i trzema zagadkami pod nim. Zagadka to obrazek o boku 7 cm, w którym jedno pole siatki jest puste (dziura), i cztery kawałki wielkości dziury: dobry i trzy błędne. Wszystkie są polami tego samego obrazka, bez obracania i odbijania.

| Poziom | Dziecko                                 | Siatka | Dziura                             | Kawałek |
| ------ | --------------------------------------- | ------ | ---------------------------------- | ------- |
| łatwy  | rozpoznaje rzecz, nie porównuje brzegów | 3×3    | część z listy, którą umie nazwać   | 2,3 cm  |
| średni | porównuje kawałek z obrazkiem           | 3×3    | dowolne pole, które spełnia reguły | 2,3 cm  |
| trudny | porównuje drobniejsze kawałki           | 4×4    | dowolne pole, które spełnia reguły | 1,75 cm |

Na średnim i trudnym może też zniknąć część z listy łatwego.

Obrazki to kolorowe rysunki rastrowe z katalogu rysunków (`src/lib/drawings/`), bez rodzin z kreskówkowymi buzkami i pozami, bez rodzin, które stylem odstają od reszty (decyzja 2027-01-02, GitHub 818), i bez rysunków z widoczną wadą wycięcia. Rysunek pominięty na tej karcie zostaje na innych. Karta drukuje się zawsze w kolorze, jak „Cienie”.

Reguły, które generator sprawdza:

- liczba zagadek, siatka i rodzaj dziury są zgodne z poziomem, a na łatwym dziura jest na zatwierdzonej liście części;
- każda zagadka jest z innej rodziny rysunków;
- rysunek zajmuje co najmniej jedną czwartą dziury i każdego kawałka, więc żaden nie jest prawie pusty;
- zagadka ma cztery kawałki, a dokładnie jeden z nich jest z dziury;
- każde dwa kawałki zagadki wyraźnie się różnią;
- brzeg błędnego kawałka nie zgadza się z obrazkiem wokół dziury, także po lekkim przesunięciu, i zgadza się wyraźnie gorzej niż brzeg dobrego;
- błędny kawałek nie jest prawie lustrzanym odbiciem dobrego;
- dobre kawałki nie stoją we wszystkich zagadkach na tym samym miejscu.

Różnicę, brzeg i odbicie aplikacja sprawdza w kolorze i w odcieniach szarości.

### Umiejętności kart

Dodane 2026-11-22 (S-43, GitHub 374). Każdy rodzaj karty ma jedną albo dwie umiejętności („Co dziś ćwiczymy?”); pokazują je miniatury katalogu i chipy nad nim. Zasada: umiejętność pasuje, gdy rodzic się nie zdziwi (stąd Zegar i „Od najmniejszego” poza „Liczbami”). Nazwa pojęcia to „umiejętność”, nie „kategoria” (to kategoria obiektów), „tag” ani „filtr”. W kodzie: `CARD_SKILLS`, `CardKind.skills`. Chipy są w kolejności alfabetycznej po „Wszystkie”; nowa umiejętność wpada w swoje miejsce alfabetu.

| Umiejętność      | Karty                                                                                    |
| ---------------- | ---------------------------------------------------------------------------------------- |
| Czas i pieniądze | Kto ma więcej, Sklepik, Zegar                                                            |
| Liczby           | Krzyżówka matematyczna, Kto ma więcej, Labirynt liczbowy, Policz, Sklepik                |
| Logika           | Kodowanie, Który nie pasuje, Labirynt, Nonogram, Sekwencje, Sudoku                       |
| Rysowanie        | Dyktando graficzne, Labirynt, Skopiuj obrazek, Symetria, Szlaczki                        |
| Spostrzegawczość | Brakujący element, Cienie, Który nie pasuje, Od najmniejszego, Skopiuj obrazek, Symetria |

Filtr: jeden wybór, „Wszystkie” domyślne, bez zapamiętywania w profilu, w ostatnich parametrach i w adresie.

Tag „Interaktywna” (2026-12-02, M-8): to znacznik wersji na ekranie, nie umiejętność. Nazwa pojęcia: „tag interaktywna” na miniaturze, „Interaktywne karty” na przełączniku nad katalogiem; w kodzie osobna cecha karty (np. `CardKind.onScreen`), a nie wpis w `CARD_SKILLS`. Ma ją karta, której widok gry jest wdrożony (sudoku, potem „Kto ma więcej”, „Który nie pasuje”, „Od najmniejszego”, Sekwencje, „Cienie”, Zegar w trybach Odczytaj i Połącz, krzyżówka matematyczna, Kodowanie, „Labirynt liczbowy”, „Policz” i „Sklepik”). Przełącznik „Interaktywne karty” stoi pod chipami umiejętności i nie jest chipem (decyzja 2026-12-05: chip jako jeden wybór wykluczał umiejętność, a „interaktywne” nie odpowiada na „Co dziś ćwiczymy?”). Domyślnie wyłączony, niezapamiętywany; włączony zostawia tylko karty z tagiem i łączy się z wybranym chipem umiejętności (filtr „oraz”).

### Poziomy

Ustalone 2026-10-26: żadna karta nie nazywa poziomów wiekiem. Karty z trzema poziomami mają łatwy / średni / trudny (nonogram, dyktando graficzne; sudoku ma dodatkowo osobny wybór rozmiaru). Karty z większą liczbą poziomów mają własną skalę „Poziom 1…N”, od najłatwiejszego: labirynt 1–6, symetria 1–4, sekwencje 1–4, szlaczki 1–4, krzyżówka matematyczna 1–7 (od M-6, 2026-11-13, S-40; bez wieku pod opisem), zegar 1–5 (od 2026-11-15; bez wieku pod opisem), kodowanie 1–4 (od M-7, 2026-11-17, S-42; bez wieku pod opisem). Od M-5 łatwy / średni / trudny mają też „Kto ma więcej”, „Który nie pasuje” i „Skopiuj obrazek”; żadna z czterech nowych kart nie ma wieku pod opisem. Od M-7 łatwy / średni / trudny ma też „Od najmniejszego” (2026-11-18, S-48), bez wieku pod opisem. Tak samo „Cienie” (2026-11-20, S-47), bez wieku pod opisem; od 2026-11-22 (GitHub 452) „Cienie” mają Poziom 1–4, bo doszedł czwarty poziom z pozami. „Labirynt liczbowy” ma Poziom 1–6 (od M-7, 2026-11-20, S-49), bez wieku pod opisem; jego numery nie są porównywalne z poziomami labiryntu. „Policz” i „Sklepik” mają Poziom 1–4, bez wieku pod opisem. „Brakujący element” ma łatwy / średni / trudny, bez wieku pod opisem. Numery i nazwy nie są porównywalne między kartami.

Każdy wiersz listy poziomów ma nazwę, pół zdania o tym, co zmienia poziom, i, przy labiryncie, symetrii, sekwencjach i dyktandzie, typowy wiek pod opisem; wiersz ma trzy linie, np. „Poziom 1” / „duża kratka, podpowiedź przy osi” / „zwykle ok. 4 lata”. Sudoku i nonogram nie mają wieku. Zapisane identyfikatory poziomów mogą zostać w danych; zmienia się etykieta, więc zapisane profile i ostatnie parametry wczytują się bez migracji.

### Profil i zapamiętane ustawienia

Profil dziecka zawiera imię, ulubioną postać i ustawienia każdego rodzaju karty. Ustawienia karty to wszystko, co jest na pasku tej karty poza postacią i poza „Pokaż rozwiązanie”:

| Karta                  | Zapamiętane ustawienia                      |
| ---------------------- | ------------------------------------------- |
| Labirynt               | poziom, kształt                             |
| Symetria               | poziom, kolory, kategoria                   |
| Sekwencje              | poziom, kolory                              |
| Sudoku                 | rozmiar, poziom, „Kształty / Cyfry”, kolory |
| Nonogram               | poziom, kategoria                           |
| Dyktando graficzne     | poziom, kategoria                           |
| Kto ma więcej          | poziom, waluta, kolory                      |
| Który nie pasuje       | poziom, kolory                              |
| Skopiuj obrazek        | poziom, kolory, kategoria                   |
| Szlaczki               | poziom, linie                               |
| Krzyżówka matematyczna | poziom                                      |
| Zegar                  | poziom, tryb, 24 h                          |
| Kodowanie              | poziom, tryb                                |
| Od najmniejszego       | poziom, kolory                              |
| Labirynt liczbowy      | poziom                                      |
| Cienie                 | poziom                                      |
| Policz                 | poziom, „Odpowiedź”, kolory                 |
| Sklepik                | poziom, waluta, kolory                      |
| Brakujący element      | poziom                                      |

Zasady:

- Ustawienia karty zmienia się tylko na pasku tej karty. Przy aktywnym profilu każda zmiana zapisuje się w profilu od razu, a komunikat „Zapamiętane dla {imię}” to potwierdza. Okno profilu pokazuje je tylko do odczytu.
- Karta, której profil jeszcze nie używał, startuje z ustawieniami domyślnymi tej karty (tymi samymi co przy pierwszej wizycie bez profilu).
- Ulubiona postać zmienia się tylko jawnie: w oknie profilu albo wyborem „Ustaw jako ulubioną” pod listą postaci. Inna postać wybrana na pasku przy aktywnym profilu obowiązuje do końca wizyty na tej stronie; przy następnym wejściu wraca ulubiona.
- Bez profilu urządzenie pamięta ostatnie ustawienia osobno dla każdej karty i jedną ostatnio użytą postać dla wszystkich kart.
- Profil nie przechowuje wieku. Wiek nie ustawia żadnego poziomu.
- Przy wybranym profilu miniatury katalogu pokazują zapamiętany poziom (sudoku: rozmiar i poziom, np. „6×6 · średni”).
- Podsumowanie labiryntu w oknie profilu to poziom, a przy innym kształcie niż Kwadraty także kształt, którego karta używa, np. „Labirynt: Poziom 3 · Serce”; plakietka w katalogu to sam poziom („poz. 3”).
- Podsumowanie zegara w oknie profilu to poziom i tryb, a przy włączonym 24 h także „24 h”, np. „Zegar: Poziom 2 · Odczytaj” albo „Zegar: Poziom 4 · Połącz · 24 h”. Tryb stoi zawsze, także domyślny, bo zmienia całe zadanie; plakietka w katalogu to sam poziom („poz. 4”) (decyzja 2026-11-16, S-41).
- Podsumowanie kodowania w oknie profilu to poziom i tryb, np. „Kodowanie: Poziom 2 · Zapisz”, jak w zegarze; plakietka w katalogu to sam poziom („poz. 2”) (decyzja 2026-11-17, S-42; kształt okna profilu przy 16 kartach przebudowuje S-52).
- Podsumowanie karty „Policz” w oknie profilu to poziom i „Odpowiedź”, np. „Policz: Poziom 1 · Narysuj kropki”, a na Poziomach 3–4, gdzie wyboru nie ma, sam poziom; plakietka w katalogu to sam poziom („poz. 1”).
- Podsumowanie karty „Sklepik” w oknie profilu to poziom, waluta i „kolory”, gdy są włączone, jak w „Kto ma więcej”; plakietka w katalogu to sam poziom („poz. 1”).
- Podsumowanie karty „Brakujący element” w oknie profilu i plakietka w katalogu to sam poziom.
- „Pokaż rozwiązanie” w nonogramie, dyktandzie i krzyżówce matematycznej nie jest zapamiętywane i zawsze startuje wyłączone.
- Zgodność wstecz: dawne pole poziomu w profilu i w ostatnich parametrach zostaje poziomem labiryntu; dawna postać profilu zostaje ulubioną, a dawna postać ostatnich parametrów ostatnio użytą postacią.

### Postać na kartach

Na labiryncie postać stoi przy starcie. Na pozostałych kartach stoi przy zdaniu polecenia nad zadaniem, a polecenie jest w jej dymku. Postać to ten sam kolorowy obrazek z katalogu albo własny obrazek rodzica i drukuje się zawsze w kolorze. Przy wyborze „Brak” zostaje samo polecenie: jedna linia, a gdy się nie mieści między marginesami, każde zdanie w osobnej; linia dalej za szeroka dostaje mniejszą czcionkę, nie mniejszą niż 5,5 mm. Szerokość liczy się dla najszerszej czcionki systemowej, czyli Linuksa (decyzja 2026-12-27, GitHub 701). Tekst w dymku ma 6,2 mm, po jednym zdaniu w linii. Jedno zdanie szersze niż dymek łamie się na dwie linie; przy dwóch zdaniach za szeroka linia dostaje mniejszą czcionkę, z zapasem co najmniej 3 mm (decyzja 2026-12-24, GitHub 700). Postać nie wpływa na zadanie, odpowiedź ani poziom; obiekty w symetrii, nonogramie i dyktandzie dalej pochodzą z katalogu szablonów.

Postać jako treść zadania (np. połowa sylwetki w symetrii, obrazek odkrywany w nonogramie albo dyktandzie) wymaga obrysów postaci na kratce i zostaje poza zakresem (Po MVP).

### Karty na ekranie

Dodane 2026-11-29 (M-8, framing `context/changes/interactive-cards-sudoku/frame.md`). Kartę na ekranie rozwiązuje dziecko, które zwykle nie czyta, samo, na urządzeniu rodzica. Ekran nie zastępuje druku: to drugi sposób rozwiązania tej samej karty z tego samego generatora.

Kryterium wyboru karty na ekran: wstawienie odpowiedzi na papierze jest kosztem, a nie ćwiczoną umiejętnością. Sudoku spełnia je najlepiej (umiejętność „Logika”, dziecko rysuje albo wycina kształty). Karty z umiejętnością „Rysowanie” (Dyktando graficzne, Labirynt, Skopiuj obrazek, Symetria, Szlaczki) ćwiczą rękę, więc ekran zabrałby im sedno.

Kierunek (decyzja użytkowniczki 2026-11-29): docelowo wersję na ekranie dostaje więcej kart, ale nie wszystkie; karty, które jej nie dostają, zostają tylko do druku. Sudoku jest pierwsze, a zasady wspólne niżej obowiązują każdą kolejną kartę. Decyzja użytkowniczki 2026-12-02: do M-8 wchodzi pięć kolejnych kart, w kolejności od najprostszej odpowiedzi do nowej mechaniki: „Kto ma więcej”, „Który nie pasuje”, „Od najmniejszego”, Sekwencje i „Cienie” (US-44–US-48). Decyzja użytkowniczki 2026-12-14 (GitHub 620–623): do M-8 wchodzą też Zegar w trybie Połącz, Kodowanie, „Labirynt liczbowy” i Krzyżówka matematyczna (US-49–US-52). W M-9 dochodzą Zegar w trybie Odczytaj (US-53), „Policz” (US-56) i „Sklepik” (US-62). Pozostali kandydaci są w „Po MVP” („Kolejne karty na ekranie”).

Zasady wspólne dla kart na ekranie:

- Widok gry otwiera rodzic ze strony karty; dziecko nie wybiera karty, poziomu ani profilu. Strona główna nie ma trybu gry.
- Widok gry nie ma tekstu do czytania. Polecenie karty dziecko może usłyszeć z głośnika: przycisk 44 px z ikoną głośnika, bez tekstu, stoi obok strzałki wyjścia (w pionie po jej prawej w górnym rzędzie, w poziomie pod nią). Stuknięcie czyta zdanie polecenia bieżącej karty (tabela niżej), drugie stuknięcie przerywa. Gra nie czyta niczego sama; czytanie przerywa się przy okienku „Gra trwa. Wyjść?”, przy wyjściu z widoku i przy nowej karcie, a granie po planszy go nie przerywa. Głos to głos przeglądarki w języku zdania polecenia; zdanie jest w języku strony, więc na `/en/…` czyta je angielski głos. Najpierw głos, który przeglądarka podaje jako lokalny, a gdy go nie ma, sieciowy (wyjątek w Non-Functional Requirements); w tej grupie najpierw głos z regionu tagu języka (dla angielskiego brytyjski przed innymi), potem głos kobiecy, rozpoznany po nazwie (np. Paulina przed Adamem w Windows), potem głos nieznany, potem męski, a przy remisie pierwszy z listy przeglądarki; tempo jest domyślne. Bez głosu języka polecenia przycisku nie ma. Nazwa dostępna przycisku jest w języku strony. Głośnik niczego nie zapisuje i nie ma ustawień (decyzja 2026-12-20, GitHub 683; decyzja 2026-12-21, GitHub 699). „Zegar” (Odczytaj) przy „24 h” ma drugi, mały głośnik przy porze dnia, z tymi samymi zasadami (US-53). Widok czyta jedną rzecz naraz: stuknięcie drugiego głośnika przerywa pierwszy.
- W trakcie gry karta nie ocenia pól; błąd pokazuje się dopiero po sprawdzeniu przyciskiem, bez zdradzania dobrej odpowiedzi.
- Postać pojawia się przy pochwale, nie przez całą grę.
- Gra nie zapisuje niczego w profilu ani na urządzeniu (Open Questions 25).

Sudoku na ekranie (US-43): plansza to karta z paska strony sudoku, `givens` i `solution` z `generateSudokuCard`; sprawdzenie porównuje pola dziecka z jedynym rozwiązaniem. Paleta ma symbole karty w kolejności ramki „Użyj:” (kształty w kolejności katalogu, cyfry rosnąco) i gumkę. Symbol zamienia się w puste, kreskowane pole z blado widocznym symbolem i jest nieaktywny, gdy na planszy (podane pola razem z polami dziecka) jest go tyle, ile pól ma rząd. Pole na telefonie ma bok co najmniej ok. 38 px na 9×9 i ok. 85 px na 4×4, a przycisk palety co najmniej 56 px (wartości z makiety, startowe).

Pozostałe karty na ekranie (US-44–US-53, US-56, US-62) dziedziczą zasady wspólne i sposób sprawdzenia z sudoku: karta z paska, jej odpowiedź z generatora, ✓ aktywny, gdy karta jest w pełni wypełniona, porównanie z jedyną odpowiedzią, pochwała postaci, brak zapisu. Wartości (pole stuknięcia co najmniej 56 px, a klawisz klawiatury cyfr i mała tarcza „Zegara” co najmniej 52 px, układ bez przewijania) są startowe, z makiety; mniejszą kratkę „Labiryntu liczbowego” wyrównuje stuknięcie z zapasem przy końcu drogi (US-51), a w „Policz” mniejszy obrazek służy tylko do odhaczania, a strzałki między rzędami mają na telefonie 44 px (US-56). Różnią się tylko sposobem odpowiedzi:

| Karta                  | Odpowiedź dziecka                                                                                                    | ✓ aktywny, gdy                                                                  | Wykorzystany symbol w palecie          |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | -------------------------------------- |
| Kto ma więcej          | znak `<`, `>` albo `=` w polu między kupkami                                                                         | każdy rząd ma znak                                                              | nie (znak powtarza się)                |
| Który nie pasuje       | jeden obrazek w rzędzie z obwódką                                                                                    | każdy rząd ma wybrany obrazek                                                   | nie dotyczy (bez palety)               |
| Od najmniejszego       | obrazki przeciągane w rzędzie, kolejność od lewej do prawej                                                          | w którymkolwiek rzędzie coś przesunięto                                         | nie dotyczy (bez palety)               |
| Sekwencje              | kształt albo liczba z palety w pustym polu ciągu                                                                     | każde puste pole ma element                                                     | nie (element powtarza się)             |
| Cienie                 | kreska z kropki obrazka do kropki cienia (dwa stuknięcia)                                                            | każdy obrazek ma kreskę                                                         | nie dotyczy (bez palety)               |
| Zegar (Połącz)         | kreska z kropki tarczy do kropki zegara cyfrowego, jak w „Cieniach”                                                  | każda tarcza ma kreskę                                                          | nie dotyczy (bez palety)               |
| Zegar (Odczytaj)       | godzina i minuty z klawiatury cyfr w dwóch polach pod tarczą                                                         | każde pole ma cyfrę                                                             | nie (cyfry powtarzają się)             |
| Kodowanie              | Zapisz: strzałka z palety w polu (Poziom 4: liczba i strzałka „n →” z dwóch palet); Wykonaj: droga postaci po kratce | każde pole ma strzałkę (Poziom 4: liczbę i strzałkę) / droga ma wszystkie kroki | nie (strzałka i liczba powtarzają się) |
| Labirynt liczbowy      | droga z kolejnych sąsiednich kratek od startu (stuknięcia albo palec)                                                | droga doszła do mety                                                            | nie dotyczy (bez palety)               |
| Krzyżówka matematyczna | liczba z klawiatury cyfr w pustym polu                                                                               | każde puste pole ma liczbę                                                      | nie (cyfry powtarzają się)             |
| Policz                 | kropki stawiane stuknięciem, jedna z trzech liczb albo liczba z klawiatury cyfr, zgodnie z „Odpowiedzią”             | każdy rząd albo rodzaj ma odpowiedź                                             | nie (cyfry powtarzają się)             |
| Sklepik                | kreska z kropki towaru do kropki kupki, jak w „Cieniach”                                                             | każdy towar ma kreskę                                                           | nie dotyczy (bez palety)               |

Po złym sprawdzeniu każda z tych kart pokazuje bez słów, że coś nie gra, ciągłą bordową ramką z sudoku na złych polach albo rzędach, a w „Cieniach”, „Zegarze” (Połącz) i „Sklepiku” bordową złą kreską, a w „Labiryncie liczbowym” ramką na pierwszej złej kratce drogi i bordową drogą od niej do mety, a w kodowaniu (Zapisz) ramką na każdym polu różnym od polecenia karty (US-50), a w „Zegarze” (Odczytaj) ramką wokół obu pól złej tarczy (US-53), a w „Policz” ramką wokół złej odpowiedzi i w pasku rzędów (US-56), zawsze bez dobrej odpowiedzi. Wskazywanie złych pól potwierdził test sudoku z dzieckiem (decyzja 2026-12-06, Open Questions 23); pozostałe karty sprawdzi własny test. Na karcie, która ma jedną odpowiedź z dwóch możliwości (np. „Który nie pasuje” z czterema obrazkami), oznaczenie złego rzędu zdradza zawężenie; to ryzyko sprawdza test. Poziom, ustawienia z paska i karta są tymi, które widać na stronie, a widok gry niczego nie zmienia w profilu.

Zdanie, które czyta głośnik (decyzja 2026-12-20, GitHub 683). Karta, na której dziecko robi na ekranie to samo co na papierze, czyta zdanie polecenia z kartki; karta, na której robi co innego (stuka znak zamiast go pisać, stuka obrazek zamiast go zakreślić, przeciąga obrazki, prowadzi drogę palcem), ma własne zdanie ekranowe. Zdanie nie ma znaków, cyfr ani wielokropka, bo głos czyta je źle. Tabela podaje zdania polskie; w innej wersji językowej głośnik czyta te same zdania z jej słownika.

| Karta                          | Głośnik czyta                                                                       |
| ------------------------------ | ----------------------------------------------------------------------------------- |
| Sudoku                         | z kartki: „Uzupełnij puste pola. Nic się nie powtarza w rzędzie, kolumnie i bloku.” |
| Kto ma więcej                  | „Gdzie jest więcej pieniędzy? Wstaw znak: większe, mniejsze albo równe.”            |
| Który nie pasuje               | „Wybierz element, który nie pasuje do innych w rzędzie.”                            |
| Od najmniejszego               | „Ułóż obrazki od najmniejszego. Przeciągnij je palcem.”                             |
| Sekwencje                      | z kartki: „Co pasuje w puste pole? Uzupełnij.”                                      |
| Cienie                         | z kartki: „Połącz każdy obrazek z jego cieniem.”                                    |
| Zegar (Połącz)                 | z kartki: „Połącz zegar z tą samą godziną.”                                         |
| Zegar (Odczytaj)               | z kartki: „Która godzina? Wpisz pod zegarem.”                                       |
| Krzyżówka matematyczna         | z kartki: „Uzupełnij krzyżówkę. Działania czytaj w prawo i w dół.”                  |
| Kodowanie, Zapisz              | to samo zdanie co polecenie na kartce (Business Logic „Karta kodowania”)            |
| Kodowanie, Wykonaj             | „Poprowadź drogę zgodnie ze strzałkami.”                                            |
| Labirynt liczbowy, Poziomy 1–4 | „Prowadź palcem po liczbach: jeden, dwa, trzy i dalej, od startu do mety.”          |
| Labirynt liczbowy, Poziom 5    | „Licz co dwa: dwa, cztery, sześć i dalej, od startu do mety.”                       |
| Labirynt liczbowy, Poziom 6    | „Licz co pięć: pięć, dziesięć, piętnaście i dalej, od startu do mety.”              |
| Policz, Narysuj kropki         | „Postaw tyle kropek, ile jest obrazków.”                                            |
| Policz, Zakreśl liczbę         | „Wybierz, ile jest obrazków.”                                                       |
| Policz, Wpisz liczbę           | z kartki: „Wpisz, ile jest obrazków.”                                               |
| Policz, Poziomy 3–4            | z kartki: „Wpisz, ile jest obrazków każdego rodzaju.”                               |
| Sklepik                        | z kartki: „Ile zapłacisz? Połącz cenę z potrzebnymi pieniędzmi.”                    |

### Wersje językowe

Aplikacja ma wersję polską i angielską (brytyjską, `en-GB`). Polski jest językiem domyślnym.

- Adresy: każda strona ma adres z prefiksem języka, `/pl/…` i `/en/…`. Część karty w adresie jest wspólna dla języków (`/pl/maze`, `/en/maze`); przetłumaczonych ścieżek nie ma. Strona ma `lang` swojego języka (`pl`, `en-GB`), `hreflang` każdego dostępnego języka (`pl`, `en`) i `x-default` oraz canonical na adres z prefiksem.
- Polski alias: adres bez prefiksu (`/`, `/maze`, stare linki, także `/labirynt`, który przenosi na `/maze`) pokazuje polską stronę z canonical na `/pl/…`, bez przekierowania. Stare polskie ścieżki z prefiksem (`/pl/labirynt`, `/en/labirynt`) dają 404.
- Wybór języka: język wynika z adresu. Rodzic zmienia go przełącznikiem obok rogu profilu (na stronie „Jak to działa” w tym samym miejscu): jeden przycisk 44 px z kodem języka strony („PL” na polskiej stronie, „EN” na angielskiej), ukryty w druku, otwiera listę dostępnych języków. Lista języków w przełączniku jest ułożona alfabetycznie według nazw własnych, a przy każdej nazwie stoi w nawiasie skrót kraju przyjętego wariantu: „Deutsch (DE)”, „English (UK)”, „Español (ES)”, „Polski (PL)” (decyzja 2026-12-27). Przełącznik przenosi na tę samą stronę w wybranym języku i zapamiętuje wybór na urządzeniu. Wybór nie idzie na serwer i nie ma ciasteczka. Zapisuje go tylko przełącznik; sama wizyta pod `/en/…` go nie zmienia, a języka przeglądarki aplikacja nie sprawdza. Gdy urządzenie pamięta inny język niż polski, polski alias od razu przenosi na `/<język>/…` z tą samą ścieżką. Linki w aplikacji prowadzą do adresów w języku strony.
- Język w przygotowaniu działa lokalnie, w testach i na stagingu. Na produkcji jego adresy dają 404, przełącznik go nie pokazuje, a `hreflang` go nie wymienia. Polski i angielski są na produkcji; w przygotowaniu nie ma dziś żadnego języka.
- Teksty interfejsu, kartek A4, widoku gry i głośnika są w słowniku każdego języka, a miniatury katalogu są w języku strony. Brak tekstu albo formy liczby mnogiej w którymś języku zatrzymuje wdrożenie (test kompletności).
- Postacie i ich nazwy tłumaczy się jak tekst interfejsu. Id postaci się nie zmienia, więc profile i zapamiętane ustawienia działają w każdym języku. Okna dat postaci wydarzeń są polskie w każdej wersji językowej.
- Dyktando i kodowanie: treść karty (strzałki i cyfry, `3 →`) nie zależy od języka. Tłumaczy się polecenie i opisy poziomów.
- Waluta „Kto ma więcej”: domyślna waluta zależy od języka: polski złote, angielski funty; nowy język niemiecki, hiszpański, portugalski albo francuski dostaje euro. Waluta zapisana w profilu albo w ostatnich parametrach zawsze wygrywa (decyzja 2026-12-21, GitHub 700).
- Zegar: jedna reguła we wszystkich językach. Przełącznik 24 h i słowo pory dnia pod tarczą działają jak po polsku, w języku strony („in the morning”, „in the afternoon”, „in the evening”, „at night”). Zegar cyfrowy pokazuje `7:30` i `19:05`, bez am/pm.
- Odmiana: formę liczby mnogiej wybiera reguła języka (`Intl.PluralRules`), a tłumaczenie ma formę dla każdej kategorii tego języka (`one`, `few`, `many`, `other`).
- Kolejność: katalog, kategorie, listy postaci, podsumowanie profilu i wiersze „Jak to działa” idą alfabetycznie w języku strony.
- Głośnik: głos wybiera się dla języka zdania polecenia, czyli języka strony (zasady wyżej, „Karty na ekranie”), a nazwa dostępna przycisku jest w języku strony.

(decyzja 2026-12-21, GitHub 699)

## Access Control

Jeden lokalny użytkownik-rodzic; bez logowania i bez podziału na role. Ustawienia pozostają na urządzeniu.

Rodzic może korzystać z generatora bez tworzenia profilu dziecka. Opcjonalne nazwane profile dzieci przechowują ulubioną postać i ustawienia każdego rodzaju karty osobno, aby skrócić kolejne generowanie. Dzieci nie mają kont. Od M-8 dziecko może rozwiązywać kartę na ekranie urządzenia rodzica, w widoku gry, który otwiera rodzic (US-43); poza tym widokiem z aplikacji korzysta rodzic.

Wygenerowane karty nie są zapisywane; ich cykl życia kończy się po wydruku albo po zamknięciu widoku gry.

## Non-Goals

- Kolejne rodzaje kart wchodzą jako osobne kamienie, po jednym naraz, a nie razem z labiryntem. Pierwszym po labiryncie jest symetria (US-05–US-09, FR-014–FR-018). Drugi kamień kart (2026-10-23) bierze dwa rodzaje naraz, wyjątkowo, na prośbę użytkownika: sekwencje i sudoku (US-10–US-14, FR-019–FR-023). Do tego samego kamienia dochodzą 2026-10-25, także na prośbę użytkownika, nonogram i dyktando graficzne (US-15–US-18, FR-024–FR-027) oraz nowe obiekty w katalogu szablonów z wyborem kategorii (US-19–US-20, FR-028–FR-029). Czwarty kamień kart (M-5, 2026-11-01) bierze cztery rodzaje naraz, wyjątkowo, na prośbę użytkowniczki: „Kto ma więcej”, „Który nie pasuje”, „Skopiuj obrazek” i szlaczki (US-23–US-30, FR-033–FR-040). Rodzaje z listy „Po MVP” zostają poza zakresem, dopóki ich kamień nie jest otwarty.
- Kamień M-6 (2026-11-13) zaczyna się od jednej karty: krzyżówki matematycznej (US-31–US-32, FR-041–FR-042; S-40). Nie obejmuje osobnej kontrolki liczby pustych pól, wieku pod opisem poziomu, działań z więcej niż jednym znakiem (np. „a + b − c = d”) ani kolejności wykonywania działań, ramki „Użyj:” z brakującymi liczbami, kolorów, kategorii i obrazków na karcie.
- Druga karta M-6 (2026-11-15) to „Zegar” (US-33–US-34, FR-043–FR-044; slot S-41). Nie obejmuje tarczy bez liczb ani z samymi 12, 3, 6, 9, zapisu słownego godziny („wpół do ósmej”), wskazówki sekundowej, obliczeń zegarowych („która będzie za 20 minut?”), „Pokaż rozwiązanie”, kolorów ani kategorii. Karty kodowania (slot S-42) przeszły do M-7 (zawężenie M-6 2026-11-16).
- Pierwsza karta M-7 (2026-11-17) to karta kodowania (US-35–US-36, FR-045–FR-046; S-42). Nie obejmuje strzałek względnych („obróć się w lewo”), pętli i powtórzeń („3 × →” jako osobnej instrukcji), kroków po skosie, wielu postaci ani zbierania przedmiotów po drodze, kolorów, kategorii ani „Pokaż rozwiązanie”.
- Druga karta M-7 (2026-11-18) to „Od najmniejszego” (US-37–US-38, FR-047–FR-048; S-48). Nie obejmuje kierunku „od największego”, klucza ani przełącznika „cyfry / kropki”, kategorii obrazków, porównania szerokości, długości albo ciężaru (wielkość to tylko wysokość), sylwetek z katalogu szablonów ani „Pokaż rozwiązanie”.
- Trzecia karta M-7 (2026-11-20) to „Labirynt liczbowy” (US-39–US-40, FR-049–FR-050; S-49). Nie obejmuje skosów, startu i mety w innych miejscach niż rogi, liczenia wstecz, liczb ujemnych, działań w kratkach (np. „3 + 4”), kolorów, kategorii, obrazków w kratkach ani „Pokaż rozwiązanie”.
- Czwarta karta M-7 (2026-11-20) to „Cienie” (US-41–US-42, FR-051–FR-052; S-47). Nie obejmuje kategorii obrazków, przełącznika „Kolory” (obrazki są zawsze w kolorze), cieni obróconych, odbitych albo w innej wielkości niż obrazek, sylwetek z katalogu szablonów, ikon z „Który nie pasuje”, cieni postaci z katalogu ani „Pokaż rozwiązanie”.
- Nowa karta M-9 to „Policz”: do druku (US-54–US-55, FR-067–FR-068; S-79) i na ekranie (US-56, FR-069; S-80). Nie obejmuje porównywania liczebności („więcej / mniej”), działań, liczenia powyżej 20, liczenia różnych rysunków jednej rzeczy, nazw rzeczy w poleceniu, układu kropek jak na kostce, wyboru „Odpowiedzi” na Poziomach 3–4, kategorii obrazków ani „Pokaż rozwiązanie”.
- „Sklepik” należy do M-9: do druku (US-57–US-58, FR-070–FR-071; S-82) i na ekranie (US-62, FR-075; S-84). Nie obejmuje groszy, centów i pensów, reszty, kwoty „ułóż dokładnie tę kwotę”, kupki bez pary, nazw towarów na kartce, wyboru działu sklepu ani „Pokaż rozwiązanie”.
- „Brakujący element” (US-60–US-61, FR-073–FR-074; S-81) należy do M-9 i jest tylko do druku. Nie obejmuje przełącznika kolorów, wyboru kategorii, kawałków z innych obrazków, kawałków obróconych, odbitych i niekwadratowych, nazw rzeczy na kartce, wersji na ekranie ani „Pokaż rozwiązanie”.
- Kamień M-8 (2026-11-29) zaczyna od sudoku na ekranie (US-43, FR-053), a od 2026-12-02 obejmuje też „Kto ma więcej”, „Który nie pasuje”, „Od najmniejszego”, Sekwencje i „Cienie” (US-44–US-48, FR-054–FR-058), a od 2026-12-14 Zegar w trybie Połącz, Kodowanie, „Labirynt liczbowy” i Krzyżówkę matematyczną (US-49–US-52, FR-060–FR-063). Zegar w trybie Odczytaj (US-53, FR-066), „Policz” na ekranie (US-56, FR-069) i „Sklepik” na ekranie (US-62, FR-075) należą do M-9. Kamień M-8 nie obejmuje innych kart na ekranie (Zegara w trybie Dorysuj, Nonogramu), trybu na stronie głównej, w którym dziecko samo wybiera kartę, nagranych głosów, wyboru głosu, tempa i głośności przez rodzica ani czytania polecenia bez stuknięcia w głośnik (głośnik czyta je syntezą mowy przeglądarki, Business Logic „Karty na ekranie”), podpowiedzi w trakcie gry poza szarzeniem wykorzystanego symbolu (np. pokazywania powtórek w rzędzie), przeciągania symboli (wyjątki: obrazki rzędu w „Od najmniejszego”, US-46, od 2026-12-05, i prowadzenie drogi palcem w „Labiryncie liczbowym”, US-51, od 2026-12-14), zapisu trwającej gry i wyników, licznika rozwiązanych kart, czasu, punktów ani rankingów.
- Kamień M-5 nie obejmuje groszy i centów, banknotu 200 €, monet dolarowych, cen i reszty w „Kto ma więcej”, kwoty „ułóż dokładnie tę kwotę” ani oceny rysunku dziecka na kartach „Skopiuj obrazek” i szlaczki (decyzja 2026-11-01).
- MVP nie używa LLM do generowania ani oceniania kart — rezultat podlega jawnym regułom algorytmicznym.
- MVP nie ma kont rodziców ani synchronizacji między urządzeniami — ustawienia i profile pozostają lokalne.
- MVP nie zapisuje ani nie archiwizuje wygenerowanych kart — ich cykl życia kończy się po wydruku albo po zamknięciu widoku gry na ekranie.
- MVP nie dostarcza biblioteki gotowych kart — FR-011 pozostaje możliwym rozszerzeniem poza MVP.
- MVP nie ma poziomu dla osoby dorosłej. Najstarszy poziom labiryntu to Poziom 6 (dawny nastolatek).
- MVP nie ma samouczka przy pierwszym wejściu ani okna pomocy; wyjaśnienia to podpowiedzi w miejscu wyboru i strona „Jak to działa” (US-22).
- Profil nie przechowuje wieku dziecka i nie wyznacza poziomów z wieku.

## Po MVP

Zapisane 2026-10-10, żeby nie zginęło. Poza bieżącym kamieniem. Żaden z tych typów nie wchodzi do zakresu, dopóki jego kamień nie jest otwarty.

Wspólna umowa z labiryntem: generator algorytmiczny, jedna sprawdzalna odpowiedź, poziomy bez nazw wieku (od 2026-10-26), jedna strona A4, czarny druk z kolorową postacią przy poleceniu. Bez modelu językowego.

Symetria przeszła z tej listy do zakresu (2026-10-22): US-05–US-09, FR-014–FR-018, Business Logic „Karta symetrii”. Strona główna staje się katalogiem z miniaturami, a każdy rodzaj karty dostaje własną stronę generatora; druk, margines, ostatnie parametry i profil dziecka zostają. Ta przebudowa mieści kolejne rodzaje, ale nie dostarcza całej listy poniżej.

Sekwencje i sudoku przeszły z tej listy do zakresu (2026-10-23): US-10–US-14, FR-019–FR-023, Business Logic „Karta sekwencji” i „Karta sudoku”. Sudoku przebudowane 2026-10-24: rozmiary 4×4, 6×6 i 9×9 z kształtami albo cyframi, rozmiar i poziom zamiast wieku.

Nonogram przeszedł z tej listy do zakresu (2026-10-25) w wersji z obiektami z katalogu szablonów zamiast postaci: US-15–US-16, FR-024–FR-025, Business Logic „Karta nonogramu”. Dyktando graficzne nie było na tej liście; weszło do zakresu tego samego dnia: US-17–US-18, FR-026–FR-027, Business Logic „Karta dyktanda graficznego”.

„Kto ma więcej” (dawniej „Porównywanie kwot w złotych”), „Który nie pasuje”, „Skopiuj obrazek” i szlaczki przeszły z tej listy do zakresu (2026-11-01, M-5): US-23–US-30, FR-033–FR-040, Business Logic „Karta „Kto ma więcej””, „Karta „Który nie pasuje””, „Karta „Skopiuj obrazek”” i „Karta szlaczków”. „Skopiuj obrazek” i szlaczki nie były na tej liście.

„Zegar” nie był na tej liście; wszedł do zakresu 2026-11-15 (M-6): US-33–US-34, FR-043–FR-044, Business Logic „Karta „Zegar””. Jako następną kartę M-6 użytkowniczka wybrała 2026-11-15 karty kodowania.

Karty kodowania przeszły z tej listy do zakresu (2026-11-17, M-7, S-42): US-35–US-36, FR-045–FR-046, Business Logic „Karta kodowania”. Nie korzystają z wyszukiwania drogi labiryntu (inna kratka), tylko z własnego.

Pozostałe typy nie mają kolejności. Następny typ dostaje US i FR dopiero przy otwarciu jego kamienia.

- **Obrysy postaci na kratce.** Wspólny warunek kilku pozycji poniżej: każda postać z katalogu narysowana na kratce (bitmapa i jedna zamknięta linia obrysu), zapisana w kodzie jak szablony obiektów. Makieta z 2026-10-26: wszystkie 11 postaci da się narysować na kratce ok. 15×15 z detalami jako pustymi kratkami (oczy, okna, pas strażaka), a obrys każdej to jedna zamknięta linia. Pies i kot oraz dinozaur i smok wymagają wyraźniejszych różnic (uszy, wąsy, skrzydło). Własny obrazek rodzica nie ma obrysu.
- **Rysunki wektorowe do kart obrazkowych.** Wspólny warunek „Połącz kropki” i „Znajdź różnice” (decyzja 2026-11-15 po makietach): pikselowe sylwetki z katalogu szablonów są za kanciaste, bo obrys z kratki ma same kąty proste, a różnica w jednej kratce to plama, nie szczegół rysunku. Potrzebny jest osobny katalog prostych rysunków wektorowych, jak ikony kategorii w „Który nie pasuje” (GitHub 265), albo obrysy postaci.
- **Połącz kropki.** Ponumerowane kropki na obrysie rysunku; dziecko łączy je po kolei i odkrywa obiekt. Poziomy: liczba kropek (do 10, 20, 50), liczenie co 2 albo wstecz. Odpowiedź jest jedna, bo kolejność numerów wyznacza linię. Czeka na rysunki wektorowe albo obrysy postaci.
- **Znajdź różnice.** Dwa takie same rysunki obok siebie, różniące się w kilku szczegółach; dziecko zakreśla różnice. Poziom wyznacza liczba i wielkość różnic; różnice się nie stykają, żeby dwie nie wyglądały jak jedna. Czeka na rysunki wektorowe.
- **Nonogram i dyktando postaci.** Po rozwiązaniu widać postać zamiast obiektu z szablonów. Czeka na obrysy postaci. Nonogram i dyktando z obiektami z szablonów są już w zakresie (FR-024, FR-026). Z makiety: pełna postać w dyktandzie to 32–64 polecenia, więc pasuje do poziomu trudnego; łatwy potrzebuje prostszych obrysów.
- **Pieniądze, ciąg dalszy.** Pytanie „czy wystarczy?”, grosze, reszta. Ceny i odliczona kwota są już w karcie „Sklepik”. „Ułóż dokładnie tę kwotę” czeka na regułę, która zostawia jeden układ. Wymaga pierwszej wersji „Kto ma więcej” (M-5).
- **Kolejne karty na ekranie.** Docelowo więcej kart, ale nie wszystkie, ma wersję na ekranie (decyzja użytkowniczki 2026-11-29; Business Logic „Karty na ekranie”). Kandydaci według kryterium (wstawienie odpowiedzi na papierze jest kosztem, nie ćwiczoną umiejętnością) to karty bez umiejętności „Rysowanie”: Sekwencje i Nonogram (rysowanie kształtów, zamalowywanie wielu kratek), „Kto ma więcej” i „Od najmniejszego” (wpisanie znaku, cyfry albo kropek), „Który nie pasuje” (zakreślenie), Krzyżówka matematyczna i Kodowanie (wpisanie liczb, strzałek), Labirynt liczbowy i „Cienie” (prowadzenie linii) oraz Zegar (tryby Odczytaj i Połącz; Dorysuj ćwiczy rysowanie wskazówek). W M-8 są Sekwencje, „Kto ma więcej”, „Od najmniejszego”, „Który nie pasuje”, „Cienie” (US-44–US-48) oraz Zegar w trybie Połącz, Kodowanie, Labirynt liczbowy i Krzyżówka matematyczna (US-49–US-52), a w M-9 Zegar w trybie Odczytaj (US-53), „Policz” (US-56) i „Sklepik” (US-62). Zostaje Nonogram. Każda wchodzi osobnym kawałkiem, z makietą, gdy wstawia się w niej inaczej niż stuknięciem w pole (linia, droga, klawiatura cyfr). Karty z „Rysowaniem” (Dyktando graficzne, Labirynt, Skopiuj obrazek, Symetria, Szlaczki) zostają tylko do druku.

Poza tą listą zostają kolorowanki oraz działania na liczbach z dopiskiem waluty.

## Open Questions

1. **Insight — czemu gotowe paczki PDF nie rozwiązują tego poza skończoną biblioteką?** — TBD by user. Block: no (pain and missing capability are captured; the second vision paragraph is incomplete until this lands).
2. ~~Ile komórek głębokości odróżnia płytką ślepą uliczkę od głębokiej?~~ — Zamknięte 2026-10-16; pełna treść i uzasadnienie: `context/archive/prd-closed-open-questions.md` (pytanie 2).
3. ~~Jakie jest źródło dostarczonych postaci i jakie prawa pozwalają użyć ich w produkcie?~~ — Zamknięte 2026-11-17; pełna treść i uzasadnienie: `context/archive/prd-closed-open-questions.md` (pytanie 3).
4. ~~Czy poziom nastolatka ma pokazywać postać?~~ — Zamknięte 2026-10-25; pełna treść i uzasadnienie: `context/archive/prd-closed-open-questions.md` (pytanie 4).
5. **Czy startowe wartości poziomów symetrii (kratka, siatka, obiekty, podpowiedź) pasują dziecku?** — Owner: user. Block: no. Tabela w Business Logic jest propozycją z 2026-10-22, przebudowaną 2026-10-23 (obiekty zamiast gęstości plamy); potwierdza ją wydruk w kamieniu poziomów (S-13), nie planowanie. Połowa siatki 8×12 ma 4 kratki szerokości: rozstrzygnięte 2026-10-23 po makiecie, poziom 4 lat ma własne, prostsze warianty obiektów, a poziom 7 lat bogatsze. Oś pozioma i odsunięcie od osi wycofane z poziomów. Czeka na wydruk w S-13 (faza 4).
6. **Czy karta symetrii ma kiedyś używać postaci jako wzoru (np. połowa sylwetki)?** — Owner: user. Block: no. Częściowo rozstrzygnięte 2026-10-26: postać stoi przy poleceniu na każdej karcie (US-21). Postać jako wzór na kratce zależy od obrysów postaci (Po MVP), jak „Połącz kropki”. Szablony obiektów karty symetrii (2026-10-23) to osobny katalog i nie czekają na tę decyzję.
7. **Ile szablonów obiektów i jakich wariantów wystarczy, żeby kolejne karty się nie powtarzały?** — Owner: team. Block: no. Ustalone 2026-10-23: obiekty zamiast przypadkowych plam. Gotowa lista szablonów to skończona biblioteka, czyli problem z wizji produktu; warianty części mają go zmiękczyć. Otwarte: czy starszy poziom ma też dostawać ornamenty budowane z reguł (np. romby, pierścienie), które dają się generować bez końca.
8. ~~Czy dziecko przedszkolne uzupełni sudoku obrazkowe numerem z legendy, czy narysuje postać?~~ — Zamknięte 2026-10-24; pełna treść i uzasadnienie: `context/archive/prd-closed-open-questions.md` (pytanie 8).
9. **Czy startowe wartości poziomów sekwencji i sudoku (długość ciągu, reguły, liczba pustych pól) pasują dziecku?** — Owner: user. Block: no. Tabele w Business Logic są propozycją z 2026-10-23 (sudoku przebudowane 2026-10-24); potwierdza je wydruk, nie planowanie. Użytkowniczka nie jest pewna, czy 6×6 (12/18/22 pustych) i 9×9 (35/45/52 pustych) nie są za trudne dla dzieci. Wartości poziomów sekwencji potwierdził wydruk z 2026-10-24 (S-17); sudoku zostaje otwarte do wydruku S-19. Wydruk z 2026-10-24 nie obowiązuje już dla mieszanki +1 i +2 na Poziomie 3.
10. ~~Kiedy wraca profil z wiekiem i poziomami osobno dla każdego rodzaju karty (US-08, FR-017)?~~ — Zamknięte 2026-10-26; pełna treść i uzasadnienie: `context/archive/prd-closed-open-questions.md` (pytanie 10).
11. **Czy startowe wartości nonogramu i dyktanda graficznego (siatka, kratka, obiekty) pasują dziecku, i czy każda kategoria w każdym rozmiarze zostawia dość obiektów z jednym rozwiązaniem nonogramu i obrysem bez dotknięć?** — Owner: user (wartości), team (liczba obiektów). Block: no. Tabele w Business Logic są propozycją z 2026-10-25; potwierdza je wydruk. Liczbę obiektów, które przechodzą reguły dyktanda, pokazała implementacja (2026-10-25, z trzema dzisiejszymi obiektami): 5 lat 18 z 20 wariantów i 9 różnych obrysów (20–28 poleceń), 6 lat 18 z 20 i 9 (24–44), 7 lat 32 z 40 i 14 (36–76). Nonogram (S-22, 2026-10-25, przed rozszerzeniem katalogu): wszystkie dzisiejsze warianty miały jedno rozwiązanie bez zgadywania — 20 z 20 w 8×12, 20 z 20 w 12×15 i 40 z 40 w 18×24. Nonogram po poziomach (S-24, 2026-10-25, po rozszerzeniu katalogu do 22 obiektów): poziom łatwy 116 z 116 wariantów spełnia reguły znaczków; średni 119 z 124 i trudny 184 z 216 wariantów ma jedno rozwiązanie bez zgadywania, a w trudnym `kot` i `tulipan` nie mają żadnego takiego wariantu, więc generator ich tam nie pokazuje; Generuj trwa do 8 ms, sprawdzenie wszystkich wariantów trudnego do 3 s. Test pilnuje, by każdy obiekt średniego poziomu miał co najmniej jeden taki wariant. Czy znaczki 9,5 mm (łatwy) i kratka 7 mm (trudny) są dość duże dla dziecka, potwierdza wydruk. Liczby po wyborze kategorii (S-26, 2026-10-25, stan katalogu z tego dnia): w każdej z pięciu kategorii zostają co najmniej 3 obiekty i co najmniej 8 różnych obrysów dyktanda na każdym poziomie, a nonogram ma co najmniej 16 wariantów z jednym rozwiązaniem na każdym rozmiarze. Najcieńsze miejsca to Przyroda w dużym nonogramie (3 obiekty, 24 warianty) i Domy i budowle w dyktandzie 6 lat (8 obrysów z 16 wariantów). Żadna kombinacja nie zostaje z jednym obrysem ani z zerem, więc kategoria nie wymaga komunikatu ani wyłączenia; test pilnuje co najmniej dwóch kart w każdej kombinacji, bez pinowania liczb. Kategoria „Kształty” (GitHub 198, 2026-10-31, katalog 34 obiekty): każdy z ośmiu obiektów ma co najmniej jeden poprawny wariant w każdym rozmiarze; łatwy nonogram 25 z 25 wariantów, średni 32 z 32 i trudny 64 z 64 ma jedno rozwiązanie bez zgadywania, a dyktando daje po 8 różnych obrysów na poziom (dziury w figurach nie zmieniają obrysu, więc kolejne karty dyktanda w tej kategorii powtarzają się szybciej niż w innych). Chmurka jest rysowana ręcznie, gwiazda w połowie 4×12 też. Po GitHub 124 (2026-10-30, katalog 26 obiektów, trzeci wariant części siedmiu obiektów): łatwy nonogram 156 z 156 wariantów, średni 164 z 172, trudny 248 z 292 mają jedno rozwiązanie bez zgadywania; `kot` i `tulipan` mają już działające warianty w trudnym, więc test pilnuje teraz każdego obiektu trudnego poziomu, bez wyjątków. Sprawdzenie wszystkich wariantów trudnego trwało 1,5–6,7 s zależnie od obciążenia maszyny, a próg testu to 15 s. W dyktandzie najmniej różnych obrysów z siedmiu obiektów mają teraz `truskawka` (2 na 5 i 6 lat) i `latarnia` (2 na 5 lat), wcześniej po 1. Boże Narodzenie (GitHub 369, 2026-11-14, katalog 40 obiektów; pomiar w `context/changes/christmas-objects/mockup-measure.txt`): sześć nowych obiektów ma w nonogramie łatwym wszystkie kombinacje z jednym rozwiązaniem (od 4 z 4 do 24 z 24), w średnim i trudnym co najmniej jedną; najcieńsze są aniołek (średni 6 z 12, trudny 12 z 24) i piernik (4 kombinacje na łatwym). W dyktandzie nowe obiekty dają od 2 (bombka, prezent) do 12 (aniołek) różnych obrysów na poziom, a pięć kształtów przechodzi obrys, także odbity, na każdym narysowanym poziomie (16–52 polecenia, limit 55 i 84). Znany kompromis: w czerni prezent ma 2–3 różne sylwetki, a bombki z gładką kulą zlewają się; ocenia je wydruk na stagingu (faza 5 planu `christmas-objects`).
12. ~~Czy lista poziomów ma obok opisu pokazywać typowy wiek (np. „Poziom 3 · zwykle ok. 5 lat”)?~~ — Zamknięte 2026-10-26; pełna treść i uzasadnienie: `context/archive/prd-closed-open-questions.md` (pytanie 12).
13. ~~Czy układ i kratka „Skopiuj obrazek” mieszczą się na A4 (dwie kratki obok siebie), i czy kratka 5 mm na trudnym poziomie jest dość duża dla dziecka?~~ — Zamknięte 2026-11-09; pełna treść i uzasadnienie: `context/archive/prd-closed-open-questions.md` (pytanie 13).
14. **Czy poziomy „Kto ma więcej” (nominały do 100, a w funtach do 50, sumy do 10, 20 i 200, liczba sztuk myli) i „Który nie pasuje” (reguły, liczba obrazków w rzędzie) pasują dziecku, i czy wygląd monety i banknotu jest czytelny na czarnym druku i w kolorze, bez kopiowania wzorów NBP?** — Owner: user. Block: nie. Tabele w Business Logic są propozycją z 2026-11-01; potwierdza je wydruk. Otwarte: czy dziecko 6 lat radzi sobie z małymi kupkami mieszanych monet na poziomie łatwym (sumy do 10 zł, najwyżej 5 sztuk, bez mylących rzędów; decyzja 2026-11-01, wcześniej jeden nominał w rzędzie). Prawa do wyglądu pieniędzy: użytkowniczka sprawdziła (2026-11-01), że wizerunek można pokazać na karcie edukacyjnej, o ile reprodukcja nie może uchodzić za prawdziwy pieniądz; rysunki są więc uproszczone (czarna wersja: moneta to koło, banknot to prostokąt z nominałem, bez zabezpieczeń i godeł). Kolorowa wersja (GitHub #270, 2026-11-08) używa obrazków, które użytkowniczka sama przygotowała; są stylizowane, mają orła i profil władcy, ale nie mają zabezpieczeń, więc dalej nie uchodzą za prawdziwy pieniądz; autorstwo i prawa do obrazków ma użytkowniczka. To zmienia wcześniejsze „bez godeł” dla wersji kolorowej. Czytelność nominału na czarnym druku potwierdził wydruk makiety (2026-11-01). Czytelność obrazków w rozmiarze karty (moneta 11 mm, banknot 18 × 9 mm) na wydruku w kolorze i w czerni z bielą potwierdziła użytkowniczka (2026-11-08). Do potwierdzenia przez użytkowniczkę, bo to propozycje, a nie jej decyzje: remis najwyżej w jednym rzędzie karty i pięć rzędów na karcie (jej decyzja z 2026-11-01 to tylko „remis jest dozwolony”). „Który nie pasuje” (GitHub 265, decyzja 2026-11-08): makiety zatwierdziła użytkowniczka, ale wartości (rozpraszacze, mały obrazek 0,5 / 0,55 / 0,6 dużego, grupy w regule liczby, czytelność ikon kategorii i małych grup na A4) są startowe i potwierdza je wydruk po S-34. Obrazki euro i dolara (GitHub 324, 2026-11-09) wycięła z makiet użytkowniczki; makieta euro ma stylizowaną architekturę bez portretów, a makieta dolara portrety, napis „THE UNITED STATES OF AMERICA” i pieczęć Skarbu, czyli bliżej prawdziwych wzorów; wdrożone na jej polecenie, a ocenę, czy wolno je pokazać na karcie edukacyjnej, ma ona (w razie wątpliwości obrazki `*usd.png` do usunięcia lub uproszczenia przed merge). Dolar nie ma monet (decyzja 2026-11-09: moneta 1 $ jest rzadka, więc jest banknot 1 $), więc każdy kawałek dolara ma cyfrę. Lista na koniec M-5: GitHub drpc1/printo-kids#263. Dopisek 2026-11-28 (GitHub 498): do potwierdzenia na wydruku, czy rysunki katalogu „Cienie” w rzędach kategorii są czytelne w odcieniach szarości bez kolorów oraz czy próg 0,08 różnicy cieni starcza.
15. ~~Czy szlaczki z kropkami (Poziomy 1–2) i z kontynuacją wzoru (Poziomy 3–4) są czytelne na zwykłej drukarce domowej i dla dziecka?~~ — Zamknięte 2026-11-10; pełna treść i uzasadnienie: `context/archive/prd-closed-open-questions.md` (pytanie 15).
16. **Jak długo trwa M-5 (cztery karty naraz)?** — Owner: user. Block: nie. Roadmapa sekwencjonuje bez dat; `delivery_weeks` nie jest ustalone.
17. ~~Czy startowe wartości poziomów krzyżówki matematycznej (liczba działań, kratka, puste pola, łańcuch) pasują dziecku?~~ — Zamknięte 2026-11-14; pełna treść i uzasadnienie: `context/archive/prd-closed-open-questions.md` (pytanie 17).
18. ~~Czy startowe wartości karty kodowania (kratka, bok pola, długość drogi, przeszkody, pola przykładu) pasują dziecku?~~ — Zamknięte 2026-11-18; pełna treść i uzasadnienie: `context/archive/prd-closed-open-questions.md` (pytanie 18).
19. ~~Czy najmniejszy krok wielkości karty „Od najmniejszego” (×1,35 / ×1,25 / ×1,14) dziecko widzi bez linijki, także na małych obrazkach trudnego poziomu (najwyższy ok. 24 mm)?~~ — Zamknięte 2026-11-18; pełna treść i uzasadnienie: `context/archive/prd-closed-open-questions.md` (pytanie 19).
20. ~~Czy startowe wartości „Labiryntu liczbowego” (kratki 5×5 … 8×9, zakresy do 15, 20, 30, 50, liczenie co 2 do 60 i co 5 do 200, kratka 24–30 mm, pułapki do 3 albo 2 kroków od liczb drogi) pasują dziecku, i czy liczby trzycyfrowe Poziomu 6 mieszczą się czytelnie w kratce ok. 27 mm?~~ — Zamknięte 2026-11-20; pełna treść i uzasadnienie: `context/archive/prd-closed-open-questions.md` (pytanie 20).
21. ~~Czy startowe wartości karty „Cienie” (4 / 5 / 6 par, pole obrazka ok. 52 / 43 / 35 mm, rodziny i próg różnicy cieni) pasują dziecku, i czy warianty jednej rzeczy na trudnym (np. kubki różniące się uchem) są rozróżnialne na wydruku, także w odcieniach szarości na czarno-białej drukarce?~~ — Zamknięte 2026-11-22; pełna treść i uzasadnienie: `context/archive/prd-closed-open-questions.md` (pytanie 21).
22. ~~Czy pozy Poziomu 4 karty „Cienie” są rozróżnialne na wydruku i jaki próg różnicy cieni je przepuszcza?~~ — Zamknięte 2026-11-22; pełna treść i uzasadnienie: `context/archive/prd-closed-open-questions.md` (pytanie 22).
23. ~~**Co dziecko widzi po złym sprawdzeniu sudoku na ekranie: zaznaczone złe pola (bez dobrej odpowiedzi) czy tylko znak, że coś nie gra?**~~ — Zamknięte 2026-12-06 po teście z dzieckiem: gra zaznacza złe pola ciągłą bordową ramką (`--destructive`, GH 558) i nie zdradza dobrej odpowiedzi; dziecko radzi sobie z tym bez zgadywania. Historia pytania i makieta: `context/changes/interactive-cards-sudoku/mockup-notes.md`.
24. **Czy na 4×4 ekran daje przedszkolakowi coś ponad papier i od którego rozmiaru gra na ekranie jest wyraźnie szybsza?** — Owner: user. Block: no. Na 4×4 są tylko 4 puste pola, więc koszt rysowania na papierze jest najmniejszy; test makiety porównuje czas na ekranie i na papierze.
25. **Co rodzic ma wiedzieć po grze („jak poszło”: błędy, gdzie dziecko się myliło) i czy wynik albo trwająca gra mają przetrwać zamknięcie widoku i przeładowanie strony (iOS)?** — Owner: user. Block: no dla pierwszego kawałka, który niczego nie zapisuje; tak dla zapisu, bo wymaga zmiany NFR o nieprzechowywaniu kart. Użytkowniczka chce wiedzieć, jak poszło, a nie ile kart dziecko rozwiązało (2026-11-29); makieta pokazuje to na ekranie dla rodzica bez zapisu w profilu.
26. ~~Czy postać ma czytać polecenie na głos?~~ — Zamknięte 2026-12-20; pełna treść i uzasadnienie: `context/archive/prd-closed-open-questions.md` (pytanie 26).
27. ~~Jak działa kreska w „Cieniach” na ekranie (dwa stuknięcia), jak wygląda jej kolor i grubość, co się dzieje przy ponownym stuknięciu połączonej kropki i czy dziecko 5–6 lat to rozumie?~~ — Zamknięte 2026-12-06; pełna treść i uzasadnienie: `context/archive/prd-closed-open-questions.md` (pytanie 27).
28. ~~Czy Sekwencje na ekranie potrzebują osobnej klawiatury liczb (do 20) i czy paleta z kształtami i liczbami mieści się na telefonie bez przewijania?~~ — Zamknięte 2026-12-04; pełna treść i uzasadnienie: `context/archive/prd-closed-open-questions.md` (pytanie 28).
29. ~~Co widzi rodzic na stronie „Zegar” w trybach Odczytaj i Dorysuj (brak „Rozwiąż na ekranie” czy przycisk, który przełącza na Połącz) i czy tag „Interaktywna” na karcie z jednym trybem gry nie myli? Czy pora dnia (słowo pod tarczą przy „24 h”) zostaje w widoku gry bez tekstu?~~ — Zamknięte 2026-12-14; pełna treść i uzasadnienie: `context/archive/prd-closed-open-questions.md` (pytanie 29).
30. ~~Kodowanie na ekranie, tryb Zapisz: co pokazuje złe sprawdzenie (ramka na złych polach, tylko na pierwszym złym polu albo postać idąca po strzałkach dziecka do przeszkody) i jak dziecko wpisuje „n →” na Poziomie 4?~~ — Zamknięte 2026-12-15; pełna treść i uzasadnienie: `context/archive/prd-closed-open-questions.md` (pytanie 30).
31. ~~„Labirynt liczbowy” na ekranie: co pokazuje złe sprawdzenie (pierwsza kratka poza dobrą drogą czy każda zła), czy drogę da się też prowadzić palcem i czy Poziomy 4 i 6 mieszczą się na telefonie z polem stuknięcia ok. 56 px?~~ — Zamknięte 2026-12-14; pełna treść i uzasadnienie: `context/archive/prd-closed-open-questions.md` (pytanie 31).
32. ~~Krzyżówka matematyczna na ekranie: jak wygląda klawiatura cyfr i które poziomy mają grę na telefonie (Poziom 7 daje pole ok. 25–30 px)?~~ — Zamknięte 2026-12-14; pełna treść i uzasadnienie: `context/archive/prd-closed-open-questions.md` (pytanie 32).
33. **Czy karta „Policz” działa z dzieckiem i czy jej startowe wartości (liczby, wielkość obrazków, pola odpowiedzi) mu pasują?** — Owner: user. Block: no. Do sprawdzenia na wydruku w skali 1:1: czy przy „Narysuj kropki” dziecko liczy, czy stawia kropkę za każdy obrazek bez liczenia; czy przy „Zakreśl liczbę” liczy, czy zgaduje; czy na Poziomach 3–4 dolicza obrazek, który stoi nad polem odpowiedzi; czy nie gubi się przy 20 obrazkach jednego rodzaju. Na ekranie (US-56): czy obrazki Poziomu 4 (ok. 25–30 px na telefonie) da się policzyć i odhaczyć palcem oraz co z tym, że dziecko przy małych liczbach liczy, a przy większych zgaduje, bo ✓ odpowiada od razu (jedna próba).
34. **Czy karta „Sklepik” działa z dzieckiem i czy jej startowe wartości (ceny, liczba sztuk, wielkość pieniędzy, lista towarów) mu pasują?** — Owner: user. Block: no. Do sprawdzenia na wydruku w skali 1:1: czy dziecko, które nie dodaje, samo rozwiąże Poziom 1; czy nie liczy monety 5 zł jako jednej sztuki; czy pojazdy, dinozaury i roboty czyta jako zabawki; czy bez kolorów poznaje towary na szarych rysunkach. Na ekranie (US-62): czy na telefonie da się odczytać monety Poziomów 3–4 (ok. 22–25 px) i czy dziecko liczy, a nie zamienia bordowe kreski.
35. **Czy karta „Brakujący element” działa z dzieckiem?** — Owner: user. Block: no. Do sprawdzenia na wydruku w skali 1:1, w kolorze i na drukarce czarno-białej: czy dziecko, które nie porównuje brzegów, rozwiąże łatwy poziom i rozumie polecenie; czy nie zakreśla rozsądnego kawałka, który karta uznaje za błędny; czy kawałek 1,75 cm na trudnym nie jest za mały; czy rysunki z miękkim konturem są dość ostre.
36. **Czy kształty labiryntu działają z dzieckiem i na wydruku?** — Owner: user. Block: no. Do sprawdzenia na większej grupie dzieci: czy Koło i Duży sześcian są odpowiednio trudne w porównaniu z Kwadratami na tym samym poziomie; czy dziecko widzi, gdzie jest start i meta; czy w sześcianach rozumie, że droga przechodzi przez krawędź. Do sprawdzenia na wydruku z komputera i z telefonu (Safari, Chrome i Brave na iOS): czy każdy kształt to jedna strona A4 i czy jasne cienie sześcianów nie zlewają się ze ścianami na drukarce czarno-białej.
