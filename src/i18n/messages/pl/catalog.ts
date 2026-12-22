import type { Dictionary } from "../../message.ts";

// The catalog on the home page and what every card page says about its card: titles, skills, the on-screen mark,
// `<title>` and the sentence under the heading of a card page. Keys of cards and skills use their ids (`src/lib/cards.ts`).
export const catalog = {
  "page.home.subtitle": "Wybierz rodzaj karty i wydrukuj ją na kartce A4.",
  "page.cardTitle": "PrintoKids - {title}",

  "catalog.skillFilter": "Co dziś ćwiczymy?",
  "catalog.allSkills": "Wszystkie",
  "catalog.onScreenTag": "Interaktywna",
  "catalog.onScreenSwitch": "Interaktywne karty",
  // Accessible name of a thumbnail with the profile's badge: "Sudoku, 6×6 · średni".
  "catalog.cardWithBadge": "{title}, {badge}",

  "skill.czas-pieniadze": "Czas i pieniądze",
  "skill.liczby": "Liczby",
  "skill.logika": "Logika",
  "skill.rysowanie": "Rysowanie",
  "skill.spostrzegawczosc": "Spostrzegawczość",

  "card.cienie.title": "Cienie",
  "card.dyktando.title": "Dyktando graficzne",
  "card.kodowanie.title": "Kodowanie",
  "card.krzyzowka.title": "Krzyżówka matematyczna",
  "card.pieniadze.title": "Kto ma więcej",
  "card.niepasuje.title": "Który nie pasuje",
  "card.labirynt.title": "Labirynt",
  "card.liczby.title": "Labirynt liczbowy",
  "card.nonogram.title": "Nonogram",
  "card.odnajmniejszego.title": "Od najmniejszego",
  "card.sekwencje.title": "Sekwencje",
  "card.kopiuj.title": "Skopiuj obrazek",
  "card.sudoku.title": "Sudoku",
  "card.symetria.title": "Symetria",
  "card.szlaczki.title": "Szlaczki",
  "card.zegar.title": "Zegar",

  // Two or three sentences for the "Jak to działa" page: what the child does and what is on the sheet.
  "card.cienie.description":
    "Dziecko łączy kreską kolorowy obrazek z jego czarnym cieniem. Na kartce są dwie kolumny: po lewej obrazki, po prawej ich cienie w innej kolejności, przy każdym kropka, a żaden cień nie stoi w rzędzie swojego obrazka. Poziom zmienia liczbę par i to, jak bardzo obrazki są do siebie podobne: od zupełnie różnych rzeczy po warianty jednej rzeczy i jedną rzecz w różnych pozach. Kartę możesz wydrukować albo stuknąć „Rozwiąż na ekranie” i podać dziecku telefon, tablet lub komputer. Dziecko stuka wtedy obrazek, potem jego cień, a między nimi pojawia się kreska; sprawdza kartę przyciskiem ✓, a za dobre rozwiązanie chwali je postać.",
  "card.dyktando.description":
    "Dziecko rysuje po liniach kratki według strzałek i liczb kratek, a na końcu odkrywa obrys obiektu. Na kartce jest pusta kratka z kropką startu i lista poleceń, na przykład „3 →”. Karta nie zdradza, co się narysuje.",
  "card.kodowanie.description":
    "Dziecko zapisuje strzałkami najkrótszą drogę postaci do mety albo idzie za podanymi strzałkami i zakreśla obrazek, na którym kończy się droga, zależnie od trybu. Na kartce jest kratka z szarymi przeszkodami, postać w polu startu, flaga mety i pola na strzałki albo trzy obrazki. Poziom zmienia wielkość kratki, długość drogi i zakręty, a na najwyższym zapis „3 →”. Kartę możesz wydrukować albo stuknąć „Rozwiąż na ekranie” i podać dziecku telefon, tablet lub komputer. Dziecko wstawia wtedy stuknięciem strzałki drogi w pola pod kratką albo stuka obrazek, do którego prowadzą strzałki, sprawdza kartę przyciskiem ✓, a postać idzie po kratce i za dobre rozwiązanie chwali dziecko.",
  "card.krzyzowka.description":
    "Dziecko uzupełnia puste pola krzyżówki, w której działania takie jak „3 + 4 = 7” biegną w prawo albo w dół i krzyżują się we wspólnych liczbach. Na kartce każde pole jest osobną kratką, część liczb jest wpisana, a resztę da się wyliczyć bez zgadywania. Poziom zmienia rodzaj działań, największą liczbę i wielkość krzyżówki. Kartę możesz wydrukować albo stuknąć „Rozwiąż na ekranie” i podać dziecku telefon, tablet lub komputer. Dziecko stuka wtedy puste pole, wpisuje liczbę klawiaturą cyfr, sprawdza kartę przyciskiem ✓, a za dobre rozwiązanie chwali je postać. Na telefonie stuknięcie małego pola przybliża planszę.",
  "card.pieniadze.description":
    "Dziecko porównuje, w której z dwóch kupek monet i banknotów jest więcej pieniędzy, i wpisuje między nimi „<”, „>” albo „=”. Na kartce jest pięć rzędów po dwie kupki z pustym polem pośrodku, a nominał to liczba na każdej monecie i banknocie. Waluta to złote, euro albo dolary, a poziom zmienia nominały, wielkość sum i to, czy liczba sztuk myli. Kartę możesz wydrukować albo stuknąć „Rozwiąż na ekranie” i podać dziecku telefon, tablet lub komputer. Dziecko stuka wtedy w każdym rzędzie „<”, „>” albo „=”, sprawdza kartę przyciskiem ✓, a za dobre rozwiązanie chwali je postać.",
  "card.niepasuje.description":
    "Dziecko zakreśla w każdym rzędzie obrazek, który łamie regułę rzędu: ma inny kształt, rozmiar, liczbę, kolor albo rodzaj obiektu niż reszta. Na kartce jest pięć albo sześć rzędów obrazków w ramkach i w każdym jest jedna odpowiedź. Poziom zmienia liczbę obrazków, rodzaje reguł i to, ile cech mąci; kolory włączasz osobno. Kartę możesz wydrukować albo stuknąć „Rozwiąż na ekranie” i podać dziecku telefon, tablet lub komputer. Dziecko stuka wtedy w każdym rzędzie obrazek, który nie pasuje, sprawdza kartę przyciskiem ✓, a za dobre rozwiązanie chwali je postać.",
  "card.labirynt.description":
    "Dziecko prowadzi palcem albo kredką od startu u góry do mety na dole. Na kartce jest labirynt z jedną prawidłową drogą, a znak wybranej postaci stoi przy starcie. Poziom zmienia szerokość alejki i długość drogi.",
  "card.liczby.description":
    "Dziecko rysuje drogę od startu do mety po sąsiednich kratkach z kolejnymi liczbami, w prawo, w lewo, w górę albo w dół, bez skosów, i omija liczby-pułapki. Na kartce jest kratka cała wypełniona liczbami: start w lewym górnym rogu, meta w prawym dolnym, obie w grubej ramce, a droga jest jedna. Poziom zmienia wielkość kratki, zakres liczb i to, czy liczy się co 1, co 2, czy co 5. Kartę możesz wydrukować albo stuknąć „Rozwiąż na ekranie” i podać dziecku telefon, tablet lub komputer. Dziecko stuka wtedy kolejne kratki od startu albo prowadzi po nich palcem, sprawdza drogę przyciskiem ✓, a za dobre rozwiązanie chwali je postać.",
  "card.nonogram.description":
    "Dziecko zamalowuje kratki według liczb przy wierszach i kolumnach, a po rozwiązaniu odkrywa obrazek. Na kartce jest pusta kratka z liczbami, a na poziomie łatwym znaczki przy wierszach zamiast liczb przy kolumnach. Karta nie zdradza, co się ukryło.",
  "card.odnajmniejszego.description":
    "Dziecko numeruje obrazki w rzędzie od najmniejszego do największego: wpisuje 1, 2, 3… w pustym polu pod obrazkiem albo rysuje tyle kropek. Na kartce jest kilka rzędów, w każdym ten sam obrazek (ikona, kształt albo rysunek) w trzech, czterech albo pięciu wielkościach w pomieszanej kolejności, stojąca na wspólnej linii. Poziom zmienia liczbę obrazków i rzędów oraz to, jak mało różnią się wielkości; po włączeniu kolorów każdy rząd ma jedną kredkę. Kartę możesz wydrukować albo stuknąć „Rozwiąż na ekranie” i podać dziecku telefon, tablet lub komputer. Dziecko przeciąga wtedy obrazki w rzędzie i wstawia je między inne, aż stoją od najmniejszego, sprawdza kartę przyciskiem ✓, a za dobre rozwiązanie chwali je postać.",
  "card.sekwencje.description":
    "Dziecko dopisuje albo dorysowuje brakujące elementy w kilku ciągach kształtów i liczb. Na kartce jest kilka rzędów pól, w których część jest pusta, a każdy ciąg ma jedną prawidłową odpowiedź. Poziom zmienia długość ciągów i rodzaj reguł. Kartę możesz wydrukować albo stuknąć „Rozwiąż na ekranie” i podać dziecku telefon, tablet lub komputer. Dziecko wstawia wtedy stuknięciem kształty i liczby w puste pola, sprawdza kartę przyciskiem ✓, a za dobre rozwiązanie chwali je postać.",
  "card.kopiuj.description":
    "Dziecko przerysowuje czarny obrazek z jednej kratki do pustej kratki obok, zamalowując te same kratki. Na kartce są dwie kratki tej samej wielkości: w lewej jest gotowy obrazek, a prawa jest pusta. Poziom zmienia wielkość kratki i bogactwo obrazka, a kategorią wybierasz rodzaj obiektów; karta nie zdradza, co to jest.",
  "card.sudoku.description":
    "Dziecko uzupełnia puste pola planszy 4×4, 6×6 albo 9×9 tak, by żaden kształt albo cyfra nie powtórzyły się w wierszu, kolumnie i bloku; przy kształtach pod planszą jest lista figur do użycia, a rozmiar i poziom wybierasz osobno. Kartę możesz wydrukować albo stuknąć „Rozwiąż na ekranie” i podać dziecku telefon, tablet lub komputer. Dziecko wstawia wtedy kształty albo cyfry stuknięciem, sprawdza planszę przyciskiem ✓, a za dobre rozwiązanie chwali je postać.",
  "card.symetria.description":
    "Dziecko dorysowuje drugą połowę obiektu jako odbicie pierwszej. Na kartce jest kratka z osią symetrii, a po jednej jej stronie narysowana połowa rakiety, robota, truskawki albo innego obiektu. Kolory włączasz osobno.",
  "card.szlaczki.description":
    "Dziecko prowadzi ołówek po kropkach albo kontynuuje pokazany wzór. Na kartce są rzędy szlaczków, od czterech do siedmiu zależnie od poziomu. Poziom zmienia tryb, wzory i liczbę rzędów, a na wyższych poziomach włączasz i wyłączasz linie pomocnicze.",
  "card.zegar.description":
    "Dziecko odczytuje godzinę z tarczy ze wskazówkami i wpisuje ją pod zegarem, dorysowuje wskazówki do godziny podanej pod pustą tarczą albo łączy kreską tarczę z zegarem cyfrowym, zależnie od trybu. Na kartce są tarcze z liczbami 1–12: sześć przy odczytywaniu i dorysowywaniu, pięć przy łączeniu. Poziom zmienia minuty, od pełnych godzin po co minutę, a po włączeniu „24 h” pod tarczą stoi pora dnia. W trybie łączenia możesz stuknąć „Rozwiąż na ekranie” i podać dziecku telefon, tablet lub komputer: dziecko stuka tarczę, potem jej zegar cyfrowy, między nimi pojawia się kreska, a sprawdza kartę przyciskiem ✓ i za dobre rozwiązanie chwali je postać.",

  // The sentence under the heading of a card page (hidden once a card is shown).
  "page.cienie.description": "Wygeneruj kartę „Cienie” i wydrukuj ją na kartce A4.",
  "page.dyktando.description": "Wygeneruj kartę dyktanda graficznego i wydrukuj ją na kartce A4.",
  "page.kodowanie.description": "Wygeneruj kartę z kodowaniem drogi strzałkami i wydrukuj ją na kartce A4.",
  "page.krzyzowka.description": "Wygeneruj krzyżówkę matematyczną i wydrukuj ją na kartce A4.",
  "page.pieniadze.description": "Wygeneruj kartę „Kto ma więcej” i wydrukuj ją na kartce A4.",
  "page.niepasuje.description": "Wygeneruj kartę „Który nie pasuje” i wydrukuj ją na kartce A4.",
  "page.labirynt.description": "Wygeneruj labirynt i wydrukuj go na kartce A4.",
  "page.liczby.description": "Wygeneruj „Labirynt liczbowy” i wydrukuj go na kartce A4.",
  "page.nonogram.description": "Wygeneruj nonogram i wydrukuj go na kartce A4.",
  "page.odnajmniejszego.description": "Wygeneruj kartę „Od najmniejszego” i wydrukuj ją na kartce A4.",
  "page.sekwencje.description": "Wygeneruj kartę sekwencji i wydrukuj ją na kartce A4.",
  "page.kopiuj.description": "Wygeneruj kartę „Skopiuj obrazek” i wydrukuj ją na kartce A4.",
  "page.sudoku.description": "Wygeneruj kartę sudoku i wydrukuj ją na kartce A4.",
  "page.symetria.description": "Wygeneruj kartę symetrii i wydrukuj ją na kartce A4.",
  "page.szlaczki.description": "Wygeneruj kartę „Szlaczki” i wydrukuj ją na kartce A4.",
  "page.zegar.description": "Wygeneruj kartę z zegarami i wydrukuj ją na kartce A4.",
} as const satisfies Dictionary;
