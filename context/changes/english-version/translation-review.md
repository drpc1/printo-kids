# Przegląd tłumaczenia na angielski (S-72, GitHub 700)

Plik buduje `node --experimental-strip-types scripts/translation-review.mjs`. Nie poprawiaj go ręcznie: poprawki wchodzą do `src/i18n/messages/en/*.ts`, a arkusz buduje się od nowa.

Tekstów: **452** (słownik aplikacji 406, słownik stron 46). Czyta głośnik: 17. Drukuje się na kartce: 37.

Strony otwieraj lokalnie albo na stagingu; na produkcji angielski pojawia się po wydaniu `main` → `prod`. Nawiasy `{…}` to miejsca na imię, liczbę albo nazwę. Formy „one” / „other” to liczba pojedyncza i mnoga.

## Zdania, które czyta głośnik (17)

<!-- prettier-ignore-start -->

| Klucz | Polski | Angielski | Gdzie widać | Strona |
| --- | --- | --- | --- | --- |
| `speech.pieniadze.instruction` | Gdzie jest więcej pieniędzy? Wstaw znak: większe, mniejsze albo równe. | Where is there more money? Put in a sign: greater than, less than or equal to. | głośnik | `/en/money` → „Solve on screen” |
| `speech.niepasuje.instruction` | Wybierz element, który nie pasuje do innych w rzędzie. | Choose the odd one out in each row. | głośnik | `/en/odd-one-out` → „Solve on screen” |
| `speech.odnajmniejszego.instruction` | Ułóż obrazki od najmniejszego. Przeciągnij je palcem. | Put the pictures in order from the smallest. Drag them with your finger. | głośnik | `/en/size-order` → „Solve on screen” |
| `speech.liczby.byOne.instruction` | Prowadź palcem po liczbach: jeden, dwa, trzy i dalej, od startu do mety. | Move your finger along the numbers: one, two, three and so on, from start to finish. | głośnik | `/en/number-maze` → „Solve on screen” |
| `speech.liczby.byTwo.instruction` | Licz co dwa: dwa, cztery, sześć i dalej, od startu do mety. | Count in twos: two, four, six and so on, from start to finish. | głośnik | `/en/number-maze` → „Solve on screen” |
| `speech.liczby.byFive.instruction` | Licz co pięć: pięć, dziesięć, piętnaście i dalej, od startu do mety. | Count in fives: five, ten, fifteen and so on, from start to finish. | głośnik | `/en/number-maze` → „Solve on screen” |
| `speech.kodowanie.wykonaj.instruction` | Poprowadź drogę zgodnie ze strzałkami. | Trace the route that the arrows show. | głośnik | `/en/coding` → „Solve on screen” |
| `speech.policz.kropki.instruction` | Postaw tyle kropek, ile jest obrazków. | Count the pictures. Put in the same number of dots. | głośnik | `/en/count` → „Solve on screen” |
| `speech.policz.zakresl.instruction` | Wybierz, ile jest obrazków. | Count the pictures. Choose how many there are. | głośnik | `/en/count` → „Solve on screen” |
| `sheet.sekwencje.instruction` | Co pasuje w puste pole? Uzupełnij. | What goes in the empty box? Fill it in. | druk, głośnik | `/en/sequences` |
| `sheet.sudoku.instruction` | Uzupełnij puste pola. Nic się nie powtarza w rzędzie, kolumnie i bloku. | Fill in the empty squares. No repeats in any row, column or box. | druk, głośnik | `/en/sudoku` |
| `sheet.krzyzowka.instruction` | Uzupełnij krzyżówkę. Działania czytaj w prawo i w dół. | Fill in the crossword. Read the sums across and down. | druk, głośnik | `/en/math-crossword` |
| `sheet.cienie.instruction` | Połącz każdy obrazek z jego cieniem. | Match each picture to its shadow. | druk, głośnik | `/en/shadows` |
| `sheet.zegar.odczytaj.instruction` | Która godzina? Wpisz pod zegarem. | What time is it? Write it under the clock. | druk, głośnik | `/en/clock` |
| `sheet.zegar.polacz.instruction` | Połącz zegar z tą samą godziną. | Match each clock to its time. | druk, głośnik | `/en/clock` |
| `sheet.kodowanie.zapisz.instruction` | Zapisz strzałkami najkrótszą drogę do mety. Jedna strzałka to jeden krok. | Use arrows to show the shortest way to the finish. One arrow is one step. | druk, głośnik | `/en/coding` |
| `sheet.kodowanie.zapisz.instructionGrouped` | Zapisz najkrótszą drogę do mety. Liczba kratek i strzałka. | Write the shortest way to the finish. Write a number and an arrow for each step. | druk, głośnik | `/en/coding` |

<!-- prettier-ignore-end -->

## Teksty drukowane na kartce (37)

Zdania z „głośnik” w kolumnie „Gdzie widać” są też w tabeli wyżej. Limit liczy się dla najwęższego dymka i najszerszej czcionki.

<!-- prettier-ignore-start -->

| Klucz | Polski | Angielski | Gdzie widać | Strona | Limit |
| --- | --- | --- | --- | --- | --- |
| `sheet.label.start` | Start | Start | druk, ekran | `/en/maze`, `/en/number-maze`, `/en/coding` | do 6 znaków |
| `sheet.label.finish` | Meta | Finish | druk, ekran | `/en/maze`, `/en/number-maze`, `/en/coding` | do 6 znaków |
| `sheet.symetria.instruction` | Dorysuj drugą połowę tak, jak w lustrze. | Draw the other half, as in a mirror. | druk | `/en/symmetry` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.sekwencje.instruction` | Co pasuje w puste pole? Uzupełnij. | What goes in the empty box? Fill it in. | druk, głośnik | `/en/sequences` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.sudoku.instruction` | Uzupełnij puste pola. Nic się nie powtarza w rzędzie, kolumnie i bloku. | Fill in the empty squares. No repeats in any row, column or box. | druk, głośnik | `/en/sudoku` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.sudoku.use` | Użyj: | Use: | druk | `/en/sudoku` | do 5 znaków |
| `sheet.nonogram.instruction` | Zamaluj kratki według liczb. Co się ukryło? | Colour the squares by the numbers. What’s hidden? | druk | `/en/nonogram` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.nonogram.latwy.instruction` | Pokoloruj każdy rząd według znaczków. | Colour each row to match the clues. | druk | `/en/nonogram` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.dyktando.instruction` | Rysuj po liniach kratki według strzałek. Zacznij od kropki. | Start at the dot. Follow the arrows along the grid lines. | druk | `/en/dictation` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.pieniadze.instruction` | Gdzie jest więcej pieniędzy? Wskaż &lt;, &gt; lub =. | Where is there more money? Write &lt;, &gt; or =. | druk | `/en/money` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.niepasuje.instruction` | Który nie pasuje? Zakreśl go. | Which is the odd one out? Circle it. | druk | `/en/odd-one-out` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.kopiuj.instruction` | Przerysuj obrazek na pustą kratkę. | Copy the picture onto the empty grid. | druk | `/en/copy-drawing` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.krzyzowka.instruction` | Uzupełnij krzyżówkę. Działania czytaj w prawo i w dół. | Fill in the crossword. Read the sums across and down. | druk, głośnik | `/en/math-crossword` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.odnajmniejszego.instruction` | Ponumeruj od najmniejszego. Cyfrą albo kropkami. | Number them from the smallest. Use numbers or dots. | druk | `/en/size-order` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.cienie.instruction` | Połącz każdy obrazek z jego cieniem. | Match each picture to its shadow. | druk, głośnik | `/en/shadows` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.szlaczki.dots.instruction` | Prowadź ołówek po kropkach. | Trace the dots with a pencil. | druk | `/en/patterns` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.szlaczki.dotsThenFree.instruction` | Poprowadź po kropkach, potem rysuj dalej sam. | Trace the dots, then carry on by yourself. | druk | `/en/patterns` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.szlaczki.line.instruction` | Dokończ szlaczek do końca linii. | Continue the pattern to the end of the line. | druk | `/en/patterns` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.liczby.byOne.instruction` | Idź po liczbach 1, 2, 3… od startu do mety. | Follow the numbers 1, 2, 3… from start to finish. | druk | `/en/number-maze` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.liczby.byTwo.instruction` | Licz co 2: 2, 4, 6… od startu do mety. | Count in 2s: 2, 4, 6… from start to finish. | druk | `/en/number-maze` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.liczby.byFive.instruction` | Licz co 5: 5, 10, 15… od startu do mety. | Count in 5s: 5, 10, 15… from start to finish. | druk | `/en/number-maze` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.zegar.odczytaj.instruction` | Która godzina? Wpisz pod zegarem. | What time is it? Write it under the clock. | druk, głośnik | `/en/clock` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.zegar.dorysuj.instruction` | Dorysuj wskazówki: krótką i długą. | Draw the short hand and the long hand. | druk | `/en/clock` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.zegar.polacz.instruction` | Połącz zegar z tą samą godziną. | Match each clock to its time. | druk, głośnik | `/en/clock` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.zegar.partOfDay.morning` | rano | in the morning | druk, ekran | `/en/clock` | do 13 znaków |
| `sheet.zegar.partOfDay.afternoon` | po południu | in the afternoon | druk, ekran | `/en/clock` | do 13 znaków |
| `sheet.zegar.partOfDay.evening` | wieczorem | in the evening | druk, ekran | `/en/clock` | do 13 znaków |
| `sheet.zegar.partOfDay.night` | w nocy | at night | druk, ekran | `/en/clock` | do 13 znaków |
| `sheet.zegar.partOfDay.smallHours` | w nocy | at night | druk, ekran | `/en/clock` | do 13 znaków |
| `sheet.kodowanie.zapisz.instruction` | Zapisz strzałkami najkrótszą drogę do mety. Jedna strzałka to jeden krok. | Use arrows to show the shortest way to the finish. One arrow is one step. | druk, głośnik | `/en/coding` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.kodowanie.zapisz.instructionGrouped` | Zapisz najkrótszą drogę do mety. Liczba kratek i strzałka. | Write the shortest way to the finish. Write a number and an arrow for each step. | druk, głośnik | `/en/coding` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.kodowanie.wykonaj.instruction` | Idź za strzałkami. Zakreśl, dokąd dojdziesz. | Follow the arrows. Circle where you end up. | druk | `/en/coding` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.policz.kropki.instruction` | Narysuj tyle kropek, ile jest obrazków. | Count the pictures. Draw the same number of dots. | druk | `/en/count` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.policz.zakresl.instruction` | Zakreśl, ile jest obrazków. | Count the pictures. Circle how many there are. | druk | `/en/count` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.policz.wpisz.instruction` | Wpisz, ile jest obrazków. | Count the pictures. Write how many there are. | druk | `/en/count` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.policz.wymieszane.instruction` | Wpisz, ile jest obrazków każdego rodzaju. | Count the matching pictures. Write how many there are. | druk | `/en/count` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.sklepik.instruction` | Ile zapłacisz? Połącz cenę z potrzebnymi pieniędzmi. | How much do you pay? Match each price to the right money. | druk | `/en/shop` | 1 zdanie do 59 znaków albo 2 zdania do 52 |

<!-- prettier-ignore-end -->

## Stopka i nawigacja (7)

<!-- prettier-ignore-start -->

| Klucz | Polski | Angielski | Gdzie widać | Strona |
| --- | --- | --- | --- | --- |
| `footer.howItWorks` | Jak to działa | How it works | ekran | każda strona (stopka, nawigacja, przełącznik) |
| `footer.feedback` | Podziel się opinią | Share feedback | ekran | każda strona (stopka, nawigacja, przełącznik) |
| `footer.opensInNewTab` | (otwiera się w nowej karcie) | (opens in a new tab) | ekran | każda strona (stopka, nawigacja, przełącznik) |
| `footer.feedbackUrl` | https://forms.gle/cgw7HiNhspN73CPV8 | https://docs.google.com/forms/d/e/1FAIpQLSfifMp9IpuaUKvhFRsGE2_bLOi8MGqYvVZm7wf5YFKcKsITtg/viewform | ekran | każda strona (stopka, nawigacja, przełącznik) |
| `nav.allCards` | Wszystkie karty | All cards | ekran | każda strona (stopka, nawigacja, przełącznik) |
| `language.switchLabel` | Język | Language | ekran | każda strona (stopka, nawigacja, przełącznik) |
| `language.switchName` | {code} {name}, zmień język | {code} {name}, change language | ekran | każda strona (stopka, nawigacja, przełącznik) |

<!-- prettier-ignore-end -->

## Katalog (29)

<!-- prettier-ignore-start -->

| Klucz | Polski | Angielski | Gdzie widać | Strona |
| --- | --- | --- | --- | --- |
| `page.cardTitle` | PrintoKids - {title} | PrintoKids - {title} | ekran | tytuł karty przeglądarki na stronach kart |
| `catalog.skillFilter` | Co dziś ćwiczymy? | What shall we practise today? | ekran | `/en/` |
| `catalog.allSkills` | Wszystkie | All | ekran | `/en/` |
| `catalog.onScreenTag` | Interaktywna | Interactive | ekran | `/en/` |
| `catalog.onScreenSwitch` | Interaktywne karty | Interactive cards | ekran | `/en/` |
| `catalog.cardWithBadge` | {title}, {badge} | {title}, {badge} | ekran | `/en/` |
| `skill.czas-pieniadze` | Czas i pieniądze | Time and money | ekran | `/en/` |
| `skill.liczby` | Liczby | Numbers | ekran | `/en/` |
| `skill.logika` | Logika | Logic | ekran | `/en/` |
| `skill.rysowanie` | Rysowanie | Drawing | ekran | `/en/` |
| `skill.spostrzegawczosc` | Spostrzegawczość | Spotting details | ekran | `/en/` |
| `card.cienie.title` | Cienie | Shadows | ekran | `/en/`, `/en/shadows` |
| `card.dyktando.title` | Dyktando graficzne | Graphic dictation | ekran | `/en/`, `/en/dictation` |
| `card.kodowanie.title` | Kodowanie | Coding | ekran | `/en/`, `/en/coding` |
| `card.krzyzowka.title` | Krzyżówka matematyczna | Maths crossword | ekran | `/en/`, `/en/math-crossword` |
| `card.pieniadze.title` | Kto ma więcej | Which has more | ekran | `/en/`, `/en/money` |
| `card.niepasuje.title` | Który nie pasuje | Odd one out | ekran | `/en/`, `/en/odd-one-out` |
| `card.labirynt.title` | Labirynt | Maze | ekran | `/en/`, `/en/maze` |
| `card.liczby.title` | Labirynt liczbowy | Number maze | ekran | `/en/`, `/en/number-maze` |
| `card.nonogram.title` | Nonogram | Nonogram | ekran | `/en/`, `/en/nonogram` |
| `card.odnajmniejszego.title` | Od najmniejszego | Smallest to largest | ekran | `/en/`, `/en/size-order` |
| `card.policz.title` | Policz | Counting | ekran | `/en/`, `/en/count` |
| `card.sklepik.title` | Sklepik | Little Shop | ekran | `/en/`, `/en/shop` |
| `card.sekwencje.title` | Sekwencje | Sequences | ekran | `/en/`, `/en/sequences` |
| `card.kopiuj.title` | Skopiuj obrazek | Copy the picture | ekran | `/en/`, `/en/copy-drawing` |
| `card.sudoku.title` | Sudoku | Sudoku | ekran | `/en/`, `/en/sudoku` |
| `card.symetria.title` | Symetria | Symmetry | ekran | `/en/`, `/en/symmetry` |
| `card.szlaczki.title` | Szlaczki | Pre-writing patterns | ekran | `/en/`, `/en/patterns` |
| `card.zegar.title` | Zegar | Clock | ekran | `/en/`, `/en/clock` |

<!-- prettier-ignore-end -->

## Strona karty i pasek (43)

<!-- prettier-ignore-start -->

| Klucz | Polski | Angielski | Gdzie widać | Strona |
| --- | --- | --- | --- | --- |
| `cardPage.generate` | Generuj | Generate | ekran | strony kart |
| `cardPage.print` | Drukuj | Print | ekran | strony kart |
| `cardPage.failed` | Nie udało się ułożyć karty. | The card could not be made. | ekran | strony kart |
| `cardPage.showSolution` | Pokaż rozwiązanie | Show solution | ekran | strony kart |
| `cardPage.nonogramSimpleSheet` | Nonogram ze znaczkami | Nonogram with colour clues | ekran | strony kart |
| `reprint.title` | Ta karta była już drukowana | This card has been printed | ekran | strony kart |
| `reprint.description` | Dziecko dostanie to samo zadanie drugi raz. Ułożyć nową kartę? | The child would get the same task again. Make a new card? | ekran | strony kart |
| `reprint.same` | Drukuj tę samą | Print the same one | ekran | strony kart |
| `reprint.new` | Nowa karta | New card | ekran | strony kart |
| `dialog.close` | Zamknij | Close | ekran | strony kart |
| `remember.saved` | Zapamiętane dla {name} | Remembered for {name} | ekran | strony kart |
| `remember.failed` | Nie udało się zapamiętać ustawień | Could not remember the settings | ekran | strony kart |
| `failure.invariant` | Karta nie przeszła sprawdzenia (kod: {code}). To błąd aplikacji. | The card did not pass the check (code: {code}). This is an app error. | ekran | strony kart |
| `failure.exhaustedLevel` | Nie ma więcej różnych kart na poziomie „{level}”. Zmień ustawienia i spróbuj jeszcze raz. | There are no more different cards at level ‘{level}’. Change the settings and try again. | ekran | strony kart |
| `failure.exhaustedCategory` | Nie ma więcej różnych kart w kategorii „{category}” na poziomie „{level}”. Zmień ustawienia i spróbuj jeszcze raz. | There are no more different cards in the ‘{category}’ category at level ‘{level}’. Change the settings and try again. | ekran | strony kart |
| `bar.choiceName` | {label}: {value} | {label}: {value} | ekran | pasek na stronach kart |
| `bar.choiceLabel` | {label}: | {label}: | ekran | pasek na stronach kart |
| `bar.level` | Poziom | Level | ekran | pasek na stronach kart |
| `bar.chooseLevel` | Wybierz poziom | Choose a level | ekran | pasek na stronach kart |
| `bar.shape` | Kształt | Shape | ekran | `/en/maze` |
| `bar.chooseShape` | Wybierz kształt | Choose a shape | ekran | `/en/maze` |
| `bar.nonogramLevel` | Poziom karty „Nonogram” | ‘Nonogram’ card level | ekran | `/en/nonogram` |
| `bar.copyDrawingLevel` | Poziom karty „Skopiuj obrazek” | ‘Copy the picture’ card level | ekran | `/en/copy-drawing` |
| `bar.category` | Kategoria | Category | ekran | `/en/symmetry`, `/en/nonogram`, `/en/dictation`, `/en/copy-drawing` |
| `bar.chooseCategory` | Wybierz kategorię | Choose a category | ekran | `/en/symmetry`, `/en/nonogram`, `/en/dictation`, `/en/copy-drawing` |
| `bar.mode` | Tryb | Mode | ekran | `/en/clock`, `/en/coding` |
| `bar.chooseMode` | Wybierz tryb | Choose a mode | ekran | `/en/clock`, `/en/coding` |
| `bar.size` | Rozmiar | Size | ekran | `/en/sudoku` |
| `bar.chooseSize` | Wybierz rozmiar | Choose a size | ekran | `/en/sudoku` |
| `bar.currency` | Waluta | Currency | ekran | `/en/money`, `/en/shop` |
| `bar.colors` | Kolory | Colours | ekran | pasek na stronach kart |
| `bar.lines` | Linie | Lines | ekran | `/en/patterns` |
| `bar.h24` | 24 h | 24 h | ekran | `/en/clock` |
| `bar.symbols` | Symbole | Symbols | ekran | `/en/sudoku` |
| `bar.shapes` | Kształty | Shapes | ekran | `/en/sudoku` |
| `bar.digits` | Cyfry | Numbers | ekran | `/en/sudoku` |
| `bar.character` | Postać | Character | ekran | pasek na stronach kart |
| `bar.chooseCharacter` | Wybierz postać | Choose a character | ekran | pasek na stronach kart |
| `bar.thisCardOnly` | Tylko na tę kartę | Only for this card | ekran | pasek na stronach kart |
| `bar.setFavorite` | Ustaw jako ulubioną {name} | Set as favourite for {name} | ekran | pasek na stronach kart |
| `bar.saveProfileFailed` | Nie udało się zapisać profilu | Could not save the profile | ekran | pasek na stronach kart |
| `bar.answer` | Odpowiedź | Answer | ekran | pasek na stronach kart |
| `bar.chooseAnswer` | Wybierz odpowiedź | Choose an answer | ekran | pasek na stronach kart |

<!-- prettier-ignore-end -->

## Poziomy, tryby, kategorie, waluty (149)

<!-- prettier-ignore-start -->

| Klucz | Polski | Angielski | Gdzie widać | Strona |
| --- | --- | --- | --- | --- |
| `level.numbered` | Poziom {n} | Level {n} | ekran | pasek „Level” na stronach kart |
| `level.easy` | łatwy | easy | ekran | pasek „Level” na stronach kart |
| `level.medium` | średni | medium | ekran | pasek „Level” na stronach kart |
| `level.hard` | trudny | hard | ekran | pasek „Level” na stronach kart |
| `age.about3` | zwykle ok. 3 lata | usually around age 3 | ekran | pasek „Level” na stronach kart |
| `age.about4` | zwykle ok. 4 lata | usually around age 4 | ekran | pasek „Level” na stronach kart |
| `age.about5` | zwykle ok. 5 lat | usually around age 5 | ekran | pasek „Level” na stronach kart |
| `age.about6` | zwykle ok. 6 lat | usually around age 6 | ekran | pasek „Level” na stronach kart |
| `age.about7` | zwykle ok. 7 lat | usually around age 7 | ekran | pasek „Level” na stronach kart |
| `age.7to8` | zwykle 7–8 lat | usually ages 7–8 | ekran | pasek „Level” na stronach kart |
| `age.teens` | zwykle nastolatki | usually teenagers | ekran | pasek „Level” na stronach kart |
| `levels.labirynt.lat3` | najszersze alejki, krótka droga | widest paths, short route | ekran | `/en/maze`, `/en/how-it-works` |
| `levels.labirynt.lat4` | szerokie alejki, kręta droga | wide paths, winding route | ekran | `/en/maze`, `/en/how-it-works` |
| `levels.labirynt.lat5` | węższe alejki, dłuższa kręta droga | narrower paths, longer winding route | ekran | `/en/maze`, `/en/how-it-works` |
| `levels.labirynt.lat6` | wąskie alejki, długa kręta droga | narrow paths, long winding route | ekran | `/en/maze`, `/en/how-it-works` |
| `levels.labirynt.lat7` | bardzo wąskie alejki, bardzo długa droga | very narrow paths, very long route | ekran | `/en/maze`, `/en/how-it-works` |
| `levels.labirynt.nastolatek` | najwęższe alejki, start i meta w rogach | narrowest paths, start and finish in the corners | ekran | `/en/maze`, `/en/how-it-works` |
| `levels.labirynt.nastolatekShaped` | najwęższe alejki, najdłuższa droga | narrowest paths, longest route | ekran | `/en/maze`, `/en/how-it-works` |
| `mazeShape.kwadraty.label` | Kwadraty | Squares | ekran | `/en/maze` |
| `mazeShape.kwadraty.description` | prostokątny labirynt z kwadratów | rectangular maze made of squares | ekran | `/en/maze` |
| `mazeShape.plaster.label` | Plaster miodu | Honeycomb | ekran | `/en/maze` |
| `mazeShape.plaster.description` | pola jak w plastrze miodu | six-sided cells, like a honeycomb | ekran | `/en/maze` |
| `mazeShape.kolo.label` | Koło | Circle | ekran | `/en/maze` |
| `mazeShape.kolo.description` | start na brzegu, meta w środku | start on the edge, finish in the middle | ekran | `/en/maze` |
| `mazeShape.serce.label` | Serce | Heart | ekran | `/en/maze` |
| `mazeShape.serce.description` | start we wcięciu u góry, meta w czubku | start in the notch at the top, finish at the tip | ekran | `/en/maze` |
| `mazeShape.szesciany.label` | Sześciany | Cubes | ekran | `/en/maze` |
| `mazeShape.szesciany.description` | droga po ścianach małych sześcianów | route across the faces of small cubes | ekran | `/en/maze` |
| `mazeShape.duzyszescian.label` | Duży sześcian | Big cube | ekran | `/en/maze` |
| `mazeShape.duzyszescian.description` | droga po trzech ścianach jednego sześcianu | route across three faces of one cube | ekran | `/en/maze` |
| `levels.symetria.lat4` | duża kratka, podpowiedź przy osi | large squares, a hint next to the axis | ekran | `/en/symmetry`, `/en/how-it-works` |
| `levels.symetria.lat5` | średnia kratka, bez podpowiedzi | medium squares, no hints | ekran | `/en/symmetry`, `/en/how-it-works` |
| `levels.symetria.lat6` | mniejsza kratka, bez podpowiedzi | smaller squares, no hints | ekran | `/en/symmetry`, `/en/how-it-works` |
| `levels.symetria.lat7` | mała kratka, bogatsze obiekty | small squares, richer objects | ekran | `/en/symmetry`, `/en/how-it-works` |
| `levels.sekwencje.lat4` | dwa kształty na zmianę, 1 puste pole | two alternating shapes, 1 empty box | ekran | `/en/sequences`, `/en/how-it-works` |
| `levels.sekwencje.lat5` | wzory z kształtów, 1–2 puste pola | shape patterns, 1–2 empty boxes | ekran | `/en/sequences`, `/en/how-it-works` |
| `levels.sekwencje.lat6` | dłuższe wzory z kształtów, 2 puste pola | longer shape patterns, 2 empty boxes | ekran | `/en/sequences`, `/en/how-it-works` |
| `levels.sekwencje.lat7` | kształt z liczbą, liczby w dół, dłuższe wzory; 2–3 puste pola | shape with number, numbers counting down, longer patterns; 2–3 empty boxes | ekran | `/en/sequences`, `/en/how-it-works` |
| `levels.sudoku.single` | jeden poziom | one level | ekran | `/en/sudoku`, `/en/how-it-works` |
| `levels.sudoku.singleDescription` | w każdym wierszu brakuje jednego pola | one square is missing in every row | ekran | `/en/sudoku`, `/en/how-it-works` |
| `levels.sudoku.blanks` | one: {count} puste pole z {total} / few: {count} puste pola z {total} / many: {count} pustych pól z {total} / other: {count} pustego pola z {total} | one: {count} empty square out of {total} / other: {count} empty squares out of {total} | ekran | `/en/sudoku`, `/en/how-it-works` |
| `levels.nonogram.latwy` | znaczki przy wierszach, duża kratka | colour clues next to the rows, large squares | ekran | `/en/nonogram`, `/en/how-it-works` |
| `levels.nonogram.sredni` | liczby przy wierszach i kolumnach | numbers next to the rows and columns | ekran | `/en/nonogram`, `/en/how-it-works` |
| `levels.nonogram.trudny` | liczby, gęsta kratka, bogatszy obrazek | numbers, dense grid, richer picture | ekran | `/en/nonogram`, `/en/how-it-works` |
| `levels.dyktando.lat5` | duża kratka, prosty obiekt | large squares, simple object | ekran | `/en/dictation`, `/en/how-it-works` |
| `levels.dyktando.lat6` | mniejsza kratka, więcej poleceń | smaller squares, more instructions | ekran | `/en/dictation`, `/en/how-it-works` |
| `levels.dyktando.lat7` | mała kratka, bogaty obiekt, najwięcej poleceń | small squares, rich object, most instructions | ekran | `/en/dictation`, `/en/how-it-works` |
| `levels.kopiuj.latwy` | duża kratka, prosty obrazek | large squares, simple picture | ekran | `/en/copy-drawing`, `/en/how-it-works` |
| `levels.kopiuj.sredni` | mniejsza kratka, więcej szczegółów | smaller squares, more detail | ekran | `/en/copy-drawing`, `/en/how-it-works` |
| `levels.kopiuj.trudny` | drobna kratka, bogaty obrazek | tiny squares, rich picture | ekran | `/en/copy-drawing`, `/en/how-it-works` |
| `money.value.pln` | {value} | {value} | ekran | `/en/money`, `/en/shop`, `/en/how-it-works` |
| `money.value.eur` | {value} | €{value} | ekran | `/en/money`, `/en/shop`, `/en/how-it-works` |
| `money.value.usd` | {value} | ${value} | ekran | `/en/money`, `/en/shop`, `/en/how-it-works` |
| `money.value.gbp` | {value} | £{value} | ekran | `/en/money`, `/en/shop`, `/en/how-it-works` |
| `money.list.pln` | {values} zł | {values} zł | ekran | `/en/money`, `/en/shop`, `/en/how-it-works` |
| `money.list.eur` | {values} € | {values} | ekran | `/en/money`, `/en/shop`, `/en/how-it-works` |
| `money.list.usd` | {values} $ | {values} | ekran | `/en/money`, `/en/shop`, `/en/how-it-works` |
| `money.list.gbp` | {values} £ | {values} | ekran | `/en/money`, `/en/shop`, `/en/how-it-works` |
| `money.coin.one` | moneta {values} | {values} coin | ekran | `/en/money`, `/en/shop`, `/en/how-it-works` |
| `money.coin.many` | monety {values} | {values} coins | ekran | `/en/money`, `/en/shop`, `/en/how-it-works` |
| `money.note.one` | banknot {values} | {values} note | ekran | `/en/money`, `/en/shop`, `/en/how-it-works` |
| `money.note.many` | banknoty {values} | {values} notes | ekran | `/en/money`, `/en/shop`, `/en/how-it-works` |
| `money.level.latwy` | {pieces}, małe kupki, liczba sztuk nie myli | {pieces}, small piles, more pieces never means less money | ekran | `/en/money`, `/en/shop`, `/en/how-it-works` |
| `money.level.sredni` | {pieces}, liczba sztuk czasem myli | {pieces}, more pieces sometimes means less money | ekran | `/en/money`, `/en/shop`, `/en/how-it-works` |
| `money.level.trudnyCoinsAndNotes` | monety i banknoty do {amount}, liczba sztuk często myli | coins and notes up to {amount}, more pieces often means less money | ekran | `/en/money`, `/en/shop`, `/en/how-it-works` |
| `money.level.trudnyNotes` | banknoty do {amount}, liczba sztuk często myli | notes up to {amount}, more pieces often means less money | ekran | `/en/money`, `/en/shop`, `/en/how-it-works` |
| `currency.pln.name` | złote | złoty | ekran | `/en/money`, `/en/shop`, `/en/how-it-works` |
| `currency.pln.heading` | Złote | Złoty | ekran | `/en/money`, `/en/shop`, `/en/how-it-works` |
| `currency.pln.description` | monety i banknoty w złotych | coins and notes in złoty | ekran | `/en/money`, `/en/shop`, `/en/how-it-works` |
| `currency.eur.name` | euro | euros | ekran | `/en/money`, `/en/shop`, `/en/how-it-works` |
| `currency.eur.heading` | Euro | Euros | ekran | `/en/money`, `/en/shop`, `/en/how-it-works` |
| `currency.eur.description` | monety i banknoty w euro | coins and notes in euros | ekran | `/en/money`, `/en/shop`, `/en/how-it-works` |
| `currency.usd.name` | dolary | dollars | ekran | `/en/money`, `/en/shop`, `/en/how-it-works` |
| `currency.usd.heading` | Dolary | Dollars | ekran | `/en/money`, `/en/shop`, `/en/how-it-works` |
| `currency.usd.description` | banknoty w dolarach | notes in dollars | ekran | `/en/money`, `/en/shop`, `/en/how-it-works` |
| `currency.gbp.name` | funty | pounds | ekran | `/en/money`, `/en/shop`, `/en/how-it-works` |
| `currency.gbp.heading` | Funty | Pounds | ekran | `/en/money`, `/en/shop`, `/en/how-it-works` |
| `currency.gbp.description` | monety i banknoty w funtach | coins and notes in pounds | ekran | `/en/money`, `/en/shop`, `/en/how-it-works` |
| `levels.krzyzowka.poziom1` | dodawanie do 10 | addition up to 10 | ekran | `/en/math-crossword`, `/en/how-it-works` |
| `levels.krzyzowka.poziom2` | dodawanie i odejmowanie do 10 | addition and subtraction up to 10 | ekran | `/en/math-crossword`, `/en/how-it-works` |
| `levels.krzyzowka.poziom3` | dodawanie i odejmowanie do 20 | addition and subtraction up to 20 | ekran | `/en/math-crossword`, `/en/how-it-works` |
| `levels.krzyzowka.poziom4` | dodawanie i odejmowanie do 100 | addition and subtraction up to 100 | ekran | `/en/math-crossword`, `/en/how-it-works` |
| `levels.krzyzowka.poziom5` | mnożenie do 30 | multiplication up to 30 | ekran | `/en/math-crossword`, `/en/how-it-works` |
| `levels.krzyzowka.poziom6` | mnożenie i dzielenie do 50 | multiplication and division up to 50 | ekran | `/en/math-crossword`, `/en/how-it-works` |
| `levels.krzyzowka.poziom7` | wszystkie cztery działania do 100 | all four operations up to 100 | ekran | `/en/math-crossword`, `/en/how-it-works` |
| `levels.zegar.poziom1` | pełne godziny | whole hours | ekran | `/en/clock`, `/en/how-it-works` |
| `levels.zegar.poziom2` | pełne godziny i wpół do | whole hours and half past | ekran | `/en/clock`, `/en/how-it-works` |
| `levels.zegar.poziom3` | kwadranse | quarter hours | ekran | `/en/clock`, `/en/how-it-works` |
| `levels.zegar.poziom4` | co 5 minut | every 5 minutes | ekran | `/en/clock`, `/en/how-it-works` |
| `levels.zegar.poziom5` | co minutę | every minute | ekran | `/en/clock`, `/en/how-it-works` |
| `mode.zegar.odczytaj.name` | Odczytaj | Read | ekran | `/en/clock` |
| `mode.zegar.odczytaj.description` | dziecko wpisuje godzinę | the child writes the time | ekran | `/en/clock` |
| `mode.zegar.dorysuj.name` | Dorysuj | Draw | ekran | `/en/clock` |
| `mode.zegar.dorysuj.description` | dziecko rysuje wskazówki | the child draws the hands | ekran | `/en/clock` |
| `mode.zegar.polacz.name` | Połącz | Match | ekran | `/en/clock` |
| `mode.zegar.polacz.description` | dziecko łączy zegar z godziną | the child matches a clock to a time | ekran | `/en/clock` |
| `levels.kodowanie.poziom1` | kratka 5×5, krótka droga | 5×5 grid, short route | ekran | `/en/coding`, `/en/how-it-works` |
| `levels.kodowanie.poziom2` | kratka 6×6, dłuższa droga | 6×6 grid, longer route | ekran | `/en/coding`, `/en/how-it-works` |
| `levels.kodowanie.poziom3` | kratka 8×8, więcej zakrętów | 8×8 grid, more turns | ekran | `/en/coding`, `/en/how-it-works` |
| `levels.kodowanie.poziom4` | kratka 10×10, zapis „3 →” | 10×10 grid, ‘3 →’ notation | ekran | `/en/coding`, `/en/how-it-works` |
| `mode.kodowanie.zapisz.name` | Zapisz | Write | ekran | `/en/coding` |
| `mode.kodowanie.zapisz.description` | dziecko zapisuje drogę | the child writes down the route | ekran | `/en/coding` |
| `mode.kodowanie.wykonaj.name` | Wykonaj | Follow | ekran | `/en/coding` |
| `mode.kodowanie.wykonaj.description` | dziecko idzie za strzałkami | the child follows the arrows | ekran | `/en/coding` |
| `levels.odnajmniejszego.latwy` | 3 obrazki, wyraźne różnice | 3 pictures, clear differences | ekran | `/en/size-order`, `/en/how-it-works` |
| `levels.odnajmniejszego.sredni` | 4 obrazki, mniejsze różnice | 4 pictures, smaller differences | ekran | `/en/size-order`, `/en/how-it-works` |
| `levels.odnajmniejszego.trudny` | 5 obrazków, małe różnice | 5 pictures, small differences | ekran | `/en/size-order`, `/en/how-it-works` |
| `levels.liczby.poziom1` | liczby do 15, duża kratka | numbers up to 15, large squares | ekran | `/en/number-maze`, `/en/how-it-works` |
| `levels.liczby.poziom2` | liczby do 20 | numbers up to 20 | ekran | `/en/number-maze`, `/en/how-it-works` |
| `levels.liczby.poziom3` | liczby do 30 | numbers up to 30 | ekran | `/en/number-maze`, `/en/how-it-works` |
| `levels.liczby.poziom4` | liczby do 50, mniejsza kratka | numbers up to 50, smaller squares | ekran | `/en/number-maze`, `/en/how-it-works` |
| `levels.liczby.poziom5` | liczenie co 2 do 60 | counting in twos up to 60 | ekran | `/en/number-maze`, `/en/how-it-works` |
| `levels.liczby.poziom6` | liczenie co 5 do 200 | counting in fives up to 200 | ekran | `/en/number-maze`, `/en/how-it-works` |
| `levels.niepasuje.latwy` | 4 obrazki, kształt albo rozmiar, reszta jednakowa | 4 pictures, shape or size, everything else the same | ekran | `/en/odd-one-out`, `/en/how-it-works` |
| `levels.niepasuje.sredni` | 5 obrazków, także liczba i kolor, jedna cecha myli | 5 pictures, also number and colour, one difference is there to trick you | ekran | `/en/odd-one-out`, `/en/how-it-works` |
| `levels.niepasuje.trudny` | 6 obrazków, także rodzaj obiektu, dwie cechy mylą | 6 pictures, also kind of object, two differences are there to trick you | ekran | `/en/odd-one-out`, `/en/how-it-works` |
| `levels.szlaczki.poziom1` | po kropkach, proste wzory, 4 rzędy | tracing the dots, simple patterns, 4 rows | ekran | `/en/patterns`, `/en/how-it-works` |
| `levels.szlaczki.poziom2` | po kropkach, więcej wzorów, 5 rzędów | tracing the dots, more patterns, 5 rows | ekran | `/en/patterns`, `/en/how-it-works` |
| `levels.szlaczki.poziom3` | dwa powtórzenia po kropkach, dalej sam, 6 rzędów | two repeats to trace, then on your own, 6 rows | ekran | `/en/patterns`, `/en/how-it-works` |
| `levels.szlaczki.poziom4` | dokończ wzór linią w liniaturze, 7 rzędów | finish the pattern with a line on ruled lines, 7 rows | ekran | `/en/patterns`, `/en/how-it-works` |
| `levels.cienie.latwy` | 4 pary, różne rzeczy | 4 pairs, different things | ekran | `/en/shadows`, `/en/how-it-works` |
| `levels.cienie.sredni` | 5 par, wyraźnie różne cienie | 5 pairs, clearly different shadows | ekran | `/en/shadows`, `/en/how-it-works` |
| `levels.cienie.trudny` | 6 par, podobne cienie | 6 pairs, similar shadows | ekran | `/en/shadows`, `/en/how-it-works` |
| `levels.cienie.pozy` | 6 par, bardzo podobne cienie | 6 pairs, very similar shadows | ekran | `/en/shadows`, `/en/how-it-works` |
| `category.wszystkie` | Wszystkie | All | ekran | pasek „Category”: `/en/symmetry`, `/en/nonogram`, `/en/dictation`, `/en/copy-drawing` |
| `category.zwierzeta` | Zwierzęta | Animals | ekran | pasek „Category”: `/en/symmetry`, `/en/nonogram`, `/en/dictation`, `/en/copy-drawing` |
| `category.jedzenie` | Jedzenie | Food | ekran | pasek „Category”: `/en/symmetry`, `/en/nonogram`, `/en/dictation`, `/en/copy-drawing` |
| `category.przyroda` | Przyroda | Nature | ekran | pasek „Category”: `/en/symmetry`, `/en/nonogram`, `/en/dictation`, `/en/copy-drawing` |
| `category.kosmos` | Kosmos i maszyny | Space and machines | ekran | pasek „Category”: `/en/symmetry`, `/en/nonogram`, `/en/dictation`, `/en/copy-drawing` |
| `category.budowle` | Domy i budowle | Houses and buildings | ekran | pasek „Category”: `/en/symmetry`, `/en/nonogram`, `/en/dictation`, `/en/copy-drawing` |
| `category.ksztalty` | Kształty | Shapes | ekran | pasek „Category”: `/en/symmetry`, `/en/nonogram`, `/en/dictation`, `/en/copy-drawing` |
| `category.boze-narodzenie` | Boże Narodzenie | Christmas | ekran | pasek „Category”: `/en/symmetry`, `/en/nonogram`, `/en/dictation`, `/en/copy-drawing` |
| `category.zima` | Zima | Winter | ekran | pasek „Category”: `/en/symmetry`, `/en/nonogram`, `/en/dictation`, `/en/copy-drawing` |
| `category.wiosna` | Wiosna | Spring | ekran | pasek „Category”: `/en/symmetry`, `/en/nonogram`, `/en/dictation`, `/en/copy-drawing` |
| `category.lato` | Lato | Summer | ekran | pasek „Category”: `/en/symmetry`, `/en/nonogram`, `/en/dictation`, `/en/copy-drawing` |
| `levels.policz.poziom1` | do 5, jeden rodzaj w rzędzie | up to 5, one kind in a row | ekran | `/en/count`, `/en/how-it-works` |
| `levels.policz.poziom2` | do 10, jeden rodzaj w rzędzie | up to 10, one kind in a row | ekran | `/en/count`, `/en/how-it-works` |
| `levels.policz.poziom3` | do 10, cztery rodzaje wymieszane | up to 10, four kinds mixed together | ekran | `/en/count`, `/en/how-it-works` |
| `levels.policz.poziom4` | do 20, trzy rodzaje wymieszane | up to 20, three kinds mixed together | ekran | `/en/count`, `/en/how-it-works` |
| `levels.sklepik.poziom1` | ceny do 5, jeszcze bez dodawania | prices up to 5, no adding yet | ekran | `/en/shop`, `/en/how-it-works` |
| `levels.sklepik.poziom2` | ceny do 10 | prices up to 10 | ekran | `/en/shop`, `/en/how-it-works` |
| `levels.sklepik.poziom3` | ceny do 20 | prices up to 20 | ekran | `/en/shop`, `/en/how-it-works` |
| `levels.sklepik.poziom4` | ceny do 50 | prices up to 50 | ekran | `/en/shop`, `/en/how-it-works` |
| `answer.policz.kropki.name` | Narysuj kropki | Draw dots | ekran | `/en/count` |
| `answer.policz.kropki.description` | dziecko rysuje tyle samo kropek | the child draws the same number of dots | ekran | `/en/count` |
| `answer.policz.zakresl.name` | Zakreśl liczbę | Circle the number | ekran | `/en/count` |
| `answer.policz.zakresl.description` | dziecko wybiera jedną z trzech liczb | the child picks one of three numbers | ekran | `/en/count` |
| `answer.policz.wpisz.name` | Wpisz liczbę | Write the number | ekran | `/en/count` |
| `answer.policz.wpisz.description` | dziecko pisze liczbę | the child writes the number | ekran | `/en/count` |

<!-- prettier-ignore-end -->

## Postacie (41)

<!-- prettier-ignore-start -->

| Klucz | Polski | Angielski | Gdzie widać | Strona |
| --- | --- | --- | --- | --- |
| `character.none` | Brak | None | ekran | lista postaci na pasku i w profilu |
| `character.balwanek` | Bałwanek | Snowman | ekran | lista postaci na pasku i w profilu |
| `character.mikolaj` | Mikołaj | Father Christmas | ekran | lista postaci na pasku i w profilu |
| `character.renifer` | Renifer | Reindeer | ekran | lista postaci na pasku i w profilu |
| `character.pingwin` | Pingwin | Penguin | ekran | lista postaci na pasku i w profilu |
| `character.niedzwiedz-polarny` | Niedźwiedź polarny | Polar bear | ekran | lista postaci na pasku i w profilu |
| `character.bocian` | Bocian | Stork | ekran | lista postaci na pasku i w profilu |
| `character.motyl` | Motyl | Butterfly | ekran | lista postaci na pasku i w profilu |
| `character.pszczolka` | Pszczółka | Bee | ekran | lista postaci na pasku i w profilu |
| `character.biedronka` | Biedronka | Ladybird | ekran | lista postaci na pasku i w profilu |
| `character.krab` | Krab | Crab | ekran | lista postaci na pasku i w profilu |
| `character.jez` | Jeż | Hedgehog | ekran | lista postaci na pasku i w profilu |
| `character.lis` | Lis | Fox | ekran | lista postaci na pasku i w profilu |
| `character.wiewiorka` | Wiewiórka | Squirrel | ekran | lista postaci na pasku i w profilu |
| `character.babcia` | Babcia | Grandma | ekran | lista postaci na pasku i w profilu |
| `character.dziadek` | Dziadek | Grandpa | ekran | lista postaci na pasku i w profilu |
| `character.mis` | Miś | Teddy bear | ekran | lista postaci na pasku i w profilu |
| `character.amorek` | Amorek | Cupid | ekran | lista postaci na pasku i w profilu |
| `character.zajaczek` | Zajączek | Bunny | ekran | lista postaci na pasku i w profilu |
| `character.kurczaczek` | Kurczaczek | Chick | ekran | lista postaci na pasku i w profilu |
| `character.mama` | Mama | Mum | ekran | lista postaci na pasku i w profilu |
| `character.mis-z-balonem` | Miś z balonem | Teddy bear with a balloon | ekran | lista postaci na pasku i w profilu |
| `character.tata` | Tata | Dad | ekran | lista postaci na pasku i w profilu |
| `character.sowa` | Sowa | Owl | ekran | lista postaci na pasku i w profilu |
| `character.dziecko` | Chłopiec z plecakiem | Boy with a school bag | ekran | lista postaci na pasku i w profilu |
| `character.dziewczynka` | Dziewczynka z plecakiem | Girl with a school bag | ekran | lista postaci na pasku i w profilu |
| `character.duszek` | Duszek | Ghost | ekran | lista postaci na pasku i w profilu |
| `character.nietoperz` | Nietoperz | Bat | ekran | lista postaci na pasku i w profilu |
| `character.pajak` | Pająk na nitce | Spider on a thread | ekran | lista postaci na pasku i w profilu |
| `character.dinozaur` | Dinozaur | Dinosaur | ekran | lista postaci na pasku i w profilu |
| `character.jednorozec` | Jednorożec | Unicorn | ekran | lista postaci na pasku i w profilu |
| `character.kot` | Kot | Cat | ekran | lista postaci na pasku i w profilu |
| `character.pies` | Pies | Dog | ekran | lista postaci na pasku i w profilu |
| `character.rakieta` | Rakieta | Rocket | ekran | lista postaci na pasku i w profilu |
| `character.robot` | Robot | Robot | ekran | lista postaci na pasku i w profilu |
| `character.samochodzik` | Samochodzik | Toy car | ekran | lista postaci na pasku i w profilu |
| `character.smok` | Smok | Dragon | ekran | lista postaci na pasku i w profilu |
| `character.strazak` | Strażak | Firefighter | ekran | lista postaci na pasku i w profilu |
| `character.syrenka` | Syrenka | Mermaid | ekran | lista postaci na pasku i w profilu |
| `character.wrozka` | Wróżka | Fairy | ekran | lista postaci na pasku i w profilu |
| `character.wlasne` | Własny obrazek | Your own picture | ekran | lista postaci na pasku i w profilu |

<!-- prettier-ignore-end -->

## Profil (32)

<!-- prettier-ignore-start -->

| Klucz | Polski | Angielski | Gdzie widać | Strona |
| --- | --- | --- | --- | --- |
| `profile.corner` | Profil | Profile | ekran | róg profilu (katalog i strony kart) |
| `profile.add` | Dodaj profil | Add profile | ekran | róg profilu (katalog i strony kart) |
| `profile.none` | Bez profilu | No profile | ekran | róg profilu (katalog i strony kart) |
| `profile.edit` | Edytuj | Edit | ekran | róg profilu (katalog i strony kart) |
| `profile.editName` | Edytuj {name} | Edit {name} | ekran | róg profilu (katalog i strony kart) |
| `profile.delete` | Usuń | Delete | ekran | róg profilu (katalog i strony kart) |
| `profile.deleteName` | Usuń {name} | Delete {name} | ekran | róg profilu (katalog i strony kart) |
| `profile.deleteQuestion` | Usunąć profil {name}? | Delete {name}’s profile? | ekran | róg profilu (katalog i strony kart) |
| `profile.cancel` | Anuluj | Cancel | ekran | róg profilu (katalog i strony kart) |
| `profile.create` | Utwórz | Create | ekran | róg profilu (katalog i strony kart) |
| `profile.nameTitle` | Imię | Name | ekran | róg profilu (katalog i strony kart) |
| `profile.nameLabel` | Imię: | Name: | ekran | róg profilu (katalog i strony kart) |
| `profile.nameEmpty` | Wpisz imię | Enter a name | ekran | róg profilu (katalog i strony kart) |
| `profile.nameTooLong` | Imię może mieć najwyżej 40 znaków | A name can have up to 40 characters | ekran | róg profilu (katalog i strony kart) |
| `profile.nameDuplicate` | Takie imię już jest | That name is already taken | ekran | róg profilu (katalog i strony kart) |
| `profile.favoriteTitle` | Ulubiona postać | Favourite character | ekran | róg profilu (katalog i strony kart) |
| `profile.favoriteLabel` | Ulubiona postać: | Favourite character: | ekran | róg profilu (katalog i strony kart) |
| `summary.intro` | Ustawienia każdej karty zapamiętują się same, a ulubiona postać zmienia się tylko jawnie. | The settings of each card are remembered automatically; the favourite character changes only when you choose it. | ekran | róg profilu (katalog i strony kart) |
| `summary.usedList` | Karty z ustawieniami profilu | Cards with this profile’s settings | ekran | róg profilu (katalog i strony kart) |
| `summary.defaultsList` | Karty z ustawieniami domyślnymi | Cards with default settings | ekran | róg profilu (katalog i strony kart) |
| `summary.defaultsCount` | Domyślne ({count}) | Default ({count}) | ekran | róg profilu (katalog i strony kart) |
| `summary.default` | domyślne | default | ekran | róg profilu (katalog i strony kart) |
| `summary.colors` | kolory | colours | ekran | róg profilu (katalog i strony kart) |
| `summary.noLines` | bez linii | no lines | ekran | róg profilu (katalog i strony kart) |
| `summary.digits` | cyfry | numbers | ekran | róg profilu (katalog i strony kart) |
| `summary.shapes` | kształty | shapes | ekran | róg profilu (katalog i strony kart) |
| `summary.numberedBadge` | poz. {level} | level {level} | ekran | róg profilu (katalog i strony kart) |
| `ownImage.change` | Zmień | Change | ekran | róg profilu (katalog i strony kart) |
| `ownImage.tooLarge` | Plik jest większy niż 8 MB. | The file is larger than 8 MB. | ekran | róg profilu (katalog i strony kart) |
| `ownImage.wrongType` | Wybierz plik JPEG, PNG albo WebP. | Choose a JPEG, PNG or WebP file. | ekran | róg profilu (katalog i strony kart) |
| `ownImage.unreadable` | Nie da się otworzyć tego pliku. | This file cannot be opened. | ekran | róg profilu (katalog i strony kart) |
| `ownImage.notKept` | Nie udało się zachować obrazka. | Could not keep the picture. | ekran | róg profilu (katalog i strony kart) |

<!-- prettier-ignore-end -->

## Widok gry (59)

<!-- prettier-ignore-start -->

| Klucz | Polski | Angielski | Gdzie widać | Strona |
| --- | --- | --- | --- | --- |
| `play.open` | Rozwiąż na ekranie | Solve on screen | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.title` | {title} na ekranie | {title} on screen | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.readInstruction` | Przeczytaj polecenie | Read the instruction | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.readWord` | Przeczytaj: {word} | Read: {word} | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.exit` | Wyjdź | Leave | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.leave.title` | Gra trwa. Wyjść? | Game in progress. Leave? | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.leave.description` | Plansza nie zostanie zapisana. | The board will not be saved. | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.leave.stay` | Zostań | Stay | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.newCard` | Nowa karta | New card | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.newBoard` | Nowa plansza | New board | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.check` | Sprawdź | Check | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.eraser` | Gumka | Rubber | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.card` | Karta | Card | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.board` | Plansza | Board | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.wholeBoard` | Cała plansza | Whole board | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.keypad` | Klawiatura cyfr | Number keypad | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.keypad.erase` | Cofnij | Delete | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.keypad.done` | Gotowe | Done | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.keypad.next` | Dalej | Next | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.empty` | puste | empty | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.row` | Rząd {row} | Row {row} | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.gridCell` | Rząd {row}, kolumna {column} | Row {row}, column {column} | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.numberCell` | {value}, rząd {row}, kolumna {column} | {value}, row {row}, column {column} | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.sudokuCell` | Wiersz {row}, kolumna {column}: {value} | Row {row}, column {column}: {value} | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.sudokuCellGiven` | Wiersz {row}, kolumna {column}: {value}, podane | Row {row}, column {column}: {value}, given | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.sequenceField` | Rząd {row}, pole {field}: {value} | Row {row}, box {field}: {value} | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.field` | Pole {number} | Box {number} | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.fieldWithValue` | Pole {number}: {value} | Box {number}: {value} | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.picture` | Obrazek {number} | Picture {number} | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.pictureInRow` | Obrazek {row}.{position} | Picture {row}.{position} | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.shadow` | Cień {number} | Shadow {number} | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.dial` | Tarcza {number} | Clock face {number} | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.previousDial` | Poprzednia tarcza | Previous clock face | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.nextDial` | Następna tarcza | Next clock face | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.digitalClock` | Zegar cyfrowy {number} | Digital clock {number} | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.clockHours` | Tarcza {number}, godzina: {value} | Clock face {number}, hour: {value} | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.clockMinutes` | Tarcza {number}, minuty: {value} | Clock face {number}, minutes: {value} | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.count.row` | Rząd {number}: {value} | Row {number}: {value} | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.count.kind` | Rodzaj {number}: {value} | Kind {number}: {value} | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.count.previousRow` | Poprzedni rząd | Previous row | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.count.nextRow` | Następny rząd | Next row | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.count.dots` | Pole na kropki | Box for the dots | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.sign.less` | Mniejsze niż | Less than | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.sign.equal` | Równe | Equal to | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.sign.greater` | Większe niż | Greater than | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.arrow.right` | Strzałka w prawo | Right arrow | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.arrow.left` | Strzałka w lewo | Left arrow | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.arrow.up` | Strzałka w górę | Up arrow | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `play.arrow.down` | Strzałka w dół | Down arrow | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `shape.circle` | koło | circle | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `shape.square` | kwadrat | square | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `shape.triangle` | trójkąt | triangle | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `shape.star` | gwiazdka | star | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `shape.heart` | serce | heart | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `shape.cross` | krzyżyk | cross | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `shape.arrow` | strzałka | arrow | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `shape.diamond` | romb | diamond | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `shape.moon` | księżyc | moon | ekran | widok gry („Solve on screen”) na kartach na ekranie |
| `shape.drop` | kropla | drop | ekran | widok gry („Solve on screen”) na kartach na ekranie |

<!-- prettier-ignore-end -->

## Opisy kart i zdania pod nagłówkiem (20)

<!-- prettier-ignore-start -->

| Klucz | Polski | Angielski | Gdzie widać | Strona |
| --- | --- | --- | --- | --- |
| `page.home.subtitle` | Wybierz rodzaj karty i wydrukuj ją na kartce A4. | Choose a card and print it. | ekran | `/en/` |
| `card.cienie.description` | Dziecko łączy kreską kolorowy obrazek z jego czarnym cieniem. Na kartce są dwie kolumny: po lewej obrazki, po prawej ich cienie w innej kolejności, przy każdym kropka, a żaden cień nie stoi w rzędzie swojego obrazka. Poziom zmienia liczbę par i to, jak bardzo obrazki są do siebie podobne: od zupełnie różnych rzeczy po warianty jednej rzeczy i jedną rzecz w różnych pozach. Kartę możesz wydrukować albo stuknąć „Rozwiąż na ekranie” i podać dziecku telefon, tablet lub komputer. Dziecko stuka wtedy obrazek, potem jego cień, a między nimi pojawia się kreska; sprawdza kartę przyciskiem ✓, a za dobre rozwiązanie chwali je postać. | The child draws a line from a colourful picture to its black shadow. The sheet has two columns: the pictures on the left and their shadows on the right in a different order, each with a dot, and no shadow stands in the same row as its picture. The level changes the number of pairs and how alike the pictures are: from completely different things to variants of one thing and one thing in different poses. You can print the card or tap ‘Solve on screen’ and hand the child a phone, tablet or computer. The child then taps a picture, then its shadow, and a line appears between them; they check the card with the ✓ button, and the character praises a correct answer. | ekran | `/en/how-it-works` |
| `card.dyktando.description` | Dziecko rysuje po liniach kratki według strzałek i liczb kratek, a na końcu odkrywa obrys obiektu. Na kartce jest pusta kratka z kropką startu i lista poleceń, na przykład „3 →”. Karta nie zdradza, co się narysuje. | The child draws along the lines of the grid following the arrows and the numbers of squares, and at the end discovers the outline of an object. The sheet has an empty grid with a starting dot and a list of instructions, for example ‘3 →’. The card does not give away what the drawing will be. | ekran | `/en/how-it-works` |
| `card.kodowanie.description` | Dziecko zapisuje strzałkami najkrótszą drogę postaci do mety albo idzie za podanymi strzałkami i zakreśla obrazek, na którym kończy się droga, zależnie od trybu. Na kartce jest kratka z szarymi przeszkodami, postać w polu startu, flaga mety i pola na strzałki albo trzy obrazki. Poziom zmienia wielkość kratki, długość drogi i zakręty, a na najwyższym zapis „3 →”. Kartę możesz wydrukować albo stuknąć „Rozwiąż na ekranie” i podać dziecku telefon, tablet lub komputer. Dziecko wstawia wtedy stuknięciem strzałki drogi w pola pod kratką albo stuka obrazek, do którego prowadzą strzałki, sprawdza kartę przyciskiem ✓, a postać idzie po kratce i za dobre rozwiązanie chwali dziecko. | Depending on the mode, the child writes the character’s shortest route to the finish in arrows, or follows the given arrows and circles the picture where the route ends. The sheet has a grid with grey obstacles, the character on the start square, a finish flag and boxes for the arrows or three pictures. The level changes the size of the grid, the length of the route and the turns, and at the top level adds the ‘3 →’ notation. You can print the card or tap ‘Solve on screen’ and hand the child a phone, tablet or computer. The child then taps the arrows of the route into the boxes under the grid or taps the picture the arrows lead to, checks the card with the ✓ button, and the character walks across the grid and praises a correct answer. | ekran | `/en/how-it-works` |
| `card.krzyzowka.description` | Dziecko uzupełnia puste pola krzyżówki, w której działania takie jak „3 + 4 = 7” biegną w prawo albo w dół i krzyżują się we wspólnych liczbach. Na kartce każde pole jest osobną kratką, część liczb jest wpisana, a resztę da się wyliczyć bez zgadywania. Poziom zmienia rodzaj działań, największą liczbę i wielkość krzyżówki. Kartę możesz wydrukować albo stuknąć „Rozwiąż na ekranie” i podać dziecku telefon, tablet lub komputer. Dziecko stuka wtedy puste pole, wpisuje liczbę klawiaturą cyfr, sprawdza kartę przyciskiem ✓, a za dobre rozwiązanie chwali je postać. Na telefonie stuknięcie małego pola przybliża planszę. | The child fills in the empty boxes of a crossword in which sums such as ‘3 + 4 = 7’ run across or down and cross at shared numbers. On the sheet each box is a separate square, some numbers are filled in, and the rest can be worked out without guessing. The level changes the kind of sums, the largest number and the size of the crossword. You can print the card or tap ‘Solve on screen’ and hand the child a phone, tablet or computer. The child then taps an empty box, types the number on the number pad, checks the card with the ✓ button, and the character praises a correct answer. On a phone, tapping a small box zooms in on the board. | ekran | `/en/how-it-works` |
| `card.pieniadze.description` | Dziecko porównuje, w której z dwóch kupek monet i banknotów jest więcej pieniędzy, i wpisuje między nimi „&lt;”, „&gt;” albo „=”. Na kartce jest pięć rzędów po dwie kupki z pustym polem pośrodku, a nominał to liczba na każdej monecie i banknocie. Waluta to złote, euro, dolary albo funty, a poziom zmienia nominały, wielkość sum i to, czy liczba sztuk myli. Kartę możesz wydrukować albo stuknąć „Rozwiąż na ekranie” i podać dziecku telefon, tablet lub komputer. Dziecko stuka wtedy w każdym rzędzie „&lt;”, „&gt;” albo „=”, sprawdza kartę przyciskiem ✓, a za dobre rozwiązanie chwali je postać. | The child works out which of two piles of coins and notes holds more money and writes ‘&lt;’, ‘&gt;’ or ‘=’ between them. The sheet has five rows of two piles with an empty box in the middle, and the value is the number on each coin and note. The currency is pounds, złoty, euros or dollars, and the level changes the coins and notes, how large the totals are and whether the number of pieces is misleading. You can print the card or tap ‘Solve on screen’ and hand the child a phone, tablet or computer. The child then taps ‘&lt;’, ‘&gt;’ or ‘=’ in each row, checks the card with the ✓ button, and the character praises a correct answer. | ekran | `/en/how-it-works` |
| `card.niepasuje.description` | Dziecko zakreśla w każdym rzędzie obrazek, który łamie regułę rzędu: ma inny kształt, rozmiar, liczbę, kolor albo rodzaj obiektu niż reszta. Na kartce jest pięć albo sześć rzędów obrazków w ramkach i w każdym jest jedna odpowiedź. Poziom zmienia liczbę obrazków, rodzaje reguł i to, ile cech mąci; kolory włączasz osobno. Kartę możesz wydrukować albo stuknąć „Rozwiąż na ekranie” i podać dziecku telefon, tablet lub komputer. Dziecko stuka wtedy w każdym rzędzie obrazek, który nie pasuje, sprawdza kartę przyciskiem ✓, a za dobre rozwiązanie chwali je postać. | In each row the child circles the picture that breaks the rule of the row: it has a different shape, size, number, colour or kind of object from the rest. The sheet has five or six rows of pictures in frames, and each row has one answer. The level changes the number of pictures, the kinds of rules and how many features are there to mislead; you switch colours on separately. You can print the card or tap ‘Solve on screen’ and hand the child a phone, tablet or computer. The child then taps the picture that does not fit in each row, checks the card with the ✓ button, and the character praises a correct answer. | ekran | `/en/how-it-works` |
| `card.labirynt.description` | Dziecko prowadzi palcem albo kredką od startu do mety. Na kartce jest labirynt z jedną prawidłową drogą, a znak wybranej postaci stoi przy starcie. Labirynt może być z kwadratów, jak plaster miodu, w kształcie koła lub serca albo z sześcianów; koło, serce i sześciany są od Poziomu 2. Poziom zmienia szerokość alejki i długość drogi. | The child traces a way with a finger or a crayon from the start to the finish. The sheet has a maze with one correct route, and the chosen character stands at the start. The maze can be made of squares, look like a honeycomb, have the shape of a circle or a heart, or be made of cubes; the circle, the heart and the cubes start at Level 2. The level changes the width of the paths and the length of the route. | ekran | `/en/how-it-works` |
| `card.liczby.description` | Dziecko rysuje drogę od startu do mety po sąsiednich kratkach z kolejnymi liczbami, w prawo, w lewo, w górę albo w dół, bez skosów, i omija liczby-pułapki. Na kartce jest kratka cała wypełniona liczbami: start w lewym górnym rogu, meta w prawym dolnym, obie w grubej ramce, a droga jest jedna. Poziom zmienia wielkość kratki, zakres liczb i to, czy liczy się co 1, co 2, czy co 5. Kartę możesz wydrukować albo stuknąć „Rozwiąż na ekranie” i podać dziecku telefon, tablet lub komputer. Dziecko stuka wtedy kolejne kratki od startu albo prowadzi po nich palcem, sprawdza drogę przyciskiem ✓, a za dobre rozwiązanie chwali je postać. | The child draws a route from the start to the finish across neighbouring squares with consecutive numbers, right, left, up or down, never diagonally, and avoids the trap numbers. The sheet has a grid full of numbers: the start in the top left corner and the finish in the bottom right, both in a thick frame, and there is only one route. The level changes the size of the grid, the range of numbers and whether you count in ones, twos or fives. You can print the card or tap ‘Solve on screen’ and hand the child a phone, tablet or computer. The child then taps the squares one after another from the start or traces over them with a finger, checks the route with the ✓ button, and the character praises a correct answer. | ekran | `/en/how-it-works` |
| `card.nonogram.description` | Dziecko zamalowuje kratki według liczb przy wierszach i kolumnach, a po rozwiązaniu odkrywa obrazek. Na kartce jest pusta kratka z liczbami, a na poziomie łatwym znaczki przy wierszach zamiast liczb przy kolumnach. Karta nie zdradza, co się ukryło. | The child colours in squares following the numbers by the rows and columns, and once it is solved discovers a picture. The sheet has an empty grid with numbers, and at the easy level small colour clues by the rows instead of numbers by the columns. The card does not give away what is hidden. | ekran | `/en/how-it-works` |
| `card.odnajmniejszego.description` | Dziecko numeruje obrazki w rzędzie od najmniejszego do największego: wpisuje 1, 2, 3… w pustym polu pod obrazkiem albo rysuje tyle kropek. Na kartce jest kilka rzędów, w każdym ten sam obrazek (ikona, kształt albo rysunek) w trzech, czterech albo pięciu wielkościach w pomieszanej kolejności, stojąca na wspólnej linii. Poziom zmienia liczbę obrazków i rzędów oraz to, jak mało różnią się wielkości; po włączeniu kolorów każdy rząd ma jedną kredkę. Kartę możesz wydrukować albo stuknąć „Rozwiąż na ekranie” i podać dziecku telefon, tablet lub komputer. Dziecko przeciąga wtedy obrazki w rzędzie i wstawia je między inne, aż stoją od najmniejszego, sprawdza kartę przyciskiem ✓, a za dobre rozwiązanie chwali je postać. | The child numbers the pictures in a row from the smallest to the largest: writes 1, 2, 3… in the empty box under each picture or draws that many dots. The sheet has a few rows, each with the same picture (an icon, a shape or a drawing) in three, four or five sizes in a mixed-up order, standing on a shared line. The level changes the number of pictures and rows and how little the sizes differ; with colours switched on, each row has its own crayon colour. You can print the card or tap ‘Solve on screen’ and hand the child a phone, tablet or computer. The child then drags the pictures in a row and drops them between the others until they stand from the smallest, checks the card with the ✓ button, and the character praises a correct answer. | ekran | `/en/how-it-works` |
| `card.policz.description` | Dziecko liczy rozrzucone obrazki i pokazuje, ile ich jest: rysuje tyle samo kropek, zakreśla jedną z trzech liczb albo ją wpisuje. Na kartce są cztery rzędy, każdy z jednym rodzajem obrazka i miejscem na odpowiedź, albo jedno pole z wymieszanymi obrazkami, a pod nim po jednym obrazku każdego rodzaju i puste pole na liczbę. Poziom zmienia, do ilu dziecko liczy i czy rodzaje są wymieszane; „Odpowiedź” wybierasz na poziomach z rzędami, a po włączeniu kolorów obrazki są kolorowe. Kartę możesz wydrukować albo stuknąć „Rozwiąż na ekranie” i podać dziecku telefon, tablet lub komputer. Dziecko stawia wtedy kropki stuknięciem, wybiera jedną z trzech liczb albo wpisuje liczbę klawiaturą cyfr, a policzone obrazki może odhaczać. Kartę sprawdza przyciskiem ✓, a za dobre rozwiązanie chwali je postać. | The child counts scattered pictures and shows how many there are: draws the same number of dots, circles one of three numbers or writes the number. The sheet has four rows, each with one kind of picture and a place for the answer, or one field with mixed pictures and, under it, one picture of each kind with an empty box for the number. The level changes how far the child counts and whether the kinds are mixed; you choose ‘Answer’ on the levels with rows, and with colours switched on the pictures are in colour. You can print the card or tap ‘Solve on screen’ and hand the child a phone, tablet or computer. The child then taps to put in dots, chooses one of three numbers or types the number on a number keypad, and can tap the pictures already counted to mark them. They check the card with the ✓ button and the character praises a correct answer. | ekran | `/en/how-it-works` |
| `card.sklepik.description` | Dziecko łączy kreską cenę każdego towaru z kupką pieniędzy, która jest dokładnie tyle warta. Po lewej stronie kartki są towary z cenami na metkach (cztery albo pięć), a po prawej tyle samo kupek monet i banknotów w innej kolejności, więc każda cena ma jedną kupkę. Waluta to złote, euro, dolary albo funty, a poziom zmienia ceny i to, czy trzeba dodawać: na Poziomie 1 kupka to same jedynki albo jedna sztuka. Po włączeniu kolorów towary i pieniądze są kolorowe. | The child draws a line from the price of each item to the pile of money that is worth exactly that much. On the left there are four or five items with price tags, and on the right the same number of piles of coins and notes in a different order, so each price has one pile. The currency is złoty, euros, dollars or pounds, and the level changes the prices and whether there is adding to do: on Level 1 a pile is ones only or a single coin or note. With colors on, the items and the money are in color. | ekran | `/en/how-it-works` |
| `card.sekwencje.description` | Dziecko dopisuje albo dorysowuje brakujące elementy w kilku ciągach kształtów i liczb. Na kartce jest kilka rzędów pól, w których część jest pusta, a każdy ciąg ma jedną prawidłową odpowiedź. Poziom zmienia długość ciągów i rodzaj reguł. Kartę możesz wydrukować albo stuknąć „Rozwiąż na ekranie” i podać dziecku telefon, tablet lub komputer. Dziecko wstawia wtedy stuknięciem kształty i liczby w puste pola, sprawdza kartę przyciskiem ✓, a za dobre rozwiązanie chwali je postać. | The child writes or draws the missing items in a few sequences of shapes and numbers. The sheet has a few rows of boxes, some of them empty, and each sequence has one correct answer. The level changes the length of the sequences and the kind of rules. You can print the card or tap ‘Solve on screen’ and hand the child a phone, tablet or computer. The child then taps shapes and numbers into the empty boxes, checks the card with the ✓ button, and the character praises a correct answer. | ekran | `/en/how-it-works` |
| `card.kopiuj.description` | Dziecko przerysowuje czarny obrazek z jednej kratki do pustej kratki obok, zamalowując te same kratki. Na kartce są dwie kratki tej samej wielkości: w lewej jest gotowy obrazek, a prawa jest pusta. Poziom zmienia wielkość kratki i bogactwo obrazka, a kategorią wybierasz rodzaj obiektów; karta nie zdradza, co to jest. | The child copies a black picture from one grid onto the empty grid next to it by colouring in the same squares. The sheet has two grids of the same size: the left one holds the finished picture and the right one is empty. The level changes the size of the grid and how detailed the picture is, and the category chooses the kind of objects; the card does not give away what the picture is. | ekran | `/en/how-it-works` |
| `card.sudoku.description` | Dziecko uzupełnia puste pola planszy 4×4, 6×6 albo 9×9 tak, by żaden kształt albo cyfra nie powtórzyły się w wierszu, kolumnie i bloku; przy kształtach pod planszą jest lista figur do użycia, a rozmiar i poziom wybierasz osobno. Kartę możesz wydrukować albo stuknąć „Rozwiąż na ekranie” i podać dziecku telefon, tablet lub komputer. Dziecko wstawia wtedy kształty albo cyfry stuknięciem, sprawdza planszę przyciskiem ✓, a za dobre rozwiązanie chwali je postać. | The child fills in the empty squares of a 4×4, 6×6 or 9×9 board so that no shape or number repeats in a row, column or box; with shapes, a list of the shapes to use is under the board, and you choose the size and the level separately. You can print the card or tap ‘Solve on screen’ and hand the child a phone, tablet or computer. The child then taps shapes or numbers into place, checks the board with the ✓ button, and the character praises a correct answer. | ekran | `/en/how-it-works` |
| `card.symetria.description` | Dziecko dorysowuje drugą połowę obiektu jako odbicie pierwszej. Na kartce jest kratka z osią symetrii, a po jednej jej stronie narysowana połowa rakiety, robota, truskawki albo innego obiektu. Kolory włączasz osobno. | The child draws the second half of an object as a mirror image of the first. The sheet has a grid with a line of symmetry, and on one side of it half of a rocket, a robot, a strawberry or another object is drawn. You switch colours on separately. | ekran | `/en/how-it-works` |
| `card.szlaczki.description` | Dziecko prowadzi ołówek po kropkach albo kontynuuje pokazany wzór. Na kartce są rzędy szlaczków, od czterech do siedmiu zależnie od poziomu. Poziom zmienia tryb, wzory i liczbę rzędów, a na wyższych poziomach włączasz i wyłączasz linie pomocnicze. | The child traces over the dots with a pencil or carries on the pattern shown. The sheet has rows of patterns, from four to seven depending on the level. The level changes the mode, the patterns and the number of rows, and at the higher levels you switch the guide lines on and off. | ekran | `/en/how-it-works` |
| `card.zegar.description` | Dziecko odczytuje godzinę z tarczy ze wskazówkami i wpisuje ją pod zegarem, dorysowuje wskazówki do godziny podanej pod pustą tarczą albo łączy kreską tarczę z zegarem cyfrowym, zależnie od trybu. Na kartce są tarcze z liczbami 1–12: sześć przy odczytywaniu i dorysowywaniu, pięć przy łączeniu. Poziom zmienia minuty, od pełnych godzin po co minutę, a po włączeniu „24 h” pod tarczą stoi pora dnia. W trybach odczytywania i łączenia możesz stuknąć „Rozwiąż na ekranie” i podać dziecku telefon, tablet lub komputer. Przy odczytywaniu dziecko wpisuje godzinę i minuty klawiaturą cyfr, a przy łączeniu stuka tarczę, potem jej zegar cyfrowy, i między nimi pojawia się kreska. Kartę sprawdza przyciskiem ✓, a za dobre rozwiązanie chwali je postać. | Depending on the mode, the child reads the time on a clock face with hands and writes it under the clock, draws the hands for the time given under an empty face, or draws a line from a clock face to a digital clock. The sheet has clock faces with the numbers 1–12: six for reading and drawing, five for matching. The level changes the minutes, from whole hours to every minute, and with ‘24 h’ switched on the time of day stands under the face. In reading and matching modes you can tap ‘Solve on screen’ and hand the child a phone, tablet or computer. When reading, the child types the hour and the minutes on a number keypad; when matching, the child taps a clock face, then its digital clock, and a line appears between them. They check the card with the ✓ button and the character praises a correct answer. | ekran | `/en/how-it-works` |
| `page.cardDescription` | Wygeneruj kartę „{title}” i wydrukuj ją na kartce A4. | Generate the ‘{title}’ card and print it on A4 paper. | ekran | opis stron kart w wynikach wyszukiwarki |

<!-- prettier-ignore-end -->

## „How it works” (26)

<!-- prettier-ignore-start -->

| Klucz | Polski | Angielski | Gdzie widać | Strona |
| --- | --- | --- | --- | --- |
| `howItWorks.pageTitle` | PrintoKids - Jak to działa | PrintoKids - How it works | ekran | `/en/how-it-works` |
| `howItWorks.heading` | Jak to działa | How it works | ekran | `/en/how-it-works` |
| `howItWorks.group.settings` | Ustawienia i zasady | Settings and rules | ekran | `/en/how-it-works` |
| `howItWorks.group.cards` | Karty | Cards | ekran | `/en/how-it-works` |
| `howItWorks.group.goodToKnow` | Dobrze wiedzieć | Good to know | ekran | `/en/how-it-works` |
| `howItWorks.openCard` | Otwórz {title} | Open {title} | ekran | `/en/how-it-works` |
| `howItWorks.onScreen.title` | Karty na ekranie | Cards on screen | ekran | `/en/how-it-works` |
| `howItWorks.onScreen.intro` | Niektóre karty dziecko może rozwiązać na ekranie telefonu, tabletu albo komputera, bez drukowania. Ty wybierasz kartę, poziom i ustawienia, generujesz kartę i stukasz „Rozwiąż na ekranie”, a potem podajesz urządzenie dziecku. Widok gry zajmuje cały ekran i nie ma tekstu do czytania. Wyjdziesz z niego strzałką w lewym górnym rogu albo przyciskiem Wstecz; gdy gra trwa, najpierw zapyta, czy na pewno. | The child can solve some cards on the screen of a phone, tablet or computer, without printing. You choose the card, the level and the settings, generate the card and tap ‘Solve on screen’, then hand the device to the child. The game view fills the whole screen and has no text to read. You leave it with the arrow in the top left corner or the Back button; while a game is in progress, it first asks whether you are sure. | ekran | `/en/how-it-works` |
| `howItWorks.onScreen.play` | Dziecko stuka odpowiedzi, sprawdza kartę przyciskiem ✓, a za dobre rozwiązanie chwali je wybrana postać. Gra niczego nie zapisuje: ani w profilu, ani na urządzeniu, a wydruk karty działa jak zawsze. | The child taps the answers and checks the card with the ✓ button, and the chosen character praises a correct answer. The game saves nothing, neither in the profile nor on the device, and printing the card works as always. | ekran | `/en/how-it-works` |
| `howItWorks.onScreen.speaker` | Jeśli przeglądarka ma polski głos, obok strzałki wyjścia jest przycisk z głośnikiem: stuknięcie czyta na głos polecenie karty, drugie stuknięcie przerywa. Na karcie „Zegar” z godzinami 24 h mały głośnik czyta też porę dnia, na przykład „rano”. Bez polskiego głosu głośników nie ma. | If the browser has an English voice, there is a speaker button next to the exit arrow: one tap reads the card’s instruction aloud, a second tap stops it. On the ‘Clock’ card with 24-hour times, a small speaker also reads the part of the day, for example ‘in the morning’. Without an English voice there are no speaker buttons. | ekran | `/en/how-it-works` |
| `howItWorks.onScreen.cards` | Takie karty mają w katalogu tag „{tag}” na miniaturze, a przełącznik „{switch}” pod chipami nad katalogiem zostawia tylko je; działa razem z wybraną umiejętnością. Dziś to: {titles}. | These cards carry the ‘{tag}’ tag on their thumbnail in the catalogue, and the ‘{switch}’ switch under the chips above the catalogue shows only them; it works together with the chosen skill. Today they are: {titles}. | ekran | `/en/how-it-works` |
| `howItWorks.character.title` | Postać i własny obrazek | Character and your own picture | ekran | `/en/how-it-works` |
| `howItWorks.character.onCards` | Na labiryncie postać stoi przy starcie. Na pozostałych kartach stoi przy zdaniu polecenia i „mówi” je w dymku. Postać jest ozdobą: nie zmienia zadania, odpowiedzi ani trudności i drukuje się w kolorze. | On the maze the character stands at the start. On the other cards it stands next to the instruction and ‘says’ it in a speech bubble. The character is a decoration: it does not change the task, the answer or the difficulty, and it prints in colour. | ekran | `/en/how-it-works` |
| `howItWorks.character.ownImage` | Zamiast postaci z katalogu możesz wybrać „Własny obrazek” na liście postaci: przy pasku „Postać” na karcie, przy tworzeniu profilu i przy ulubionej postaci. Wskaż plik z urządzenia, np. zdjęcie dziecka albo jego rysunek (JPEG, PNG, WebP albo HEIC, do 8 MB). Obrazek zostaje w przeglądarce i nie jest wysyłany na serwer. Może być też ulubioną postacią profilu. | Instead of a character from the catalogue you can choose ‘Your own picture’ in the character list: in the ‘Character’ choice on a card’s bar, when you create a profile and for the favourite character. Pick a file from your device, for example a photo of the child or one of their drawings (JPEG, PNG, WebP or HEIC, up to 8 MB). The picture stays in the browser and is not sent to a server. It can also be the profile’s favourite character. | ekran | `/en/how-it-works` |
| `howItWorks.levels.title` | Poziomy | Levels | ekran | `/en/how-it-works` |
| `howItWorks.levels.rules` | Poziom wybierasz na pasku każdej karty. Karta ma albo poziomy łatwy, średni i trudny, albo numery (Poziom 1, 2, 3…). Przy każdym poziomie jest krótki opis tego, co się zmienia. Poziomy nie oceniają dziecka, a numery i nazwy nie są porównywalne między kartami. Tylko na kartach „Labirynt”, „Symetria”, „Sekwencje” i „Dyktando graficzne” widać typowy wiek jako wskazówkę na pierwszy wybór. Poziomy każdej karty są w jej wierszu poniżej, w grupie „Karty”. | You choose the level on the bar of each card. A card has either easy, medium and hard levels or numbers (Level 1, 2, 3…). Each level has a short description of what changes. Levels do not grade the child, and the numbers and names cannot be compared between cards. Only the ‘Maze’, ‘Symmetry’, ‘Sequences’ and ‘Graphic dictation’ cards show a typical age, as a hint for your first choice. The levels of each card are in its row below, in the ‘Cards’ group. | ekran | `/en/how-it-works` |
| `howItWorks.profile.title` | Profil dziecka i ulubiona postać | Child profile and favourite character | ekran | `/en/how-it-works` |
| `howItWorks.profile.remembers` | Profil to imię i ulubiona postać. Profil sam zapamiętuje ustawienia każdej karty z paska (poziom, kolory, kategorię i inne), więc przy następnej wizycie pasek jest taki, jak dziecko ostatnio go zostawiło. Każda zmiana zapisuje się od razu, bez przycisku „Zapisz”. Bez profilu urządzenie pamięta ostatnie ustawienia osobno dla każdej karty. Drukowanie nie wymaga profilu. | A profile is a name and a favourite character. The profile remembers the bar settings of each card by itself (level, colours, category and others), so on the next visit the bar is just as the child last left it. Every change is saved straight away, with no ‘Save’ button. Without a profile, the device remembers the last settings separately for each card. Printing does not need a profile. | ekran | `/en/how-it-works` |
| `howItWorks.profile.favorite` | Ulubiona postać zmienia się tylko wtedy, gdy zrobisz to jawnie: w oknie profilu albo wyborem „Ustaw jako ulubioną” pod listą postaci na pasku. Inna postać wybrana na pasku działa tylko do końca wizyty na tej stronie, a przy następnym wejściu wraca ulubiona. | The favourite character only changes when you change it on purpose: in the profile window or with ‘Set as favourite’ under the character list on the bar. A different character chosen on the bar lasts only until the end of your visit to that page, and the favourite comes back next time. | ekran | `/en/how-it-works` |
| `howItWorks.seasons.title` | Pory roku i wydarzenia specjalne | Seasons and special occasions | ekran | `/en/how-it-works` |
| `howItWorks.seasons.windows` | Część postaci i kategorii obiektów jest na listach tylko w swoich dniach, według daty na urządzeniu. Wiosną (od 1 marca do 31 maja) lista postaci ma Bociana, Motyla i Pszczółkę, latem (od 1 czerwca do 31 sierpnia) Biedronkę i Kraba, jesienią (od 1 września do 30 listopada) Jeża, Lisa i Wiewiórkę. Od 1 grudnia do 6 stycznia dochodzą Mikołaj i Renifer, a pasek kategorii na kartach „Symetria”, „Nonogram”, „Dyktando graficzne” i „Skopiuj obrazek” ma kategorię „Boże Narodzenie”. Od 1 grudnia do końca lutego lista ma też Bałwanka, Pingwina i Niedźwiedzia polarnego, a pasek kategorię „Zima”. Od 1 marca do 31 maja pasek ma też kategorię „Wiosna” (pisanka, krokus, stokrotka, ul, tulipan, biedronka, bocian, konewka), a od 1 czerwca do 31 sierpnia kategorię „Lato” (słońce, arbuz, parasol plażowy, rozgwiazda, namiot, krab, żaglówka, wiaderko z łopatką, flaming, a także truskawka, ananas, latarnia morska i rożek z lodami). | Some characters and object categories are on the lists only on their own days, going by the date on the device. In spring (1 March to 31 May) the character list has the Stork, the Butterfly and the Bee, in summer (1 June to 31 August) the Ladybird and the Crab, and in autumn (1 September to 30 November) the Hedgehog, the Fox and the Squirrel. From 1 December to 6 January Father Christmas and the Reindeer join them, and the category bar on the ‘Symmetry’, ‘Nonogram’, ‘Graphic dictation’ and ‘Copy the picture’ cards has the ‘Christmas’ category. From 1 December to the end of February the list also has the Snowman, the Penguin and the Polar bear, and the bar has the ‘Winter’ category. From 1 March to 31 May the bar also has the ‘Spring’ category (Easter egg, crocus, daisy, beehive, tulip, ladybird, stork, watering can), and from 1 June to 31 August the ‘Summer’ category (sun, watermelon, beach umbrella, starfish, tent, crab, sailing boat, bucket and spade, flamingo, as well as strawberry, pineapple, lighthouse and ice-cream cone). | ekran | `/en/how-it-works` |
| `howItWorks.seasons.events` | Wokół wydarzeń specjalnych lista postaci ma jeszcze postacie okazji, od dwóch tygodni przed dniem do dnia po nim: Babcię i Dziadka (Dzień Babci i Dziadka, od 7 do 23 stycznia), Misia i Amorka (Walentynki, od 31 stycznia do 15 lutego), Zajączka i Kurczaczka (Wielkanoc, od 8 marca do 30 kwietnia), Mamę (od 12 do 27 maja), Misia z balonem (Dzień Dziecka, od 18 maja do 2 czerwca), Tatę (od 9 do 24 czerwca), Sowę oraz Chłopca i Dziewczynkę z plecakiem (Pierwszy dzwonek, od 15 sierpnia do 7 września), Duszka, Nietoperza i Pająka na nitce (Dynioween, od 17 października do 1 listopada). Miś jest też na liście od 11 do 26 listopada, na Dzień Pluszowego Misia. | Around special occasions the character list also has characters for the occasion, from two weeks before the day until the day after it: Grandma and Grandpa (Grandparents’ Day, 7 to 23 January), the Teddy bear and Cupid (Valentine’s Day, 31 January to 15 February), the Bunny and the Chick (Easter, 8 March to 30 April), Mum (12 to 27 May), the Teddy bear with a balloon (Children’s Day, 18 May to 2 June), Dad (9 to 24 June), the Owl and the Boy and the Girl with a school bag (back to school, 15 August to 7 September), and the Ghost, the Bat and the Spider on a thread (Halloween, 17 October to 1 November). The Teddy bear is also on the list from 11 to 26 November, for Teddy Bear Day. | ekran | `/en/how-it-works` |
| `howItWorks.seasons.outside` | Poza swoimi dniami postać nie jest na liście, ale zapisana ulubiona albo ostatnio użyta zostaje, a „Wszystkie” przez cały rok losuje z pełnego katalogu obiektów. | Outside its days a character is not on the list, but a saved favourite or the last one used stays, and ‘All’ picks from the full catalogue of objects all year round. | ekran | `/en/how-it-works` |
| `howItWorks.data.title` | Twoje dane | Your data | ekran | `/en/how-it-works` |
| `howItWorks.data.onDevice` | Profile, ustawienia kart i własny obrazek zostają w przeglądarce na tym urządzeniu. Aplikacja nie ma kont i nie wysyła ich na serwer. | Profiles, card settings and your own picture stay in the browser on this device. The app has no accounts and does not send them to a server. | ekran | `/en/how-it-works` |
| `howItWorks.data.speaker` | Głośnik czyta stałe zdanie polecenia głosem przeglądarki. Gdy urządzenie nie ma lokalnego polskiego głosu, przeglądarka może wysłać to zdanie do swojej usługi głosu, a zdanie może zdradzić poziom i tryb karty. Tak samo jest ze słowem pory dnia na karcie „Zegar”. Aplikacja nie przekazuje jej profilu, imienia ani innych ustawień. | The speaker reads the fixed sentence of the instruction in the browser’s voice. When the device has no local English voice, the browser may send that sentence to its voice service, and the sentence may reveal the card’s level and mode. The same goes for the part of the day on the ‘Clock’ card. The app does not pass on the profile, the name or any other settings. | ekran | `/en/how-it-works` |

<!-- prettier-ignore-end -->

## Polskie teksty poza słownikiem (wyjątki)

Przeszukane: `src` bez testów i bez `src/i18n/messages/pl*`. Nie znalazł się żaden tekst dla rodzica do przeniesienia. Zostaje:

| Gdzie                                               | Co i dlaczego                                                                                      |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `src/lib/money/currencies.ts`                       | „zł”: znak waluty, ten sam w obu językach (przycisk paska na obu stronach).                        |
| `src/i18n/messages/en/levels.ts`, `en/pages.ts`     | „złoty”, „zł”: nazwa waluty w angielskim tekście.                                                  |
| `src/lib/clock/engine.ts`                           | Nazwy przypadków `knownBad` (dane testu żywotności) z nazwą trybu („Połącz”).                      |
| `src/lib/clock/play.ts`                             | Komunikat błędu programisty z id trybu („Połącz”).                                                 |
| `src/lib/odd-one-out/icons.ts`, `pictures.ts`       | Wewnętrzne nazwy ikon i kategorii rysunków; widok nazywa obrazek numerem („Picture 1.1”).          |
| `src/lib/pattern-lines/patterns.ts`                 | Wewnętrzne nazwy wzorów szlaczków.                                                                 |
| `src/lib/shadows/families.ts`, `shadows/pictures/*` | Wewnętrzne nazwy rodzin, póz i części rysunków; widok nazywa je numerem („Picture 1”, „Shadow 1”). |
| Komentarze w całym `src`                            | Cytują polskie napisy i pojęcia domeny.                                                            |
