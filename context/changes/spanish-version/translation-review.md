# Przegląd tłumaczenia na hiszpański (S-74, GitHub 702)

Plik buduje `node --experimental-strip-types scripts/translation-review.mjs --language=es`. Nie poprawiaj go ręcznie: poprawki wchodzą do `src/i18n/messages/es/*.ts`, a arkusz buduje się od nowa.

Tekstów: **452** (słownik aplikacji 406, słownik stron 46). Czyta głośnik: 17. Drukuje się na kartce: 37.

Strony otwieraj lokalnie albo na stagingu; na produkcji hiszpański jeszcze nie działa. Nawiasy `{…}` to miejsca na imię, liczbę albo nazwę. Formy „one” / „other” to liczba pojedyncza i mnoga.

## Zdania, które czyta głośnik (17)

<!-- prettier-ignore-start -->

| Klucz | Polski | Angielski | Hiszpański | Gdzie widać | Strona |
| --- | --- | --- | --- | --- | --- |
| `speech.pieniadze.instruction` | Gdzie jest więcej pieniędzy? Wstaw znak: większe, mniejsze albo równe. | Where is there more money? Put in a sign: greater than, less than or equal to. | ¿Dónde hay más dinero? Pon el signo: mayor, menor o igual. | głośnik | `/es/money` → „Resolver en pantalla” |
| `speech.niepasuje.instruction` | Wybierz element, który nie pasuje do innych w rzędzie. | Choose the odd one out in each row. | Elige el intruso de cada fila. | głośnik | `/es/odd-one-out` → „Resolver en pantalla” |
| `speech.odnajmniejszego.instruction` | Ułóż obrazki od najmniejszego. Przeciągnij je palcem. | Put the pictures in order from the smallest. Drag them with your finger. | Ordena los dibujos de menor a mayor. Arrástralos con el dedo. | głośnik | `/es/size-order` → „Resolver en pantalla” |
| `speech.liczby.byOne.instruction` | Prowadź palcem po liczbach: jeden, dwa, trzy i dalej, od startu do mety. | Move your finger along the numbers: one, two, three and so on, from start to finish. | Pasa el dedo por los números: uno, dos, tres, y así desde el inicio hasta la meta. | głośnik | `/es/number-maze` → „Resolver en pantalla” |
| `speech.liczby.byTwo.instruction` | Licz co dwa: dwa, cztery, sześć i dalej, od startu do mety. | Count in twos: two, four, six and so on, from start to finish. | Cuenta de dos en dos: dos, cuatro, seis, y así desde el inicio hasta la meta. | głośnik | `/es/number-maze` → „Resolver en pantalla” |
| `speech.liczby.byFive.instruction` | Licz co pięć: pięć, dziesięć, piętnaście i dalej, od startu do mety. | Count in fives: five, ten, fifteen and so on, from start to finish. | Cuenta de cinco en cinco: cinco, diez, quince, y así desde el inicio hasta la meta. | głośnik | `/es/number-maze` → „Resolver en pantalla” |
| `speech.kodowanie.wykonaj.instruction` | Poprowadź drogę zgodnie ze strzałkami. | Trace the route that the arrows show. | Traza el camino que indican las flechas. | głośnik | `/es/coding` → „Resolver en pantalla” |
| `speech.policz.kropki.instruction` | Postaw tyle kropek, ile jest obrazków. | Count the pictures. Put in the same number of dots. | Cuenta los dibujos. Pon el mismo número de puntos. | głośnik | `/es/count` → „Resolver en pantalla” |
| `speech.policz.zakresl.instruction` | Wybierz, ile jest obrazków. | Count the pictures. Choose how many there are. | Cuenta los dibujos. Elige cuántos hay. | głośnik | `/es/count` → „Resolver en pantalla” |
| `sheet.sekwencje.instruction` | Co pasuje w puste pole? Uzupełnij. | What goes in the empty box? Fill it in. | ¿Qué va en la casilla vacía? Complétala. | druk, głośnik | `/es/sequences` |
| `sheet.sudoku.instruction` | Uzupełnij puste pola. Nic się nie powtarza w rzędzie, kolumnie i bloku. | Fill in the empty squares. No repeats in any row, column or box. | Completa las casillas vacías. No repitas nada en filas, columnas ni bloques. | druk, głośnik | `/es/sudoku` |
| `sheet.krzyzowka.instruction` | Uzupełnij krzyżówkę. Działania czytaj w prawo i w dół. | Fill in the crossword. Read the sums across and down. | Completa las cuentas en horizontal y en vertical. | druk, głośnik | `/es/math-crossword` |
| `sheet.cienie.instruction` | Połącz każdy obrazek z jego cieniem. | Match each picture to its shadow. | Une cada dibujo con su sombra. | druk, głośnik | `/es/shadows` |
| `sheet.zegar.odczytaj.instruction` | Która godzina? Wpisz pod zegarem. | What time is it? Write it under the clock. | ¿Qué hora es? Escríbela debajo del reloj. | druk, głośnik | `/es/clock` |
| `sheet.zegar.polacz.instruction` | Połącz zegar z tą samą godziną. | Match each clock to its time. | Une cada reloj con su hora. | druk, głośnik | `/es/clock` |
| `sheet.kodowanie.zapisz.instruction` | Zapisz strzałkami najkrótszą drogę do mety. Jedna strzałka to jeden krok. | Use arrows to show the shortest way to the finish. One arrow is one step. | Busca el camino más corto a la meta. Escribe una flecha por cada paso. | druk, głośnik | `/es/coding` |
| `sheet.kodowanie.zapisz.instructionGrouped` | Zapisz najkrótszą drogę do mety. Liczba kratek i strzałka. | Write the shortest way to the finish. Write a number and an arrow for each step. | Escribe el camino más corto a la meta. Pon el número de casillas y la flecha. | druk, głośnik | `/es/coding` |

<!-- prettier-ignore-end -->

## Teksty drukowane na kartce (37)

Zdania z „głośnik” w kolumnie „Gdzie widać” są też w tabeli wyżej. Limit liczy się dla najwęższego dymka i najszerszej czcionki.

<!-- prettier-ignore-start -->

| Klucz | Polski | Angielski | Hiszpański | Gdzie widać | Strona | Limit |
| --- | --- | --- | --- | --- | --- | --- |
| `sheet.label.start` | Start | Start | Inicio | druk, ekran | `/es/maze`, `/es/number-maze`, `/es/coding` | do 6 znaków |
| `sheet.label.finish` | Meta | Finish | Meta | druk, ekran | `/es/maze`, `/es/number-maze`, `/es/coding` | do 6 znaków |
| `sheet.symetria.instruction` | Dorysuj drugą połowę tak, jak w lustrze. | Draw the other half, as in a mirror. | Dibuja la otra mitad, como en un espejo. | druk | `/es/symmetry` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.sekwencje.instruction` | Co pasuje w puste pole? Uzupełnij. | What goes in the empty box? Fill it in. | ¿Qué va en la casilla vacía? Complétala. | druk, głośnik | `/es/sequences` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.sudoku.instruction` | Uzupełnij puste pola. Nic się nie powtarza w rzędzie, kolumnie i bloku. | Fill in the empty squares. No repeats in any row, column or box. | Completa las casillas vacías. No repitas nada en filas, columnas ni bloques. | druk, głośnik | `/es/sudoku` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.sudoku.use` | Użyj: | Use: | Usa: | druk | `/es/sudoku` | do 5 znaków |
| `sheet.nonogram.instruction` | Zamaluj kratki według liczb. Co się ukryło? | Colour the squares by the numbers. What’s hidden? | Colorea según los números. ¿Qué se esconde? | druk | `/es/nonogram` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.nonogram.latwy.instruction` | Pokoloruj każdy rząd według znaczków. | Colour each row to match the clues. | Colorea cada fila según las pistas. | druk | `/es/nonogram` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.dyktando.instruction` | Rysuj po liniach kratki według strzałek. Zacznij od kropki. | Start at the dot. Follow the arrows along the grid lines. | Empieza en el punto. Dibuja por las líneas siguiendo las flechas. | druk | `/es/dictation` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.pieniadze.instruction` | Gdzie jest więcej pieniędzy? Wskaż &lt;, &gt; lub =. | Where is there more money? Write &lt;, &gt; or =. | ¿Dónde hay más dinero? Escribe &lt;, &gt; o =. | druk | `/es/money` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.niepasuje.instruction` | Który nie pasuje? Zakreśl go. | Which is the odd one out? Circle it. | ¿Cuál es el intruso? Rodéalo. | druk | `/es/odd-one-out` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.kopiuj.instruction` | Przerysuj obrazek na pustą kratkę. | Copy the picture onto the empty grid. | Copia el dibujo en la cuadrícula vacía. | druk | `/es/copy-drawing` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.krzyzowka.instruction` | Uzupełnij krzyżówkę. Działania czytaj w prawo i w dół. | Fill in the crossword. Read the sums across and down. | Completa las cuentas en horizontal y en vertical. | druk, głośnik | `/es/math-crossword` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.odnajmniejszego.instruction` | Ponumeruj od najmniejszego. Cyfrą albo kropkami. | Number them from the smallest. Use numbers or dots. | Numera de menor a mayor. Usa números o puntos. | druk | `/es/size-order` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.cienie.instruction` | Połącz każdy obrazek z jego cieniem. | Match each picture to its shadow. | Une cada dibujo con su sombra. | druk, głośnik | `/es/shadows` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.szlaczki.dots.instruction` | Prowadź ołówek po kropkach. | Trace the dots with a pencil. | Repasa los puntos con el lápiz. | druk | `/es/patterns` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.szlaczki.dotsThenFree.instruction` | Poprowadź po kropkach, potem rysuj dalej sam. | Trace the dots, then carry on by yourself. | Repasa los puntos y luego sigue sin ayuda. | druk | `/es/patterns` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.szlaczki.line.instruction` | Dokończ szlaczek do końca linii. | Continue the pattern to the end of the line. | Continúa la cenefa hasta el final de la línea. | druk | `/es/patterns` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.liczby.byOne.instruction` | Idź po liczbach 1, 2, 3… od startu do mety. | Follow the numbers 1, 2, 3… from start to finish. | Sigue los números 1, 2, 3… del inicio a la meta. | druk | `/es/number-maze` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.liczby.byTwo.instruction` | Licz co 2: 2, 4, 6… od startu do mety. | Count in 2s: 2, 4, 6… from start to finish. | Cuenta de 2 en 2: 2, 4, 6… del inicio a la meta. | druk | `/es/number-maze` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.liczby.byFive.instruction` | Licz co 5: 5, 10, 15… od startu do mety. | Count in 5s: 5, 10, 15… from start to finish. | Cuenta de 5 en 5: 5, 10, 15… del inicio a la meta. | druk | `/es/number-maze` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.zegar.odczytaj.instruction` | Która godzina? Wpisz pod zegarem. | What time is it? Write it under the clock. | ¿Qué hora es? Escríbela debajo del reloj. | druk, głośnik | `/es/clock` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.zegar.dorysuj.instruction` | Dorysuj wskazówki: krótką i długą. | Draw the short hand and the long hand. | Dibuja las agujas: la corta y la larga. | druk | `/es/clock` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.zegar.polacz.instruction` | Połącz zegar z tą samą godziną. | Match each clock to its time. | Une cada reloj con su hora. | druk, głośnik | `/es/clock` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.zegar.partOfDay.morning` | rano | in the morning | de la mañana | druk, ekran | `/es/clock` | do 13 znaków |
| `sheet.zegar.partOfDay.afternoon` | po południu | in the afternoon | de la tarde | druk, ekran | `/es/clock` | do 13 znaków |
| `sheet.zegar.partOfDay.evening` | wieczorem | in the evening | de la tarde | druk, ekran | `/es/clock` | do 13 znaków |
| `sheet.zegar.partOfDay.night` | w nocy | at night | de la noche | druk, ekran | `/es/clock` | do 13 znaków |
| `sheet.zegar.partOfDay.smallHours` | w nocy | at night | de la madrugada | druk, ekran | `/es/clock` | do 13 znaków |
| `sheet.kodowanie.zapisz.instruction` | Zapisz strzałkami najkrótszą drogę do mety. Jedna strzałka to jeden krok. | Use arrows to show the shortest way to the finish. One arrow is one step. | Busca el camino más corto a la meta. Escribe una flecha por cada paso. | druk, głośnik | `/es/coding` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.kodowanie.zapisz.instructionGrouped` | Zapisz najkrótszą drogę do mety. Liczba kratek i strzałka. | Write the shortest way to the finish. Write a number and an arrow for each step. | Escribe el camino más corto a la meta. Pon el número de casillas y la flecha. | druk, głośnik | `/es/coding` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.kodowanie.wykonaj.instruction` | Idź za strzałkami. Zakreśl, dokąd dojdziesz. | Follow the arrows. Circle where you end up. | Sigue las flechas. Rodea el dibujo al que llegas. | druk | `/es/coding` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.policz.kropki.instruction` | Narysuj tyle kropek, ile jest obrazków. | Count the pictures. Draw the same number of dots. | Cuenta los dibujos. Dibuja el mismo número de puntos. | druk | `/es/count` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.policz.zakresl.instruction` | Zakreśl, ile jest obrazków. | Count the pictures. Circle how many there are. | Cuenta los dibujos. Rodea cuántos hay. | druk | `/es/count` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.policz.wpisz.instruction` | Wpisz, ile jest obrazków. | Count the pictures. Write how many there are. | Cuenta los dibujos. Escribe cuántos hay. | druk | `/es/count` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.policz.wymieszane.instruction` | Wpisz, ile jest obrazków każdego rodzaju. | Count the matching pictures. Write how many there are. | Cuenta los dibujos iguales. Escribe cuántos hay. | druk | `/es/count` | 1 zdanie do 59 znaków albo 2 zdania do 52 |
| `sheet.sklepik.instruction` | Ile zapłacisz? Połącz cenę z potrzebnymi pieniędzmi. | How much do you pay? Match each price to the right money. | ¿Cuánto pagas? Une cada precio con el dinero que necesitas. | druk | `/es/shop` | 1 zdanie do 59 znaków albo 2 zdania do 52 |

<!-- prettier-ignore-end -->

## Stopka i nawigacja (7)

<!-- prettier-ignore-start -->

| Klucz | Polski | Angielski | Hiszpański | Gdzie widać | Strona |
| --- | --- | --- | --- | --- | --- |
| `footer.howItWorks` | Jak to działa | How it works | Cómo funciona | ekran | każda strona (stopka, nawigacja, przełącznik) |
| `footer.feedback` | Podziel się opinią | Share feedback | Danos tu opinión | ekran | każda strona (stopka, nawigacja, przełącznik) |
| `footer.opensInNewTab` | (otwiera się w nowej karcie) | (opens in a new tab) | (se abre en una pestaña nueva) | ekran | każda strona (stopka, nawigacja, przełącznik) |
| `footer.feedbackUrl` | https://forms.gle/cgw7HiNhspN73CPV8 | https://docs.google.com/forms/d/e/1FAIpQLSfifMp9IpuaUKvhFRsGE2_bLOi8MGqYvVZm7wf5YFKcKsITtg/viewform | https://forms.gle/QWviDUk44HSxWSxG9 | ekran | każda strona (stopka, nawigacja, przełącznik) |
| `nav.allCards` | Wszystkie karty | All cards | Todas las fichas | ekran | każda strona (stopka, nawigacja, przełącznik) |
| `language.switchLabel` | Język | Language | Idioma | ekran | każda strona (stopka, nawigacja, przełącznik) |
| `language.switchName` | {code} {name}, zmień język | {code} {name}, change language | {code} {name}, cambiar idioma | ekran | każda strona (stopka, nawigacja, przełącznik) |

<!-- prettier-ignore-end -->

## Katalog (29)

<!-- prettier-ignore-start -->

| Klucz | Polski | Angielski | Hiszpański | Gdzie widać | Strona |
| --- | --- | --- | --- | --- | --- |
| `page.cardTitle` | PrintoKids - {title} | PrintoKids - {title} | PrintoKids - {title} | ekran | tytuł karty przeglądarki na stronach kart |
| `catalog.skillFilter` | Co dziś ćwiczymy? | What shall we practise today? | ¿Qué practicamos hoy? | ekran | `/es/` |
| `catalog.allSkills` | Wszystkie | All | Todas | ekran | `/es/` |
| `catalog.onScreenTag` | Interaktywna | Interactive | Interactiva | ekran | `/es/` |
| `catalog.onScreenSwitch` | Interaktywne karty | Interactive cards | Fichas interactivas | ekran | `/es/` |
| `catalog.cardWithBadge` | {title}, {badge} | {title}, {badge} | {title}, {badge} | ekran | `/es/` |
| `skill.czas-pieniadze` | Czas i pieniądze | Time and money | Tiempo y dinero | ekran | `/es/` |
| `skill.liczby` | Liczby | Numbers | Números | ekran | `/es/` |
| `skill.logika` | Logika | Logic | Lógica | ekran | `/es/` |
| `skill.rysowanie` | Rysowanie | Drawing | Dibujo | ekran | `/es/` |
| `skill.spostrzegawczosc` | Spostrzegawczość | Spotting details | Observación | ekran | `/es/` |
| `card.cienie.title` | Cienie | Shadows | Sombras | ekran | `/es/`, `/es/shadows` |
| `card.dyktando.title` | Dyktando graficzne | Graphic dictation | Dictado gráfico | ekran | `/es/`, `/es/dictation` |
| `card.kodowanie.title` | Kodowanie | Coding | Sigue las flechas | ekran | `/es/`, `/es/coding` |
| `card.krzyzowka.title` | Krzyżówka matematyczna | Maths crossword | Crucigrama matemático | ekran | `/es/`, `/es/math-crossword` |
| `card.pieniadze.title` | Kto ma więcej | Which has more | Dónde hay más dinero | ekran | `/es/`, `/es/money` |
| `card.niepasuje.title` | Który nie pasuje | Odd one out | Busca el intruso | ekran | `/es/`, `/es/odd-one-out` |
| `card.labirynt.title` | Labirynt | Maze | Laberinto | ekran | `/es/`, `/es/maze` |
| `card.liczby.title` | Labirynt liczbowy | Number maze | Laberinto numérico | ekran | `/es/`, `/es/number-maze` |
| `card.nonogram.title` | Nonogram | Nonogram | Nonograma | ekran | `/es/`, `/es/nonogram` |
| `card.odnajmniejszego.title` | Od najmniejszego | Smallest to largest | De menor a mayor | ekran | `/es/`, `/es/size-order` |
| `card.policz.title` | Policz | Counting | Contar | ekran | `/es/`, `/es/count` |
| `card.sklepik.title` | Sklepik | Little Shop | La tiendecita | ekran | `/es/`, `/es/shop` |
| `card.sekwencje.title` | Sekwencje | Sequences | Secuencias | ekran | `/es/`, `/es/sequences` |
| `card.kopiuj.title` | Skopiuj obrazek | Copy the picture | Copia el dibujo | ekran | `/es/`, `/es/copy-drawing` |
| `card.sudoku.title` | Sudoku | Sudoku | Sudoku | ekran | `/es/`, `/es/sudoku` |
| `card.symetria.title` | Symetria | Symmetry | Simetría | ekran | `/es/`, `/es/symmetry` |
| `card.szlaczki.title` | Szlaczki | Pre-writing patterns | Grafomotricidad | ekran | `/es/`, `/es/patterns` |
| `card.zegar.title` | Zegar | Clock | El reloj | ekran | `/es/`, `/es/clock` |

<!-- prettier-ignore-end -->

## Strona karty i pasek (43)

<!-- prettier-ignore-start -->

| Klucz | Polski | Angielski | Hiszpański | Gdzie widać | Strona |
| --- | --- | --- | --- | --- | --- |
| `cardPage.generate` | Generuj | Generate | Generar | ekran | strony kart |
| `cardPage.print` | Drukuj | Print | Imprimir | ekran | strony kart |
| `cardPage.failed` | Nie udało się ułożyć karty. | The card could not be made. | No se ha podido crear la ficha. | ekran | strony kart |
| `cardPage.showSolution` | Pokaż rozwiązanie | Show solution | Mostrar la solución | ekran | strony kart |
| `cardPage.nonogramSimpleSheet` | Nonogram ze znaczkami | Nonogram with colour clues | Nonograma con pistas | ekran | strony kart |
| `reprint.title` | Ta karta była już drukowana | This card has been printed | Esta ficha ya se ha impreso | ekran | strony kart |
| `reprint.description` | Dziecko dostanie to samo zadanie drugi raz. Ułożyć nową kartę? | The child would get the same task again. Make a new card? | El niño recibirá el mismo ejercicio otra vez. ¿Crear una ficha nueva? | ekran | strony kart |
| `reprint.same` | Drukuj tę samą | Print the same one | Imprimir la misma | ekran | strony kart |
| `reprint.new` | Nowa karta | New card | Ficha nueva | ekran | strony kart |
| `dialog.close` | Zamknij | Close | Cerrar | ekran | strony kart |
| `remember.saved` | Zapamiętane dla {name} | Remembered for {name} | Guardado en el perfil de {name} | ekran | strony kart |
| `remember.failed` | Nie udało się zapamiętać ustawień | Could not remember the settings | No se han podido guardar los ajustes | ekran | strony kart |
| `failure.invariant` | Karta nie przeszła sprawdzenia (kod: {code}). To błąd aplikacji. | The card did not pass the check (code: {code}). This is an app error. | La ficha no ha pasado la comprobación (código: {code}). Es un error de la aplicación. | ekran | strony kart |
| `failure.exhaustedLevel` | Nie ma więcej różnych kart na poziomie „{level}”. Zmień ustawienia i spróbuj jeszcze raz. | There are no more different cards at level ‘{level}’. Change the settings and try again. | No hay más fichas distintas para «{level}». Cambia los ajustes e inténtalo de nuevo. | ekran | strony kart |
| `failure.exhaustedCategory` | Nie ma więcej różnych kart w kategorii „{category}” na poziomie „{level}”. Zmień ustawienia i spróbuj jeszcze raz. | There are no more different cards in the ‘{category}’ category at level ‘{level}’. Change the settings and try again. | No hay más fichas distintas en la categoría «{category}» para «{level}». Cambia los ajustes e inténtalo de nuevo. | ekran | strony kart |
| `bar.choiceName` | {label}: {value} | {label}: {value} | {label}: {value} | ekran | pasek na stronach kart |
| `bar.choiceLabel` | {label}: | {label}: | {label}: | ekran | pasek na stronach kart |
| `bar.level` | Poziom | Level | Nivel | ekran | pasek na stronach kart |
| `bar.chooseLevel` | Wybierz poziom | Choose a level | Elegir nivel | ekran | pasek na stronach kart |
| `bar.shape` | Kształt | Shape | Forma | ekran | `/es/maze` |
| `bar.chooseShape` | Wybierz kształt | Choose a shape | Elegir forma | ekran | `/es/maze` |
| `bar.nonogramLevel` | Poziom karty „Nonogram” | ‘Nonogram’ card level | Nivel de «Nonograma» | ekran | `/es/nonogram` |
| `bar.copyDrawingLevel` | Poziom karty „Skopiuj obrazek” | ‘Copy the picture’ card level | Nivel de «Copia el dibujo» | ekran | `/es/copy-drawing` |
| `bar.category` | Kategoria | Category | Categoría | ekran | `/es/symmetry`, `/es/nonogram`, `/es/dictation`, `/es/copy-drawing` |
| `bar.chooseCategory` | Wybierz kategorię | Choose a category | Elegir categoría | ekran | `/es/symmetry`, `/es/nonogram`, `/es/dictation`, `/es/copy-drawing` |
| `bar.mode` | Tryb | Mode | Modo | ekran | `/es/clock`, `/es/coding` |
| `bar.chooseMode` | Wybierz tryb | Choose a mode | Elegir modo | ekran | `/es/clock`, `/es/coding` |
| `bar.size` | Rozmiar | Size | Tamaño | ekran | `/es/sudoku` |
| `bar.chooseSize` | Wybierz rozmiar | Choose a size | Elegir tamaño | ekran | `/es/sudoku` |
| `bar.currency` | Waluta | Currency | Moneda | ekran | `/es/money`, `/es/shop` |
| `bar.colors` | Kolory | Colours | Colores | ekran | pasek na stronach kart |
| `bar.lines` | Linie | Lines | Líneas | ekran | `/es/patterns` |
| `bar.h24` | 24 h | 24 h | 24 h | ekran | `/es/clock` |
| `bar.symbols` | Symbole | Symbols | Símbolos | ekran | `/es/sudoku` |
| `bar.shapes` | Kształty | Shapes | Formas | ekran | `/es/sudoku` |
| `bar.digits` | Cyfry | Numbers | Números | ekran | `/es/sudoku` |
| `bar.character` | Postać | Character | Personaje | ekran | pasek na stronach kart |
| `bar.chooseCharacter` | Wybierz postać | Choose a character | Elegir personaje | ekran | pasek na stronach kart |
| `bar.thisCardOnly` | Tylko na tę kartę | Only for this card | Solo para esta ficha | ekran | pasek na stronach kart |
| `bar.setFavorite` | Ustaw jako ulubioną {name} | Set as favourite for {name} | Poner como favorito de {name} | ekran | pasek na stronach kart |
| `bar.saveProfileFailed` | Nie udało się zapisać profilu | Could not save the profile | No se ha podido guardar el perfil | ekran | pasek na stronach kart |
| `bar.answer` | Odpowiedź | Answer | Respuesta | ekran | pasek na stronach kart |
| `bar.chooseAnswer` | Wybierz odpowiedź | Choose an answer | Elegir respuesta | ekran | pasek na stronach kart |

<!-- prettier-ignore-end -->

## Poziomy, tryby, kategorie, waluty (149)

<!-- prettier-ignore-start -->

| Klucz | Polski | Angielski | Hiszpański | Gdzie widać | Strona |
| --- | --- | --- | --- | --- | --- |
| `level.numbered` | Poziom {n} | Level {n} | Nivel {n} | ekran | pasek „Nivel” na stronach kart |
| `level.easy` | łatwy | easy | fácil | ekran | pasek „Nivel” na stronach kart |
| `level.medium` | średni | medium | medio | ekran | pasek „Nivel” na stronach kart |
| `level.hard` | trudny | hard | difícil | ekran | pasek „Nivel” na stronach kart |
| `age.about3` | zwykle ok. 3 lata | usually around age 3 | normalmente unos 3 años | ekran | pasek „Nivel” na stronach kart |
| `age.about4` | zwykle ok. 4 lata | usually around age 4 | normalmente unos 4 años | ekran | pasek „Nivel” na stronach kart |
| `age.about5` | zwykle ok. 5 lat | usually around age 5 | normalmente unos 5 años | ekran | pasek „Nivel” na stronach kart |
| `age.about6` | zwykle ok. 6 lat | usually around age 6 | normalmente unos 6 años | ekran | pasek „Nivel” na stronach kart |
| `age.about7` | zwykle ok. 7 lat | usually around age 7 | normalmente unos 7 años | ekran | pasek „Nivel” na stronach kart |
| `age.7to8` | zwykle 7–8 lat | usually ages 7–8 | normalmente 7–8 años | ekran | pasek „Nivel” na stronach kart |
| `age.teens` | zwykle nastolatki | usually teenagers | normalmente adolescentes | ekran | pasek „Nivel” na stronach kart |
| `levels.labirynt.lat3` | najszersze alejki, krótka droga | widest paths, short route | los pasillos más anchos, camino corto | ekran | `/es/maze`, `/es/how-it-works` |
| `levels.labirynt.lat4` | szerokie alejki, kręta droga | wide paths, winding route | pasillos anchos, camino con curvas | ekran | `/es/maze`, `/es/how-it-works` |
| `levels.labirynt.lat5` | węższe alejki, dłuższa kręta droga | narrower paths, longer winding route | pasillos más estrechos, camino con curvas más largo | ekran | `/es/maze`, `/es/how-it-works` |
| `levels.labirynt.lat6` | wąskie alejki, długa kręta droga | narrow paths, long winding route | pasillos estrechos, camino largo con curvas | ekran | `/es/maze`, `/es/how-it-works` |
| `levels.labirynt.lat7` | bardzo wąskie alejki, bardzo długa droga | very narrow paths, very long route | pasillos muy estrechos, camino muy largo | ekran | `/es/maze`, `/es/how-it-works` |
| `levels.labirynt.nastolatek` | najwęższe alejki, start i meta w rogach | narrowest paths, start and finish in the corners | los pasillos más estrechos, inicio y meta en las esquinas | ekran | `/es/maze`, `/es/how-it-works` |
| `levels.labirynt.nastolatekShaped` | najwęższe alejki, najdłuższa droga | narrowest paths, longest route | los pasillos más estrechos, el camino más largo | ekran | `/es/maze`, `/es/how-it-works` |
| `mazeShape.kwadraty.label` | Kwadraty | Squares | Cuadrados | ekran | `/es/maze` |
| `mazeShape.kwadraty.description` | prostokątny labirynt z kwadratów | rectangular maze made of squares | laberinto rectangular de cuadrados | ekran | `/es/maze` |
| `mazeShape.plaster.label` | Plaster miodu | Honeycomb | Panal | ekran | `/es/maze` |
| `mazeShape.plaster.description` | pola jak w plastrze miodu | six-sided cells, like a honeycomb | casillas como las de un panal | ekran | `/es/maze` |
| `mazeShape.kolo.label` | Koło | Circle | Círculo | ekran | `/es/maze` |
| `mazeShape.kolo.description` | start na brzegu, meta w środku | start on the edge, finish in the middle | inicio en el borde, meta en el centro | ekran | `/es/maze` |
| `mazeShape.serce.label` | Serce | Heart | Corazón | ekran | `/es/maze` |
| `mazeShape.serce.description` | start we wcięciu u góry, meta w czubku | start in the notch at the top, finish at the tip | inicio en el hueco de arriba, meta en la punta | ekran | `/es/maze` |
| `mazeShape.szesciany.label` | Sześciany | Cubes | Cubos | ekran | `/es/maze` |
| `mazeShape.szesciany.description` | droga po ścianach małych sześcianów | route across the faces of small cubes | camino por las caras de cubos pequeños | ekran | `/es/maze` |
| `mazeShape.duzyszescian.label` | Duży sześcian | Big cube | Cubo grande | ekran | `/es/maze` |
| `mazeShape.duzyszescian.description` | droga po trzech ścianach jednego sześcianu | route across three faces of one cube | camino por tres caras de un cubo | ekran | `/es/maze` |
| `levels.symetria.lat4` | duża kratka, podpowiedź przy osi | large squares, a hint next to the axis | casillas grandes, con ayuda junto al eje | ekran | `/es/symmetry`, `/es/how-it-works` |
| `levels.symetria.lat5` | średnia kratka, bez podpowiedzi | medium squares, no hints | casillas medianas, sin ayuda | ekran | `/es/symmetry`, `/es/how-it-works` |
| `levels.symetria.lat6` | mniejsza kratka, bez podpowiedzi | smaller squares, no hints | casillas más pequeñas, sin ayuda | ekran | `/es/symmetry`, `/es/how-it-works` |
| `levels.symetria.lat7` | mała kratka, bogatsze obiekty | small squares, richer objects | casillas pequeñas, dibujos con más detalles | ekran | `/es/symmetry`, `/es/how-it-works` |
| `levels.sekwencje.lat4` | dwa kształty na zmianę, 1 puste pole | two alternating shapes, 1 empty box | dos formas que se alternan, 1 casilla vacía | ekran | `/es/sequences`, `/es/how-it-works` |
| `levels.sekwencje.lat5` | wzory z kształtów, 1–2 puste pola | shape patterns, 1–2 empty boxes | series de formas, 1–2 casillas vacías | ekran | `/es/sequences`, `/es/how-it-works` |
| `levels.sekwencje.lat6` | dłuższe wzory z kształtów, 2 puste pola | longer shape patterns, 2 empty boxes | series de formas más largas, 2 casillas vacías | ekran | `/es/sequences`, `/es/how-it-works` |
| `levels.sekwencje.lat7` | kształt z liczbą, liczby w dół, dłuższe wzory; 2–3 puste pola | shape with number, numbers counting down, longer patterns; 2–3 empty boxes | forma con número, números hacia atrás, series más largas; 2–3 casillas vacías | ekran | `/es/sequences`, `/es/how-it-works` |
| `levels.sudoku.single` | jeden poziom | one level | un solo nivel | ekran | `/es/sudoku`, `/es/how-it-works` |
| `levels.sudoku.singleDescription` | w każdym wierszu brakuje jednego pola | one square is missing in every row | en cada fila falta una casilla | ekran | `/es/sudoku`, `/es/how-it-works` |
| `levels.sudoku.blanks` | one: {count} puste pole z {total} / few: {count} puste pola z {total} / many: {count} pustych pól z {total} / other: {count} pustego pola z {total} | one: {count} empty square out of {total} / other: {count} empty squares out of {total} | one: {count} casilla vacía de {total} / many: {count} de casillas vacías de {total} / other: {count} casillas vacías de {total} | ekran | `/es/sudoku`, `/es/how-it-works` |
| `levels.nonogram.latwy` | znaczki przy wierszach, duża kratka | colour clues next to the rows, large squares | pistas junto a las filas, casillas grandes | ekran | `/es/nonogram`, `/es/how-it-works` |
| `levels.nonogram.sredni` | liczby przy wierszach i kolumnach | numbers next to the rows and columns | números junto a las filas y las columnas | ekran | `/es/nonogram`, `/es/how-it-works` |
| `levels.nonogram.trudny` | liczby, gęsta kratka, bogatszy obrazek | numbers, dense grid, richer picture | números, casillas pequeñas, dibujo con más detalles | ekran | `/es/nonogram`, `/es/how-it-works` |
| `levels.dyktando.lat5` | duża kratka, prosty obiekt | large squares, simple object | casillas grandes, dibujo sencillo | ekran | `/es/dictation`, `/es/how-it-works` |
| `levels.dyktando.lat6` | mniejsza kratka, więcej poleceń | smaller squares, more instructions | casillas más pequeñas, más instrucciones | ekran | `/es/dictation`, `/es/how-it-works` |
| `levels.dyktando.lat7` | mała kratka, bogaty obiekt, najwięcej poleceń | small squares, rich object, most instructions | casillas pequeñas, dibujo con muchos detalles, el mayor número de instrucciones | ekran | `/es/dictation`, `/es/how-it-works` |
| `levels.kopiuj.latwy` | duża kratka, prosty obrazek | large squares, simple picture | casillas grandes, dibujo sencillo | ekran | `/es/copy-drawing`, `/es/how-it-works` |
| `levels.kopiuj.sredni` | mniejsza kratka, więcej szczegółów | smaller squares, more detail | casillas más pequeñas, más detalles | ekran | `/es/copy-drawing`, `/es/how-it-works` |
| `levels.kopiuj.trudny` | drobna kratka, bogaty obrazek | tiny squares, rich picture | casillas muy pequeñas, dibujo con muchos detalles | ekran | `/es/copy-drawing`, `/es/how-it-works` |
| `money.value.pln` | {value} | {value} | {value} | ekran | `/es/money`, `/es/shop`, `/es/how-it-works` |
| `money.value.eur` | {value} | €{value} | {value} | ekran | `/es/money`, `/es/shop`, `/es/how-it-works` |
| `money.value.usd` | {value} | ${value} | {value} | ekran | `/es/money`, `/es/shop`, `/es/how-it-works` |
| `money.value.gbp` | {value} | £{value} | {value} | ekran | `/es/money`, `/es/shop`, `/es/how-it-works` |
| `money.list.pln` | {values} zł | {values} zł | {values} zł | ekran | `/es/money`, `/es/shop`, `/es/how-it-works` |
| `money.list.eur` | {values} € | {values} | {values} € | ekran | `/es/money`, `/es/shop`, `/es/how-it-works` |
| `money.list.usd` | {values} $ | {values} | {values} $ | ekran | `/es/money`, `/es/shop`, `/es/how-it-works` |
| `money.list.gbp` | {values} £ | {values} | {values} £ | ekran | `/es/money`, `/es/shop`, `/es/how-it-works` |
| `money.coin.one` | moneta {values} | {values} coin | moneda de {values} | ekran | `/es/money`, `/es/shop`, `/es/how-it-works` |
| `money.coin.many` | monety {values} | {values} coins | monedas de {values} | ekran | `/es/money`, `/es/shop`, `/es/how-it-works` |
| `money.note.one` | banknot {values} | {values} note | billete de {values} | ekran | `/es/money`, `/es/shop`, `/es/how-it-works` |
| `money.note.many` | banknoty {values} | {values} notes | billetes de {values} | ekran | `/es/money`, `/es/shop`, `/es/how-it-works` |
| `money.level.latwy` | {pieces}, małe kupki, liczba sztuk nie myli | {pieces}, small piles, more pieces never means less money | {pieces}, montones pequeños, la cantidad de piezas no engaña | ekran | `/es/money`, `/es/shop`, `/es/how-it-works` |
| `money.level.sredni` | {pieces}, liczba sztuk czasem myli | {pieces}, more pieces sometimes means less money | {pieces}, la cantidad de piezas a veces engaña | ekran | `/es/money`, `/es/shop`, `/es/how-it-works` |
| `money.level.trudnyCoinsAndNotes` | monety i banknoty do {amount}, liczba sztuk często myli | coins and notes up to {amount}, more pieces often means less money | monedas y billetes de hasta {amount}, la cantidad de piezas engaña a menudo | ekran | `/es/money`, `/es/shop`, `/es/how-it-works` |
| `money.level.trudnyNotes` | banknoty do {amount}, liczba sztuk często myli | notes up to {amount}, more pieces often means less money | billetes de hasta {amount}, la cantidad de piezas engaña a menudo | ekran | `/es/money`, `/es/shop`, `/es/how-it-works` |
| `currency.pln.name` | złote | złoty | eslotis | ekran | `/es/money`, `/es/shop`, `/es/how-it-works` |
| `currency.pln.heading` | Złote | Złoty | Eslotis | ekran | `/es/money`, `/es/shop`, `/es/how-it-works` |
| `currency.pln.description` | monety i banknoty w złotych | coins and notes in złoty | monedas y billetes en eslotis | ekran | `/es/money`, `/es/shop`, `/es/how-it-works` |
| `currency.eur.name` | euro | euros | euros | ekran | `/es/money`, `/es/shop`, `/es/how-it-works` |
| `currency.eur.heading` | Euro | Euros | Euros | ekran | `/es/money`, `/es/shop`, `/es/how-it-works` |
| `currency.eur.description` | monety i banknoty w euro | coins and notes in euros | monedas y billetes en euros | ekran | `/es/money`, `/es/shop`, `/es/how-it-works` |
| `currency.usd.name` | dolary | dollars | dólares | ekran | `/es/money`, `/es/shop`, `/es/how-it-works` |
| `currency.usd.heading` | Dolary | Dollars | Dólares | ekran | `/es/money`, `/es/shop`, `/es/how-it-works` |
| `currency.usd.description` | banknoty w dolarach | notes in dollars | billetes en dólares | ekran | `/es/money`, `/es/shop`, `/es/how-it-works` |
| `currency.gbp.name` | funty | pounds | libras | ekran | `/es/money`, `/es/shop`, `/es/how-it-works` |
| `currency.gbp.heading` | Funty | Pounds | Libras | ekran | `/es/money`, `/es/shop`, `/es/how-it-works` |
| `currency.gbp.description` | monety i banknoty w funtach | coins and notes in pounds | monedas y billetes en libras | ekran | `/es/money`, `/es/shop`, `/es/how-it-works` |
| `levels.krzyzowka.poziom1` | dodawanie do 10 | addition up to 10 | sumas hasta 10 | ekran | `/es/math-crossword`, `/es/how-it-works` |
| `levels.krzyzowka.poziom2` | dodawanie i odejmowanie do 10 | addition and subtraction up to 10 | sumas y restas hasta 10 | ekran | `/es/math-crossword`, `/es/how-it-works` |
| `levels.krzyzowka.poziom3` | dodawanie i odejmowanie do 20 | addition and subtraction up to 20 | sumas y restas hasta 20 | ekran | `/es/math-crossword`, `/es/how-it-works` |
| `levels.krzyzowka.poziom4` | dodawanie i odejmowanie do 100 | addition and subtraction up to 100 | sumas y restas hasta 100 | ekran | `/es/math-crossword`, `/es/how-it-works` |
| `levels.krzyzowka.poziom5` | mnożenie do 30 | multiplication up to 30 | multiplicaciones hasta 30 | ekran | `/es/math-crossword`, `/es/how-it-works` |
| `levels.krzyzowka.poziom6` | mnożenie i dzielenie do 50 | multiplication and division up to 50 | multiplicaciones y divisiones hasta 50 | ekran | `/es/math-crossword`, `/es/how-it-works` |
| `levels.krzyzowka.poziom7` | wszystkie cztery działania do 100 | all four operations up to 100 | las cuatro operaciones hasta 100 | ekran | `/es/math-crossword`, `/es/how-it-works` |
| `levels.zegar.poziom1` | pełne godziny | whole hours | horas en punto | ekran | `/es/clock`, `/es/how-it-works` |
| `levels.zegar.poziom2` | pełne godziny i wpół do | whole hours and half past | horas en punto y medias | ekran | `/es/clock`, `/es/how-it-works` |
| `levels.zegar.poziom3` | kwadranse | quarter hours | cuartos de hora | ekran | `/es/clock`, `/es/how-it-works` |
| `levels.zegar.poziom4` | co 5 minut | every 5 minutes | de 5 en 5 minutos | ekran | `/es/clock`, `/es/how-it-works` |
| `levels.zegar.poziom5` | co minutę | every minute | minuto a minuto | ekran | `/es/clock`, `/es/how-it-works` |
| `mode.zegar.odczytaj.name` | Odczytaj | Read | Leer | ekran | `/es/clock` |
| `mode.zegar.odczytaj.description` | dziecko wpisuje godzinę | the child writes the time | se escribe la hora | ekran | `/es/clock` |
| `mode.zegar.dorysuj.name` | Dorysuj | Draw | Dibujar | ekran | `/es/clock` |
| `mode.zegar.dorysuj.description` | dziecko rysuje wskazówki | the child draws the hands | se dibujan las agujas | ekran | `/es/clock` |
| `mode.zegar.polacz.name` | Połącz | Match | Unir | ekran | `/es/clock` |
| `mode.zegar.polacz.description` | dziecko łączy zegar z godziną | the child matches a clock to a time | se une cada reloj con su hora | ekran | `/es/clock` |
| `levels.kodowanie.poziom1` | kratka 5×5, krótka droga | 5×5 grid, short route | cuadrícula de 5×5, camino corto | ekran | `/es/coding`, `/es/how-it-works` |
| `levels.kodowanie.poziom2` | kratka 6×6, dłuższa droga | 6×6 grid, longer route | cuadrícula de 6×6, camino más largo | ekran | `/es/coding`, `/es/how-it-works` |
| `levels.kodowanie.poziom3` | kratka 8×8, więcej zakrętów | 8×8 grid, more turns | cuadrícula de 8×8, más giros | ekran | `/es/coding`, `/es/how-it-works` |
| `levels.kodowanie.poziom4` | kratka 10×10, zapis „3 →” | 10×10 grid, ‘3 →’ notation | cuadrícula de 10×10, se escribe «3 →» | ekran | `/es/coding`, `/es/how-it-works` |
| `mode.kodowanie.zapisz.name` | Zapisz | Write | Escribir | ekran | `/es/coding` |
| `mode.kodowanie.zapisz.description` | dziecko zapisuje drogę | the child writes down the route | se escribe el camino | ekran | `/es/coding` |
| `mode.kodowanie.wykonaj.name` | Wykonaj | Follow | Seguir | ekran | `/es/coding` |
| `mode.kodowanie.wykonaj.description` | dziecko idzie za strzałkami | the child follows the arrows | se siguen las flechas | ekran | `/es/coding` |
| `levels.odnajmniejszego.latwy` | 3 obrazki, wyraźne różnice | 3 pictures, clear differences | 3 dibujos, diferencias claras | ekran | `/es/size-order`, `/es/how-it-works` |
| `levels.odnajmniejszego.sredni` | 4 obrazki, mniejsze różnice | 4 pictures, smaller differences | 4 dibujos, diferencias menores | ekran | `/es/size-order`, `/es/how-it-works` |
| `levels.odnajmniejszego.trudny` | 5 obrazków, małe różnice | 5 pictures, small differences | 5 dibujos, diferencias pequeñas | ekran | `/es/size-order`, `/es/how-it-works` |
| `levels.liczby.poziom1` | liczby do 15, duża kratka | numbers up to 15, large squares | números hasta 15, casillas grandes | ekran | `/es/number-maze`, `/es/how-it-works` |
| `levels.liczby.poziom2` | liczby do 20 | numbers up to 20 | números hasta 20 | ekran | `/es/number-maze`, `/es/how-it-works` |
| `levels.liczby.poziom3` | liczby do 30 | numbers up to 30 | números hasta 30 | ekran | `/es/number-maze`, `/es/how-it-works` |
| `levels.liczby.poziom4` | liczby do 50, mniejsza kratka | numbers up to 50, smaller squares | números hasta 50, casillas más pequeñas | ekran | `/es/number-maze`, `/es/how-it-works` |
| `levels.liczby.poziom5` | liczenie co 2 do 60 | counting in twos up to 60 | contar de 2 en 2 hasta 60 | ekran | `/es/number-maze`, `/es/how-it-works` |
| `levels.liczby.poziom6` | liczenie co 5 do 200 | counting in fives up to 200 | contar de 5 en 5 hasta 200 | ekran | `/es/number-maze`, `/es/how-it-works` |
| `levels.niepasuje.latwy` | 4 obrazki, kształt albo rozmiar, reszta jednakowa | 4 pictures, shape or size, everything else the same | 4 dibujos, forma o tamaño, el resto igual | ekran | `/es/odd-one-out`, `/es/how-it-works` |
| `levels.niepasuje.sredni` | 5 obrazków, także liczba i kolor, jedna cecha myli | 5 pictures, also number and colour, one difference is there to trick you | 5 dibujos, también cantidad y color, una característica despista | ekran | `/es/odd-one-out`, `/es/how-it-works` |
| `levels.niepasuje.trudny` | 6 obrazków, także rodzaj obiektu, dwie cechy mylą | 6 pictures, also kind of object, two differences are there to trick you | 6 dibujos, también tipo de objeto, dos características despistan | ekran | `/es/odd-one-out`, `/es/how-it-works` |
| `levels.szlaczki.poziom1` | po kropkach, proste wzory, 4 rzędy | tracing the dots, simple patterns, 4 rows | repasar puntos, cenefas sencillas, 4 filas | ekran | `/es/patterns`, `/es/how-it-works` |
| `levels.szlaczki.poziom2` | po kropkach, więcej wzorów, 5 rzędów | tracing the dots, more patterns, 5 rows | repasar puntos, más cenefas, 5 filas | ekran | `/es/patterns`, `/es/how-it-works` |
| `levels.szlaczki.poziom3` | dwa powtórzenia po kropkach, dalej sam, 6 rzędów | two repeats to trace, then on your own, 6 rows | dos repeticiones con puntos y luego sin ayuda, 6 filas | ekran | `/es/patterns`, `/es/how-it-works` |
| `levels.szlaczki.poziom4` | dokończ wzór linią w liniaturze, 7 rzędów | finish the pattern with a line on ruled lines, 7 rows | continuar la cenefa entre las líneas de la pauta, 7 filas | ekran | `/es/patterns`, `/es/how-it-works` |
| `levels.cienie.latwy` | 4 pary, różne rzeczy | 4 pairs, different things | 4 parejas, cosas distintas | ekran | `/es/shadows`, `/es/how-it-works` |
| `levels.cienie.sredni` | 5 par, wyraźnie różne cienie | 5 pairs, clearly different shadows | 5 parejas, sombras claramente distintas | ekran | `/es/shadows`, `/es/how-it-works` |
| `levels.cienie.trudny` | 6 par, podobne cienie | 6 pairs, similar shadows | 6 parejas, sombras parecidas | ekran | `/es/shadows`, `/es/how-it-works` |
| `levels.cienie.pozy` | 6 par, bardzo podobne cienie | 6 pairs, very similar shadows | 6 parejas, sombras muy parecidas | ekran | `/es/shadows`, `/es/how-it-works` |
| `category.wszystkie` | Wszystkie | All | Todas | ekran | pasek „Categoría”: `/es/symmetry`, `/es/nonogram`, `/es/dictation`, `/es/copy-drawing` |
| `category.zwierzeta` | Zwierzęta | Animals | Animales | ekran | pasek „Categoría”: `/es/symmetry`, `/es/nonogram`, `/es/dictation`, `/es/copy-drawing` |
| `category.jedzenie` | Jedzenie | Food | Comida | ekran | pasek „Categoría”: `/es/symmetry`, `/es/nonogram`, `/es/dictation`, `/es/copy-drawing` |
| `category.przyroda` | Przyroda | Nature | Naturaleza | ekran | pasek „Categoría”: `/es/symmetry`, `/es/nonogram`, `/es/dictation`, `/es/copy-drawing` |
| `category.kosmos` | Kosmos i maszyny | Space and machines | Espacio y máquinas | ekran | pasek „Categoría”: `/es/symmetry`, `/es/nonogram`, `/es/dictation`, `/es/copy-drawing` |
| `category.budowle` | Domy i budowle | Houses and buildings | Casas y edificios | ekran | pasek „Categoría”: `/es/symmetry`, `/es/nonogram`, `/es/dictation`, `/es/copy-drawing` |
| `category.ksztalty` | Kształty | Shapes | Formas | ekran | pasek „Categoría”: `/es/symmetry`, `/es/nonogram`, `/es/dictation`, `/es/copy-drawing` |
| `category.boze-narodzenie` | Boże Narodzenie | Christmas | Navidad | ekran | pasek „Categoría”: `/es/symmetry`, `/es/nonogram`, `/es/dictation`, `/es/copy-drawing` |
| `category.zima` | Zima | Winter | Invierno | ekran | pasek „Categoría”: `/es/symmetry`, `/es/nonogram`, `/es/dictation`, `/es/copy-drawing` |
| `category.wiosna` | Wiosna | Spring | Primavera | ekran | pasek „Categoría”: `/es/symmetry`, `/es/nonogram`, `/es/dictation`, `/es/copy-drawing` |
| `category.lato` | Lato | Summer | Verano | ekran | pasek „Categoría”: `/es/symmetry`, `/es/nonogram`, `/es/dictation`, `/es/copy-drawing` |
| `levels.policz.poziom1` | do 5, jeden rodzaj w rzędzie | up to 5, one kind in a row | hasta 5, una clase en cada fila | ekran | `/es/count`, `/es/how-it-works` |
| `levels.policz.poziom2` | do 10, jeden rodzaj w rzędzie | up to 10, one kind in a row | hasta 10, una clase en cada fila | ekran | `/es/count`, `/es/how-it-works` |
| `levels.policz.poziom3` | do 10, cztery rodzaje wymieszane | up to 10, four kinds mixed together | hasta 10, cuatro clases mezcladas | ekran | `/es/count`, `/es/how-it-works` |
| `levels.policz.poziom4` | do 20, trzy rodzaje wymieszane | up to 20, three kinds mixed together | hasta 20, tres clases mezcladas | ekran | `/es/count`, `/es/how-it-works` |
| `levels.sklepik.poziom1` | ceny do 5, jeszcze bez dodawania | prices up to 5, no adding yet | precios hasta 5, todavía sin sumar | ekran | `/es/shop`, `/es/how-it-works` |
| `levels.sklepik.poziom2` | ceny do 10 | prices up to 10 | precios hasta 10 | ekran | `/es/shop`, `/es/how-it-works` |
| `levels.sklepik.poziom3` | ceny do 20 | prices up to 20 | precios hasta 20 | ekran | `/es/shop`, `/es/how-it-works` |
| `levels.sklepik.poziom4` | ceny do 50 | prices up to 50 | precios hasta 50 | ekran | `/es/shop`, `/es/how-it-works` |
| `answer.policz.kropki.name` | Narysuj kropki | Draw dots | Dibujar puntos | ekran | `/es/count` |
| `answer.policz.kropki.description` | dziecko rysuje tyle samo kropek | the child draws the same number of dots | se dibuja el mismo número de puntos | ekran | `/es/count` |
| `answer.policz.zakresl.name` | Zakreśl liczbę | Circle the number | Rodear el número | ekran | `/es/count` |
| `answer.policz.zakresl.description` | dziecko wybiera jedną z trzech liczb | the child picks one of three numbers | se elige uno de tres números | ekran | `/es/count` |
| `answer.policz.wpisz.name` | Wpisz liczbę | Write the number | Escribir el número | ekran | `/es/count` |
| `answer.policz.wpisz.description` | dziecko pisze liczbę | the child writes the number | se escribe el número | ekran | `/es/count` |

<!-- prettier-ignore-end -->

## Postacie (41)

<!-- prettier-ignore-start -->

| Klucz | Polski | Angielski | Hiszpański | Gdzie widać | Strona |
| --- | --- | --- | --- | --- | --- |
| `character.none` | Brak | None | Ninguno | ekran | lista postaci na pasku i w profilu |
| `character.balwanek` | Bałwanek | Snowman | Muñeco de nieve | ekran | lista postaci na pasku i w profilu |
| `character.mikolaj` | Mikołaj | Father Christmas | Papá Noel | ekran | lista postaci na pasku i w profilu |
| `character.renifer` | Renifer | Reindeer | Reno | ekran | lista postaci na pasku i w profilu |
| `character.pingwin` | Pingwin | Penguin | Pingüino | ekran | lista postaci na pasku i w profilu |
| `character.niedzwiedz-polarny` | Niedźwiedź polarny | Polar bear | Oso polar | ekran | lista postaci na pasku i w profilu |
| `character.bocian` | Bocian | Stork | Cigüeña | ekran | lista postaci na pasku i w profilu |
| `character.motyl` | Motyl | Butterfly | Mariposa | ekran | lista postaci na pasku i w profilu |
| `character.pszczolka` | Pszczółka | Bee | Abeja | ekran | lista postaci na pasku i w profilu |
| `character.biedronka` | Biedronka | Ladybird | Mariquita | ekran | lista postaci na pasku i w profilu |
| `character.krab` | Krab | Crab | Cangrejo | ekran | lista postaci na pasku i w profilu |
| `character.jez` | Jeż | Hedgehog | Erizo | ekran | lista postaci na pasku i w profilu |
| `character.lis` | Lis | Fox | Zorro | ekran | lista postaci na pasku i w profilu |
| `character.wiewiorka` | Wiewiórka | Squirrel | Ardilla | ekran | lista postaci na pasku i w profilu |
| `character.babcia` | Babcia | Grandma | Abuela | ekran | lista postaci na pasku i w profilu |
| `character.dziadek` | Dziadek | Grandpa | Abuelo | ekran | lista postaci na pasku i w profilu |
| `character.mis` | Miś | Teddy bear | Osito | ekran | lista postaci na pasku i w profilu |
| `character.amorek` | Amorek | Cupid | Cupido | ekran | lista postaci na pasku i w profilu |
| `character.zajaczek` | Zajączek | Bunny | Conejito | ekran | lista postaci na pasku i w profilu |
| `character.kurczaczek` | Kurczaczek | Chick | Pollito | ekran | lista postaci na pasku i w profilu |
| `character.mama` | Mama | Mum | Mamá | ekran | lista postaci na pasku i w profilu |
| `character.mis-z-balonem` | Miś z balonem | Teddy bear with a balloon | Osito con globo | ekran | lista postaci na pasku i w profilu |
| `character.tata` | Tata | Dad | Papá | ekran | lista postaci na pasku i w profilu |
| `character.sowa` | Sowa | Owl | Búho | ekran | lista postaci na pasku i w profilu |
| `character.dziecko` | Chłopiec z plecakiem | Boy with a school bag | Niño con mochila | ekran | lista postaci na pasku i w profilu |
| `character.dziewczynka` | Dziewczynka z plecakiem | Girl with a school bag | Niña con mochila | ekran | lista postaci na pasku i w profilu |
| `character.duszek` | Duszek | Ghost | Fantasma | ekran | lista postaci na pasku i w profilu |
| `character.nietoperz` | Nietoperz | Bat | Murciélago | ekran | lista postaci na pasku i w profilu |
| `character.pajak` | Pająk na nitce | Spider on a thread | Araña en su hilo | ekran | lista postaci na pasku i w profilu |
| `character.dinozaur` | Dinozaur | Dinosaur | Dinosaurio | ekran | lista postaci na pasku i w profilu |
| `character.jednorozec` | Jednorożec | Unicorn | Unicornio | ekran | lista postaci na pasku i w profilu |
| `character.kot` | Kot | Cat | Gato | ekran | lista postaci na pasku i w profilu |
| `character.pies` | Pies | Dog | Perro | ekran | lista postaci na pasku i w profilu |
| `character.rakieta` | Rakieta | Rocket | Cohete | ekran | lista postaci na pasku i w profilu |
| `character.robot` | Robot | Robot | Robot | ekran | lista postaci na pasku i w profilu |
| `character.samochodzik` | Samochodzik | Toy car | Coche de juguete | ekran | lista postaci na pasku i w profilu |
| `character.smok` | Smok | Dragon | Dragón | ekran | lista postaci na pasku i w profilu |
| `character.strazak` | Strażak | Firefighter | Bombero | ekran | lista postaci na pasku i w profilu |
| `character.syrenka` | Syrenka | Mermaid | Sirena | ekran | lista postaci na pasku i w profilu |
| `character.wrozka` | Wróżka | Fairy | Hada | ekran | lista postaci na pasku i w profilu |
| `character.wlasne` | Własny obrazek | Your own picture | Imagen propia | ekran | lista postaci na pasku i w profilu |

<!-- prettier-ignore-end -->

## Profil (32)

<!-- prettier-ignore-start -->

| Klucz | Polski | Angielski | Hiszpański | Gdzie widać | Strona |
| --- | --- | --- | --- | --- | --- |
| `profile.corner` | Profil | Profile | Perfil | ekran | róg profilu (katalog i strony kart) |
| `profile.add` | Dodaj profil | Add profile | Añadir perfil | ekran | róg profilu (katalog i strony kart) |
| `profile.none` | Bez profilu | No profile | Sin perfil | ekran | róg profilu (katalog i strony kart) |
| `profile.edit` | Edytuj | Edit | Editar | ekran | róg profilu (katalog i strony kart) |
| `profile.editName` | Edytuj {name} | Edit {name} | Editar el perfil de {name} | ekran | róg profilu (katalog i strony kart) |
| `profile.delete` | Usuń | Delete | Eliminar | ekran | róg profilu (katalog i strony kart) |
| `profile.deleteName` | Usuń {name} | Delete {name} | Eliminar el perfil de {name} | ekran | róg profilu (katalog i strony kart) |
| `profile.deleteQuestion` | Usunąć profil {name}? | Delete {name}’s profile? | ¿Eliminar el perfil de {name}? | ekran | róg profilu (katalog i strony kart) |
| `profile.cancel` | Anuluj | Cancel | Cancelar | ekran | róg profilu (katalog i strony kart) |
| `profile.create` | Utwórz | Create | Crear | ekran | róg profilu (katalog i strony kart) |
| `profile.nameTitle` | Imię | Name | Nombre | ekran | róg profilu (katalog i strony kart) |
| `profile.nameLabel` | Imię: | Name: | Nombre: | ekran | róg profilu (katalog i strony kart) |
| `profile.nameEmpty` | Wpisz imię | Enter a name | Escribe un nombre | ekran | róg profilu (katalog i strony kart) |
| `profile.nameTooLong` | Imię może mieć najwyżej 40 znaków | A name can have up to 40 characters | El nombre puede tener 40 caracteres como máximo | ekran | róg profilu (katalog i strony kart) |
| `profile.nameDuplicate` | Takie imię już jest | That name is already taken | Ese nombre ya existe | ekran | róg profilu (katalog i strony kart) |
| `profile.favoriteTitle` | Ulubiona postać | Favourite character | Personaje favorito | ekran | róg profilu (katalog i strony kart) |
| `profile.favoriteLabel` | Ulubiona postać: | Favourite character: | Personaje favorito: | ekran | róg profilu (katalog i strony kart) |
| `summary.intro` | Ustawienia każdej karty zapamiętują się same, a ulubiona postać zmienia się tylko jawnie. | The settings of each card are remembered automatically; the favourite character changes only when you choose it. | Los ajustes de cada ficha se guardan automáticamente. El personaje favorito solo cambia si lo cambias tú. | ekran | róg profilu (katalog i strony kart) |
| `summary.usedList` | Karty z ustawieniami profilu | Cards with this profile’s settings | Fichas con ajustes del perfil | ekran | róg profilu (katalog i strony kart) |
| `summary.defaultsList` | Karty z ustawieniami domyślnymi | Cards with default settings | Fichas con ajustes predeterminados | ekran | róg profilu (katalog i strony kart) |
| `summary.defaultsCount` | Domyślne ({count}) | Default ({count}) | Predeterminados ({count}) | ekran | róg profilu (katalog i strony kart) |
| `summary.default` | domyślne | default | predeterminado | ekran | róg profilu (katalog i strony kart) |
| `summary.colors` | kolory | colours | colores | ekran | róg profilu (katalog i strony kart) |
| `summary.noLines` | bez linii | no lines | sin líneas | ekran | róg profilu (katalog i strony kart) |
| `summary.digits` | cyfry | numbers | números | ekran | róg profilu (katalog i strony kart) |
| `summary.shapes` | kształty | shapes | formas | ekran | róg profilu (katalog i strony kart) |
| `summary.numberedBadge` | poz. {level} | level {level} | nivel {level} | ekran | róg profilu (katalog i strony kart) |
| `ownImage.change` | Zmień | Change | Cambiar | ekran | róg profilu (katalog i strony kart) |
| `ownImage.tooLarge` | Plik jest większy niż 8 MB. | The file is larger than 8 MB. | El archivo ocupa más de 8 MB. | ekran | róg profilu (katalog i strony kart) |
| `ownImage.wrongType` | Wybierz plik JPEG, PNG albo WebP. | Choose a JPEG, PNG or WebP file. | Elige un archivo JPEG, PNG o WebP. | ekran | róg profilu (katalog i strony kart) |
| `ownImage.unreadable` | Nie da się otworzyć tego pliku. | This file cannot be opened. | No se puede abrir este archivo. | ekran | róg profilu (katalog i strony kart) |
| `ownImage.notKept` | Nie udało się zachować obrazka. | Could not keep the picture. | No se ha podido guardar la imagen. | ekran | róg profilu (katalog i strony kart) |

<!-- prettier-ignore-end -->

## Widok gry (59)

<!-- prettier-ignore-start -->

| Klucz | Polski | Angielski | Hiszpański | Gdzie widać | Strona |
| --- | --- | --- | --- | --- | --- |
| `play.open` | Rozwiąż na ekranie | Solve on screen | Resolver en pantalla | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.title` | {title} na ekranie | {title} on screen | En pantalla: {title} | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.readInstruction` | Przeczytaj polecenie | Read the instruction | Leer la instrucción | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.readWord` | Przeczytaj: {word} | Read: {word} | Leer: {word} | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.exit` | Wyjdź | Leave | Salir | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.leave.title` | Gra trwa. Wyjść? | Game in progress. Leave? | La partida no ha terminado. ¿Salir? | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.leave.description` | Plansza nie zostanie zapisana. | The board will not be saved. | El tablero no se guardará. | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.leave.stay` | Zostań | Stay | Seguir jugando | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.newCard` | Nowa karta | New card | Ficha nueva | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.newBoard` | Nowa plansza | New board | Tablero nuevo | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.check` | Sprawdź | Check | Comprobar | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.eraser` | Gumka | Rubber | Goma | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.card` | Karta | Card | Ficha | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.board` | Plansza | Board | Tablero | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.wholeBoard` | Cała plansza | Whole board | Tablero completo | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.keypad` | Klawiatura cyfr | Number keypad | Teclado numérico | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.keypad.erase` | Cofnij | Delete | Borrar | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.keypad.done` | Gotowe | Done | Listo | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.keypad.next` | Dalej | Next | Siguiente | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.empty` | puste | empty | sin rellenar | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.row` | Rząd {row} | Row {row} | Fila {row} | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.gridCell` | Rząd {row}, kolumna {column} | Row {row}, column {column} | Fila {row}, columna {column} | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.numberCell` | {value}, rząd {row}, kolumna {column} | {value}, row {row}, column {column} | {value}, fila {row}, columna {column} | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.sudokuCell` | Wiersz {row}, kolumna {column}: {value} | Row {row}, column {column}: {value} | Fila {row}, columna {column}: {value} | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.sudokuCellGiven` | Wiersz {row}, kolumna {column}: {value}, podane | Row {row}, column {column}: {value}, given | Fila {row}, columna {column}: {value}, ya puesto | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.sequenceField` | Rząd {row}, pole {field}: {value} | Row {row}, box {field}: {value} | Fila {row}, casilla {field}: {value} | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.field` | Pole {number} | Box {number} | Casilla {number} | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.fieldWithValue` | Pole {number}: {value} | Box {number}: {value} | Casilla {number}: {value} | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.picture` | Obrazek {number} | Picture {number} | Dibujo {number} | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.pictureInRow` | Obrazek {row}.{position} | Picture {row}.{position} | Dibujo {row}.{position} | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.shadow` | Cień {number} | Shadow {number} | Sombra {number} | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.dial` | Tarcza {number} | Clock face {number} | Reloj de agujas {number} | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.previousDial` | Poprzednia tarcza | Previous clock face | Reloj anterior | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.nextDial` | Następna tarcza | Next clock face | Reloj siguiente | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.digitalClock` | Zegar cyfrowy {number} | Digital clock {number} | Reloj digital {number} | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.clockHours` | Tarcza {number}, godzina: {value} | Clock face {number}, hour: {value} | Reloj de agujas {number}, hora: {value} | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.clockMinutes` | Tarcza {number}, minuty: {value} | Clock face {number}, minutes: {value} | Reloj de agujas {number}, minutos: {value} | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.count.row` | Rząd {number}: {value} | Row {number}: {value} | Fila {number}: {value} | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.count.kind` | Rodzaj {number}: {value} | Kind {number}: {value} | Clase {number}: {value} | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.count.previousRow` | Poprzedni rząd | Previous row | Fila anterior | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.count.nextRow` | Następny rząd | Next row | Fila siguiente | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.count.dots` | Pole na kropki | Box for the dots | Recuadro para los puntos | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.sign.less` | Mniejsze niż | Less than | Menor que | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.sign.equal` | Równe | Equal to | Igual | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.sign.greater` | Większe niż | Greater than | Mayor que | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.arrow.right` | Strzałka w prawo | Right arrow | Flecha a la derecha | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.arrow.left` | Strzałka w lewo | Left arrow | Flecha a la izquierda | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.arrow.up` | Strzałka w górę | Up arrow | Flecha hacia arriba | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `play.arrow.down` | Strzałka w dół | Down arrow | Flecha hacia abajo | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `shape.circle` | koło | circle | círculo | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `shape.square` | kwadrat | square | cuadrado | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `shape.triangle` | trójkąt | triangle | triángulo | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `shape.star` | gwiazdka | star | estrella | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `shape.heart` | serce | heart | corazón | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `shape.cross` | krzyżyk | cross | cruz | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `shape.arrow` | strzałka | arrow | flecha | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `shape.diamond` | romb | diamond | rombo | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `shape.moon` | księżyc | moon | luna | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |
| `shape.drop` | kropla | drop | gota | ekran | widok gry („Resolver en pantalla”) na kartach na ekranie |

<!-- prettier-ignore-end -->

## Opisy kart i zdania pod nagłówkiem (20)

<!-- prettier-ignore-start -->

| Klucz | Polski | Angielski | Hiszpański | Gdzie widać | Strona |
| --- | --- | --- | --- | --- | --- |
| `page.home.subtitle` | Wybierz rodzaj karty i wydrukuj ją na kartce A4. | Choose a card and print it. | Elige un tipo de ficha e imprímela en A4. | ekran | `/es/` |
| `card.cienie.description` | Dziecko łączy kreską kolorowy obrazek z jego czarnym cieniem. Na kartce są dwie kolumny: po lewej obrazki, po prawej ich cienie w innej kolejności, przy każdym kropka, a żaden cień nie stoi w rzędzie swojego obrazka. Poziom zmienia liczbę par i to, jak bardzo obrazki są do siebie podobne: od zupełnie różnych rzeczy po warianty jednej rzeczy i jedną rzecz w różnych pozach. Kartę możesz wydrukować albo stuknąć „Rozwiąż na ekranie” i podać dziecku telefon, tablet lub komputer. Dziecko stuka wtedy obrazek, potem jego cień, a między nimi pojawia się kreska; sprawdza kartę przyciskiem ✓, a za dobre rozwiązanie chwali je postać. | The child draws a line from a colourful picture to its black shadow. The sheet has two columns: the pictures on the left and their shadows on the right in a different order, each with a dot, and no shadow stands in the same row as its picture. The level changes the number of pairs and how alike the pictures are: from completely different things to variants of one thing and one thing in different poses. You can print the card or tap ‘Solve on screen’ and hand the child a phone, tablet or computer. The child then taps a picture, then its shadow, and a line appears between them; they check the card with the ✓ button, and the character praises a correct answer. | El niño une con una línea cada dibujo en color con su sombra negra. En la hoja hay dos columnas: a la izquierda los dibujos y a la derecha sus sombras en otro orden, cada uno con un punto, y ninguna sombra está en la misma fila que su dibujo. El nivel cambia el número de parejas y el parecido entre los dibujos: desde cosas muy distintas hasta variantes de una misma cosa o una sola cosa en distintas posturas. Puedes imprimir la ficha o tocar «Resolver en pantalla» y darle al niño un móvil, una tableta o un ordenador. Entonces toca un dibujo y después su sombra, y entre los dos aparece una línea; comprueba la ficha con el botón ✓ y, si todo está bien, el personaje lo celebra. | ekran | `/es/how-it-works` |
| `card.dyktando.description` | Dziecko rysuje po liniach kratki według strzałek i liczb kratek, a na końcu odkrywa obrys obiektu. Na kartce jest pusta kratka z kropką startu i lista poleceń, na przykład „3 →”. Karta nie zdradza, co się narysuje. | The child draws along the lines of the grid following the arrows and the numbers of squares, and at the end discovers the outline of an object. The sheet has an empty grid with a starting dot and a list of instructions, for example ‘3 →’. The card does not give away what the drawing will be. | El niño dibuja por las líneas de la cuadrícula siguiendo las flechas y el número de casillas, y al final descubre el contorno de un objeto. En la hoja hay una cuadrícula vacía con un punto de inicio y una lista de instrucciones, por ejemplo «3 →». La ficha no revela qué va a aparecer. | ekran | `/es/how-it-works` |
| `card.kodowanie.description` | Dziecko zapisuje strzałkami najkrótszą drogę postaci do mety albo idzie za podanymi strzałkami i zakreśla obrazek, na którym kończy się droga, zależnie od trybu. Na kartce jest kratka z szarymi przeszkodami, postać w polu startu, flaga mety i pola na strzałki albo trzy obrazki. Poziom zmienia wielkość kratki, długość drogi i zakręty, a na najwyższym zapis „3 →”. Kartę możesz wydrukować albo stuknąć „Rozwiąż na ekranie” i podać dziecku telefon, tablet lub komputer. Dziecko wstawia wtedy stuknięciem strzałki drogi w pola pod kratką albo stuka obrazek, do którego prowadzą strzałki, sprawdza kartę przyciskiem ✓, a postać idzie po kratce i za dobre rozwiązanie chwali dziecko. | Depending on the mode, the child writes the character’s shortest route to the finish in arrows, or follows the given arrows and circles the picture where the route ends. The sheet has a grid with grey obstacles, the character on the start square, a finish flag and boxes for the arrows or three pictures. The level changes the size of the grid, the length of the route and the turns, and at the top level adds the ‘3 →’ notation. You can print the card or tap ‘Solve on screen’ and hand the child a phone, tablet or computer. The child then taps the arrows of the route into the boxes under the grid or taps the picture the arrows lead to, checks the card with the ✓ button, and the character walks across the grid and praises a correct answer. | Según el modo, el niño escribe con flechas el camino más corto del personaje a la meta, o sigue las flechas dadas y rodea el dibujo en el que termina el camino. En la hoja hay una cuadrícula con obstáculos grises, el personaje en la casilla de inicio, una bandera en la meta y casillas para las flechas, o bien tres dibujos. El nivel cambia el tamaño de la cuadrícula, la longitud del camino y los giros, y en el más alto se escribe «3 →». Puedes imprimir la ficha o tocar «Resolver en pantalla» y darle al niño un móvil, una tableta o un ordenador. Entonces pone las flechas del camino en las casillas de debajo de la cuadrícula, o toca el dibujo al que llevan las flechas, y comprueba la ficha con el botón ✓; el personaje recorre la cuadrícula y, si todo está bien, lo celebra. | ekran | `/es/how-it-works` |
| `card.krzyzowka.description` | Dziecko uzupełnia puste pola krzyżówki, w której działania takie jak „3 + 4 = 7” biegną w prawo albo w dół i krzyżują się we wspólnych liczbach. Na kartce każde pole jest osobną kratką, część liczb jest wpisana, a resztę da się wyliczyć bez zgadywania. Poziom zmienia rodzaj działań, największą liczbę i wielkość krzyżówki. Kartę możesz wydrukować albo stuknąć „Rozwiąż na ekranie” i podać dziecku telefon, tablet lub komputer. Dziecko stuka wtedy puste pole, wpisuje liczbę klawiaturą cyfr, sprawdza kartę przyciskiem ✓, a za dobre rozwiązanie chwali je postać. Na telefonie stuknięcie małego pola przybliża planszę. | The child fills in the empty boxes of a crossword in which sums such as ‘3 + 4 = 7’ run across or down and cross at shared numbers. On the sheet each box is a separate square, some numbers are filled in, and the rest can be worked out without guessing. The level changes the kind of sums, the largest number and the size of the crossword. You can print the card or tap ‘Solve on screen’ and hand the child a phone, tablet or computer. The child then taps an empty box, types the number on the number pad, checks the card with the ✓ button, and the character praises a correct answer. On a phone, tapping a small box zooms in on the board. | El niño completa las casillas vacías de un crucigrama en el que cuentas como «3 + 4 = 7» van hacia la derecha o hacia abajo y se cruzan en números comunes. En la hoja, cada número y cada signo tiene su casilla; algunos números ya están escritos y los demás se pueden calcular sin adivinar. El nivel cambia el tipo de operaciones, el número más alto y el tamaño del crucigrama. Puedes imprimir la ficha o tocar «Resolver en pantalla» y darle al niño un móvil, una tableta o un ordenador. Entonces toca una casilla vacía, escribe el número con el teclado numérico y comprueba la ficha con el botón ✓; si todo está bien, el personaje lo celebra. En el móvil, al tocar una casilla pequeña se amplía el tablero. | ekran | `/es/how-it-works` |
| `card.pieniadze.description` | Dziecko porównuje, w której z dwóch kupek monet i banknotów jest więcej pieniędzy, i wpisuje między nimi „&lt;”, „&gt;” albo „=”. Na kartce jest pięć rzędów po dwie kupki z pustym polem pośrodku, a nominał to liczba na każdej monecie i banknocie. Waluta to złote, euro, dolary albo funty, a poziom zmienia nominały, wielkość sum i to, czy liczba sztuk myli. Kartę możesz wydrukować albo stuknąć „Rozwiąż na ekranie” i podać dziecku telefon, tablet lub komputer. Dziecko stuka wtedy w każdym rzędzie „&lt;”, „&gt;” albo „=”, sprawdza kartę przyciskiem ✓, a za dobre rozwiązanie chwali je postać. | The child works out which of two piles of coins and notes holds more money and writes ‘&lt;’, ‘&gt;’ or ‘=’ between them. The sheet has five rows of two piles with an empty box in the middle, and the value is the number on each coin and note. The currency is pounds, złoty, euros or dollars, and the level changes the coins and notes, how large the totals are and whether the number of pieces is misleading. You can print the card or tap ‘Solve on screen’ and hand the child a phone, tablet or computer. The child then taps ‘&lt;’, ‘&gt;’ or ‘=’ in each row, checks the card with the ✓ button, and the character praises a correct answer. | El niño compara dos montones de monedas y billetes para ver en cuál hay más dinero y escribe entre ellos «&lt;», «&gt;» o «=». En la hoja hay cinco filas con dos montones y una casilla vacía en medio, y el valor aparece como número en cada moneda y cada billete. Se puede elegir entre euros, eslotis, dólares y libras, y el nivel cambia las monedas y los billetes, el total de cada montón y si la cantidad de piezas engaña. Puedes imprimir la ficha o tocar «Resolver en pantalla» y darle al niño un móvil, una tableta o un ordenador. Entonces toca en cada fila «&lt;», «&gt;» o «=» y comprueba la ficha con el botón ✓; si todo está bien, el personaje lo celebra. | ekran | `/es/how-it-works` |
| `card.niepasuje.description` | Dziecko zakreśla w każdym rzędzie obrazek, który łamie regułę rzędu: ma inny kształt, rozmiar, liczbę, kolor albo rodzaj obiektu niż reszta. Na kartce jest pięć albo sześć rzędów obrazków w ramkach i w każdym jest jedna odpowiedź. Poziom zmienia liczbę obrazków, rodzaje reguł i to, ile cech mąci; kolory włączasz osobno. Kartę możesz wydrukować albo stuknąć „Rozwiąż na ekranie” i podać dziecku telefon, tablet lub komputer. Dziecko stuka wtedy w każdym rzędzie obrazek, który nie pasuje, sprawdza kartę przyciskiem ✓, a za dobre rozwiązanie chwali je postać. | In each row the child circles the picture that breaks the rule of the row: it has a different shape, size, number, colour or kind of object from the rest. The sheet has five or six rows of pictures in frames, and each row has one answer. The level changes the number of pictures, the kinds of rules and how many features are there to mislead; you switch colours on separately. You can print the card or tap ‘Solve on screen’ and hand the child a phone, tablet or computer. The child then taps the picture that does not fit in each row, checks the card with the ✓ button, and the character praises a correct answer. | El niño rodea en cada fila el dibujo que no cumple la regla: tiene otra forma, otro tamaño, otra cantidad u otro color, o es otro tipo de objeto. En la hoja hay cinco o seis filas de dibujos enmarcados y en cada una hay una sola respuesta. El nivel cambia el número de dibujos, los tipos de reglas y cuántas características despistan; los colores se activan aparte. Puedes imprimir la ficha o tocar «Resolver en pantalla» y darle al niño un móvil, una tableta o un ordenador. Entonces toca en cada fila el intruso y comprueba la ficha con el botón ✓; si todo está bien, el personaje lo celebra. | ekran | `/es/how-it-works` |
| `card.labirynt.description` | Dziecko prowadzi palcem albo kredką od startu do mety. Na kartce jest labirynt z jedną prawidłową drogą, a znak wybranej postaci stoi przy starcie. Labirynt może być z kwadratów, jak plaster miodu, w kształcie koła lub serca albo z sześcianów; koło, serce i sześciany są od Poziomu 2. Poziom zmienia szerokość alejki i długość drogi. | The child traces a way with a finger or a crayon from the start to the finish. The sheet has a maze with one correct route, and the chosen character stands at the start. The maze can be made of squares, look like a honeycomb, have the shape of a circle or a heart, or be made of cubes; the circle, the heart and the cubes start at Level 2. The level changes the width of the paths and the length of the route. | El niño va con el dedo o con un lápiz desde el inicio hasta la meta. En la hoja hay un laberinto con un solo camino correcto, y el personaje elegido está junto al inicio. El laberinto puede ser de cuadrados, como un panal, con forma de círculo o de corazón, o de cubos; el círculo, el corazón y los cubos están a partir del Nivel 2. El nivel cambia la anchura de los pasillos y la longitud del camino. | ekran | `/es/how-it-works` |
| `card.liczby.description` | Dziecko rysuje drogę od startu do mety po sąsiednich kratkach z kolejnymi liczbami, w prawo, w lewo, w górę albo w dół, bez skosów, i omija liczby-pułapki. Na kartce jest kratka cała wypełniona liczbami: start w lewym górnym rogu, meta w prawym dolnym, obie w grubej ramce, a droga jest jedna. Poziom zmienia wielkość kratki, zakres liczb i to, czy liczy się co 1, co 2, czy co 5. Kartę możesz wydrukować albo stuknąć „Rozwiąż na ekranie” i podać dziecku telefon, tablet lub komputer. Dziecko stuka wtedy kolejne kratki od startu albo prowadzi po nich palcem, sprawdza drogę przyciskiem ✓, a za dobre rozwiązanie chwali je postać. | The child draws a route from the start to the finish across neighbouring squares with consecutive numbers, right, left, up or down, never diagonally, and avoids the trap numbers. The sheet has a grid full of numbers: the start in the top left corner and the finish in the bottom right, both in a thick frame, and there is only one route. The level changes the size of the grid, the range of numbers and whether you count in ones, twos or fives. You can print the card or tap ‘Solve on screen’ and hand the child a phone, tablet or computer. The child then taps the squares one after another from the start or traces over them with a finger, checks the route with the ✓ button, and the character praises a correct answer. | El niño dibuja el camino del inicio a la meta por casillas vecinas con números consecutivos, hacia la derecha, la izquierda, arriba o abajo, nunca en diagonal, y evita los números trampa. En la hoja hay una cuadrícula llena de números: el inicio en la esquina superior izquierda y la meta en la inferior derecha, las dos con un borde grueso, y hay un solo camino. El nivel cambia el tamaño de la cuadrícula, hasta qué número se llega y si se cuenta de 1 en 1, de 2 en 2 o de 5 en 5. Puedes imprimir la ficha o tocar «Resolver en pantalla» y darle al niño un móvil, una tableta o un ordenador. Entonces toca las casillas una a una desde el inicio, o pasa el dedo por ellas, y comprueba el camino con el botón ✓; si todo está bien, el personaje lo celebra. | ekran | `/es/how-it-works` |
| `card.nonogram.description` | Dziecko zamalowuje kratki według liczb przy wierszach i kolumnach, a po rozwiązaniu odkrywa obrazek. Na kartce jest pusta kratka z liczbami, a na poziomie łatwym znaczki przy wierszach zamiast liczb przy kolumnach. Karta nie zdradza, co się ukryło. | The child colours in squares following the numbers by the rows and columns, and once it is solved discovers a picture. The sheet has an empty grid with numbers, and at the easy level small colour clues by the rows instead of numbers by the columns. The card does not give away what is hidden. | El niño colorea casillas según los números de las filas y las columnas y al final descubre un dibujo. En la hoja hay una cuadrícula vacía con números; en el nivel fácil hay pistas junto a las filas en lugar de números en las columnas. La ficha no revela qué se esconde. | ekran | `/es/how-it-works` |
| `card.odnajmniejszego.description` | Dziecko numeruje obrazki w rzędzie od najmniejszego do największego: wpisuje 1, 2, 3… w pustym polu pod obrazkiem albo rysuje tyle kropek. Na kartce jest kilka rzędów, w każdym ten sam obrazek (ikona, kształt albo rysunek) w trzech, czterech albo pięciu wielkościach w pomieszanej kolejności, stojąca na wspólnej linii. Poziom zmienia liczbę obrazków i rzędów oraz to, jak mało różnią się wielkości; po włączeniu kolorów każdy rząd ma jedną kredkę. Kartę możesz wydrukować albo stuknąć „Rozwiąż na ekranie” i podać dziecku telefon, tablet lub komputer. Dziecko przeciąga wtedy obrazki w rzędzie i wstawia je między inne, aż stoją od najmniejszego, sprawdza kartę przyciskiem ✓, a za dobre rozwiązanie chwali je postać. | The child numbers the pictures in a row from the smallest to the largest: writes 1, 2, 3… in the empty box under each picture or draws that many dots. The sheet has a few rows, each with the same picture (an icon, a shape or a drawing) in three, four or five sizes in a mixed-up order, standing on a shared line. The level changes the number of pictures and rows and how little the sizes differ; with colours switched on, each row has its own crayon colour. You can print the card or tap ‘Solve on screen’ and hand the child a phone, tablet or computer. The child then drags the pictures in a row and drops them between the others until they stand from the smallest, checks the card with the ✓ button, and the character praises a correct answer. | El niño numera los dibujos de cada fila de menor a mayor: escribe 1, 2, 3… en la casilla vacía de debajo del dibujo o pinta ese número de puntos. En la hoja hay varias filas, cada una con el mismo dibujo (un icono, una forma o una ilustración) en tres, cuatro o cinco tamaños desordenados sobre una misma línea. El nivel cambia el número de dibujos y de filas y lo poco que se diferencian los tamaños; con los colores activados, cada fila tiene un solo color. Puedes imprimir la ficha o tocar «Resolver en pantalla» y darle al niño un móvil, una tableta o un ordenador. Entonces arrastra los dibujos de la fila y los coloca entre los demás hasta que quedan de menor a mayor, y comprueba la ficha con el botón ✓; si todo está bien, el personaje lo celebra. | ekran | `/es/how-it-works` |
| `card.policz.description` | Dziecko liczy rozrzucone obrazki i pokazuje, ile ich jest: rysuje tyle samo kropek, zakreśla jedną z trzech liczb albo ją wpisuje. Na kartce są cztery rzędy, każdy z jednym rodzajem obrazka i miejscem na odpowiedź, albo jedno pole z wymieszanymi obrazkami, a pod nim po jednym obrazku każdego rodzaju i puste pole na liczbę. Poziom zmienia, do ilu dziecko liczy i czy rodzaje są wymieszane; „Odpowiedź” wybierasz na poziomach z rzędami, a po włączeniu kolorów obrazki są kolorowe. Kartę możesz wydrukować albo stuknąć „Rozwiąż na ekranie” i podać dziecku telefon, tablet lub komputer. Dziecko stawia wtedy kropki stuknięciem, wybiera jedną z trzech liczb albo wpisuje liczbę klawiaturą cyfr, a policzone obrazki może odhaczać. Kartę sprawdza przyciskiem ✓, a za dobre rozwiązanie chwali je postać. | The child counts scattered pictures and shows how many there are: draws the same number of dots, circles one of three numbers or writes the number. The sheet has four rows, each with one kind of picture and a place for the answer, or one field with mixed pictures and, under it, one picture of each kind with an empty box for the number. The level changes how far the child counts and whether the kinds are mixed; you choose ‘Answer’ on the levels with rows, and with colours switched on the pictures are in colour. You can print the card or tap ‘Solve on screen’ and hand the child a phone, tablet or computer. The child then taps to put in dots, chooses one of three numbers or types the number on a number keypad, and can tap the pictures already counted to mark them. They check the card with the ✓ button and the character praises a correct answer. | El niño cuenta dibujos repartidos y muestra cuántos hay: dibuja el mismo número de puntos, rodea uno de tres números o escribe el número. En la hoja hay cuatro filas, cada una con una sola clase de dibujo y un sitio para la respuesta, o un recuadro con dibujos mezclados y, debajo, un dibujo de cada clase con una casilla vacía para el número. El nivel cambia hasta cuánto cuenta y si las clases están mezcladas; la «Respuesta» se elige en los niveles con filas, y con los colores activados los dibujos salen en color. Puedes imprimir la ficha o tocar «Resolver en pantalla» y darle al niño un móvil, una tableta o un ordenador. Entonces pone puntos con un toque, elige uno de tres números o escribe el número con el teclado numérico, y puede tocar los dibujos ya contados para marcarlos. Comprueba la ficha con el botón ✓ y, si todo está bien, el personaje lo celebra. | ekran | `/es/how-it-works` |
| `card.sklepik.description` | Dziecko łączy kreską cenę każdego towaru z kupką pieniędzy, która jest dokładnie tyle warta. Po lewej stronie kartki są towary z cenami na metkach (cztery albo pięć), a po prawej tyle samo kupek monet i banknotów w innej kolejności, więc każda cena ma jedną kupkę. Waluta to złote, euro, dolary albo funty, a poziom zmienia ceny i to, czy trzeba dodawać: na Poziomie 1 kupka to same jedynki albo jedna sztuka. Po włączeniu kolorów towary i pieniądze są kolorowe. | The child draws a line from the price of each item to the pile of money that is worth exactly that much. On the left there are four or five items with price tags, and on the right the same number of piles of coins and notes in a different order, so each price has one pile. The currency is złoty, euros, dollars or pounds, and the level changes the prices and whether there is adding to do: on Level 1 a pile is ones only or a single coin or note. With colors on, the items and the money are in color. | El niño une con una línea el precio de cada artículo con el montón de dinero que vale exactamente eso. A la izquierda hay cuatro o cinco artículos con etiquetas de precio y, a la derecha, otros tantos montones de monedas y billetes en otro orden, así que cada precio tiene un montón. La moneda puede ser eslotis, euros, dólares o libras, y el nivel cambia los precios y si hay que sumar: en el Nivel 1 un montón son solo unos o una sola moneda o un solo billete. Con los colores activados, los artículos y el dinero salen en color. | ekran | `/es/how-it-works` |
| `card.sekwencje.description` | Dziecko dopisuje albo dorysowuje brakujące elementy w kilku ciągach kształtów i liczb. Na kartce jest kilka rzędów pól, w których część jest pusta, a każdy ciąg ma jedną prawidłową odpowiedź. Poziom zmienia długość ciągów i rodzaj reguł. Kartę możesz wydrukować albo stuknąć „Rozwiąż na ekranie” i podać dziecku telefon, tablet lub komputer. Dziecko wstawia wtedy stuknięciem kształty i liczby w puste pola, sprawdza kartę przyciskiem ✓, a za dobre rozwiązanie chwali je postać. | The child writes or draws the missing items in a few sequences of shapes and numbers. The sheet has a few rows of boxes, some of them empty, and each sequence has one correct answer. The level changes the length of the sequences and the kind of rules. You can print the card or tap ‘Solve on screen’ and hand the child a phone, tablet or computer. The child then taps shapes and numbers into the empty boxes, checks the card with the ✓ button, and the character praises a correct answer. | El niño escribe o dibuja lo que falta en varias series de formas y números. En la hoja hay varias filas de casillas, algunas vacías, y cada serie tiene una sola respuesta correcta. El nivel cambia la longitud de las series y el tipo de reglas. Puedes imprimir la ficha o tocar «Resolver en pantalla» y darle al niño un móvil, una tableta o un ordenador. Entonces pone formas y números en las casillas vacías con un toque y comprueba la ficha con el botón ✓; si todo está bien, el personaje lo celebra. | ekran | `/es/how-it-works` |
| `card.kopiuj.description` | Dziecko przerysowuje czarny obrazek z jednej kratki do pustej kratki obok, zamalowując te same kratki. Na kartce są dwie kratki tej samej wielkości: w lewej jest gotowy obrazek, a prawa jest pusta. Poziom zmienia wielkość kratki i bogactwo obrazka, a kategorią wybierasz rodzaj obiektów; karta nie zdradza, co to jest. | The child copies a black picture from one grid onto the empty grid next to it by colouring in the same squares. The sheet has two grids of the same size: the left one holds the finished picture and the right one is empty. The level changes the size of the grid and how detailed the picture is, and the category chooses the kind of objects; the card does not give away what the picture is. | El niño copia un dibujo negro de una cuadrícula en la cuadrícula vacía de al lado, coloreando las mismas casillas. En la hoja hay dos cuadrículas del mismo tamaño: en la izquierda está el dibujo terminado y la derecha está vacía. El nivel cambia el tamaño de la cuadrícula y los detalles del dibujo, y con la categoría eliges el tipo de objetos; la ficha no revela qué es. | ekran | `/es/how-it-works` |
| `card.sudoku.description` | Dziecko uzupełnia puste pola planszy 4×4, 6×6 albo 9×9 tak, by żaden kształt albo cyfra nie powtórzyły się w wierszu, kolumnie i bloku; przy kształtach pod planszą jest lista figur do użycia, a rozmiar i poziom wybierasz osobno. Kartę możesz wydrukować albo stuknąć „Rozwiąż na ekranie” i podać dziecku telefon, tablet lub komputer. Dziecko wstawia wtedy kształty albo cyfry stuknięciem, sprawdza planszę przyciskiem ✓, a za dobre rozwiązanie chwali je postać. | The child fills in the empty squares of a 4×4, 6×6 or 9×9 board so that no shape or number repeats in a row, column or box; with shapes, a list of the shapes to use is under the board, and you choose the size and the level separately. You can print the card or tap ‘Solve on screen’ and hand the child a phone, tablet or computer. The child then taps shapes or numbers into place, checks the board with the ✓ button, and the character praises a correct answer. | El niño completa las casillas vacías de un tablero de 4×4, 6×6 o 9×9 sin repetir ninguna forma ni ningún número en la misma fila, columna o bloque; si se juega con formas, debajo del tablero están las que hay que usar, y el tamaño y el nivel se eligen por separado. Puedes imprimir la ficha o tocar «Resolver en pantalla» y darle al niño un móvil, una tableta o un ordenador. Entonces pone las formas o los números con un toque y comprueba el tablero con el botón ✓; si todo está bien, el personaje lo celebra. | ekran | `/es/how-it-works` |
| `card.symetria.description` | Dziecko dorysowuje drugą połowę obiektu jako odbicie pierwszej. Na kartce jest kratka z osią symetrii, a po jednej jej stronie narysowana połowa rakiety, robota, truskawki albo innego obiektu. Kolory włączasz osobno. | The child draws the second half of an object as a mirror image of the first. The sheet has a grid with a line of symmetry, and on one side of it half of a rocket, a robot, a strawberry or another object is drawn. You switch colours on separately. | El niño dibuja la otra mitad de un objeto como reflejo de la primera. En la hoja hay una cuadrícula con un eje de simetría y, a un lado, la mitad de un cohete, un robot, una fresa u otro objeto. Los colores se activan aparte. | ekran | `/es/how-it-works` |
| `card.szlaczki.description` | Dziecko prowadzi ołówek po kropkach albo kontynuuje pokazany wzór. Na kartce są rzędy szlaczków, od czterech do siedmiu zależnie od poziomu. Poziom zmienia tryb, wzory i liczbę rzędów, a na wyższych poziomach włączasz i wyłączasz linie pomocnicze. | The child traces over the dots with a pencil or carries on the pattern shown. The sheet has rows of patterns, from four to seven depending on the level. The level changes the mode, the patterns and the number of rows, and at the higher levels you switch the guide lines on and off. | El niño repasa los puntos con el lápiz o continúa la cenefa de muestra. En la hoja hay entre cuatro y siete filas de cenefas, según el nivel. El nivel cambia el tipo de ejercicio, las cenefas y el número de filas, y en los niveles más altos puedes activar y desactivar las líneas de ayuda. | ekran | `/es/how-it-works` |
| `card.zegar.description` | Dziecko odczytuje godzinę z tarczy ze wskazówkami i wpisuje ją pod zegarem, dorysowuje wskazówki do godziny podanej pod pustą tarczą albo łączy kreską tarczę z zegarem cyfrowym, zależnie od trybu. Na kartce są tarcze z liczbami 1–12: sześć przy odczytywaniu i dorysowywaniu, pięć przy łączeniu. Poziom zmienia minuty, od pełnych godzin po co minutę, a po włączeniu „24 h” pod tarczą stoi pora dnia. W trybach odczytywania i łączenia możesz stuknąć „Rozwiąż na ekranie” i podać dziecku telefon, tablet lub komputer. Przy odczytywaniu dziecko wpisuje godzinę i minuty klawiaturą cyfr, a przy łączeniu stuka tarczę, potem jej zegar cyfrowy, i między nimi pojawia się kreska. Kartę sprawdza przyciskiem ✓, a za dobre rozwiązanie chwali je postać. | Depending on the mode, the child reads the time on a clock face with hands and writes it under the clock, draws the hands for the time given under an empty face, or draws a line from a clock face to a digital clock. The sheet has clock faces with the numbers 1–12: six for reading and drawing, five for matching. The level changes the minutes, from whole hours to every minute, and with ‘24 h’ switched on the time of day stands under the face. In reading and matching modes you can tap ‘Solve on screen’ and hand the child a phone, tablet or computer. When reading, the child types the hour and the minutes on a number keypad; when matching, the child taps a clock face, then its digital clock, and a line appears between them. They check the card with the ✓ button and the character praises a correct answer. | Según el modo, el niño lee la hora en un reloj de agujas y la escribe debajo, dibuja las agujas para la hora indicada debajo de un reloj vacío o une con una línea un reloj de agujas con uno digital. En la hoja hay relojes con los números del 1 al 12: seis para leer y dibujar, y cinco para unir. El nivel cambia los minutos, desde las horas en punto hasta minuto a minuto, y con «24 h» debajo del reloj aparece el momento del día. En los modos «Leer» y «Unir» puedes tocar «Resolver en pantalla» y darle al niño un móvil, una tableta o un ordenador. En «Leer», escribe la hora y los minutos con el teclado numérico; en «Unir», toca un reloj de agujas y después su reloj digital, y entre los dos aparece una línea. Comprueba la ficha con el botón ✓ y, si todo está bien, el personaje lo celebra. | ekran | `/es/how-it-works` |
| `page.cardDescription` | Wygeneruj kartę „{title}” i wydrukuj ją na kartce A4. | Generate the ‘{title}’ card and print it on A4 paper. | Genera la ficha «{title}» e imprímela en A4. | ekran | opis stron kart w wynikach wyszukiwarki |

<!-- prettier-ignore-end -->

## „Cómo funciona” (26)

<!-- prettier-ignore-start -->

| Klucz | Polski | Angielski | Hiszpański | Gdzie widać | Strona |
| --- | --- | --- | --- | --- | --- |
| `howItWorks.pageTitle` | PrintoKids - Jak to działa | PrintoKids - How it works | PrintoKids - Cómo funciona | ekran | `/es/how-it-works` |
| `howItWorks.heading` | Jak to działa | How it works | Cómo funciona | ekran | `/es/how-it-works` |
| `howItWorks.group.settings` | Ustawienia i zasady | Settings and rules | Ajustes y reglas | ekran | `/es/how-it-works` |
| `howItWorks.group.cards` | Karty | Cards | Fichas | ekran | `/es/how-it-works` |
| `howItWorks.group.goodToKnow` | Dobrze wiedzieć | Good to know | Conviene saber | ekran | `/es/how-it-works` |
| `howItWorks.openCard` | Otwórz {title} | Open {title} | Abrir: {title} | ekran | `/es/how-it-works` |
| `howItWorks.onScreen.title` | Karty na ekranie | Cards on screen | Fichas en pantalla | ekran | `/es/how-it-works` |
| `howItWorks.onScreen.intro` | Niektóre karty dziecko może rozwiązać na ekranie telefonu, tabletu albo komputera, bez drukowania. Ty wybierasz kartę, poziom i ustawienia, generujesz kartę i stukasz „Rozwiąż na ekranie”, a potem podajesz urządzenie dziecku. Widok gry zajmuje cały ekran i nie ma tekstu do czytania. Wyjdziesz z niego strzałką w lewym górnym rogu albo przyciskiem Wstecz; gdy gra trwa, najpierw zapyta, czy na pewno. | The child can solve some cards on the screen of a phone, tablet or computer, without printing. You choose the card, the level and the settings, generate the card and tap ‘Solve on screen’, then hand the device to the child. The game view fills the whole screen and has no text to read. You leave it with the arrow in the top left corner or the Back button; while a game is in progress, it first asks whether you are sure. | Algunas fichas se pueden resolver en la pantalla del móvil, la tableta o el ordenador, sin imprimir. Tú eliges la ficha, el nivel y los ajustes, generas la ficha, tocas «Resolver en pantalla» y le das el dispositivo al niño. El juego ocupa toda la pantalla y no tiene textos para leer. Para salir, usa la flecha de la esquina superior izquierda o el botón Atrás; si la partida no ha terminado, antes se te pedirá confirmación. | ekran | `/es/how-it-works` |
| `howItWorks.onScreen.play` | Dziecko stuka odpowiedzi, sprawdza kartę przyciskiem ✓, a za dobre rozwiązanie chwali je wybrana postać. Gra niczego nie zapisuje: ani w profilu, ani na urządzeniu, a wydruk karty działa jak zawsze. | The child taps the answers and checks the card with the ✓ button, and the chosen character praises a correct answer. The game saves nothing, neither in the profile nor on the device, and printing the card works as always. | El niño toca las respuestas y comprueba la ficha con el botón ✓; si todo está bien, el personaje elegido lo celebra. El juego no guarda nada, ni en el perfil ni en el dispositivo, y la ficha se puede imprimir como siempre. | ekran | `/es/how-it-works` |
| `howItWorks.onScreen.speaker` | Jeśli przeglądarka ma polski głos, obok strzałki wyjścia jest przycisk z głośnikiem: stuknięcie czyta na głos polecenie karty, drugie stuknięcie przerywa. Na karcie „Zegar” z godzinami 24 h mały głośnik czyta też porę dnia, na przykład „rano”. Bez polskiego głosu głośników nie ma. | If the browser has an English voice, there is a speaker button next to the exit arrow: one tap reads the card’s instruction aloud, a second tap stops it. On the ‘Clock’ card with 24-hour times, a small speaker also reads the part of the day, for example ‘in the morning’. Without an English voice there are no speaker buttons. | Si el navegador tiene una voz en español, junto a la flecha de salida hay un botón con un altavoz: al tocarlo, se lee en voz alta la instrucción de la ficha, y al tocarlo otra vez, la lectura se detiene. En la ficha «El reloj» con horas de 24 h, un altavoz pequeño lee también el momento del día, por ejemplo «de la mañana». Sin una voz en español no hay altavoces. | ekran | `/es/how-it-works` |
| `howItWorks.onScreen.cards` | Takie karty mają w katalogu tag „{tag}” na miniaturze, a przełącznik „{switch}” pod chipami nad katalogiem zostawia tylko je; działa razem z wybraną umiejętnością. Dziś to: {titles}. | These cards carry the ‘{tag}’ tag on their thumbnail in the catalogue, and the ‘{switch}’ switch under the chips above the catalogue shows only them; it works together with the chosen skill. Today they are: {titles}. | En el catálogo, estas fichas llevan la etiqueta «{tag}» en la miniatura, y el interruptor «{switch}», encima del catálogo, muestra solo esas fichas; se puede combinar con la habilidad elegida. Ahora mismo son: {titles}. | ekran | `/es/how-it-works` |
| `howItWorks.character.title` | Postać i własny obrazek | Character and your own picture | Personaje e imagen propia | ekran | `/es/how-it-works` |
| `howItWorks.character.onCards` | Na labiryncie postać stoi przy starcie. Na pozostałych kartach stoi przy zdaniu polecenia i „mówi” je w dymku. Postać jest ozdobą: nie zmienia zadania, odpowiedzi ani trudności i drukuje się w kolorze. | On the maze the character stands at the start. On the other cards it stands next to the instruction and ‘says’ it in a speech bubble. The character is a decoration: it does not change the task, the answer or the difficulty, and it prints in colour. | En el laberinto, el personaje está junto al inicio. En las demás fichas está junto a la instrucción y la «dice» en un bocadillo. El personaje es un adorno: no cambia el ejercicio, la respuesta ni la dificultad, y se imprime en color. | ekran | `/es/how-it-works` |
| `howItWorks.character.ownImage` | Zamiast postaci z katalogu możesz wybrać „Własny obrazek” na liście postaci: przy pasku „Postać” na karcie, przy tworzeniu profilu i przy ulubionej postaci. Wskaż plik z urządzenia, np. zdjęcie dziecka albo jego rysunek (JPEG, PNG, WebP albo HEIC, do 8 MB). Obrazek zostaje w przeglądarce i nie jest wysyłany na serwer. Może być też ulubioną postacią profilu. | Instead of a character from the catalogue you can choose ‘Your own picture’ in the character list: in the ‘Character’ choice on a card’s bar, when you create a profile and for the favourite character. Pick a file from your device, for example a photo of the child or one of their drawings (JPEG, PNG, WebP or HEIC, up to 8 MB). The picture stays in the browser and is not sent to a server. It can also be the profile’s favourite character. | En lugar de un personaje del catálogo, puedes elegir «Imagen propia» en la lista de personajes: en «Personaje», en la barra de la ficha, al crear un perfil y al elegir el personaje favorito. Elige un archivo de tu dispositivo, por ejemplo una foto del niño o un dibujo suyo (JPEG, PNG, WebP o HEIC, hasta 8 MB). La imagen se queda en el navegador y no se envía a ningún servidor. También puede ser el personaje favorito del perfil. | ekran | `/es/how-it-works` |
| `howItWorks.levels.title` | Poziomy | Levels | Niveles | ekran | `/es/how-it-works` |
| `howItWorks.levels.rules` | Poziom wybierasz na pasku każdej karty. Karta ma albo poziomy łatwy, średni i trudny, albo numery (Poziom 1, 2, 3…). Przy każdym poziomie jest krótki opis tego, co się zmienia. Poziomy nie oceniają dziecka, a numery i nazwy nie są porównywalne między kartami. Tylko na kartach „Labirynt”, „Symetria”, „Sekwencje” i „Dyktando graficzne” widać typowy wiek jako wskazówkę na pierwszy wybór. Poziomy każdej karty są w jej wierszu poniżej, w grupie „Karty”. | You choose the level on the bar of each card. A card has either easy, medium and hard levels or numbers (Level 1, 2, 3…). Each level has a short description of what changes. Levels do not grade the child, and the numbers and names cannot be compared between cards. Only the ‘Maze’, ‘Symmetry’, ‘Sequences’ and ‘Graphic dictation’ cards show a typical age, as a hint for your first choice. The levels of each card are in its row below, in the ‘Cards’ group. | El nivel se elige en la barra de cada ficha. Una ficha tiene los niveles fácil, medio y difícil, o bien números (Nivel 1, 2, 3…). Cada nivel lleva una breve descripción de lo que cambia. Los niveles no evalúan al niño, y los números y los nombres no se pueden comparar entre fichas. Solo en las fichas «Laberinto», «Simetría», «Secuencias» y «Dictado gráfico» se indica una edad habitual, como orientación para la primera elección. Los niveles de cada ficha están más abajo, en el grupo «Fichas». | ekran | `/es/how-it-works` |
| `howItWorks.profile.title` | Profil dziecka i ulubiona postać | Child profile and favourite character | Perfil del niño y personaje favorito | ekran | `/es/how-it-works` |
| `howItWorks.profile.remembers` | Profil to imię i ulubiona postać. Profil sam zapamiętuje ustawienia każdej karty z paska (poziom, kolory, kategorię i inne), więc przy następnej wizycie pasek jest taki, jak dziecko ostatnio go zostawiło. Każda zmiana zapisuje się od razu, bez przycisku „Zapisz”. Bez profilu urządzenie pamięta ostatnie ustawienia osobno dla każdej karty. Drukowanie nie wymaga profilu. | A profile is a name and a favourite character. The profile remembers the bar settings of each card by itself (level, colours, category and others), so on the next visit the bar is just as the child last left it. Every change is saved straight away, with no ‘Save’ button. Without a profile, the device remembers the last settings separately for each card. Printing does not need a profile. | Un perfil es un nombre y un personaje favorito. El perfil guarda automáticamente los ajustes de la barra de cada ficha (nivel, colores, categoría y otros), así que en la próxima visita la barra estará como la última vez. Cada cambio se guarda al momento, sin ningún botón «Guardar». Sin perfil, el dispositivo recuerda los últimos ajustes de cada ficha por separado. Para imprimir no hace falta un perfil. | ekran | `/es/how-it-works` |
| `howItWorks.profile.favorite` | Ulubiona postać zmienia się tylko wtedy, gdy zrobisz to jawnie: w oknie profilu albo wyborem „Ustaw jako ulubioną” pod listą postaci na pasku. Inna postać wybrana na pasku działa tylko do końca wizyty na tej stronie, a przy następnym wejściu wraca ulubiona. | The favourite character only changes when you change it on purpose: in the profile window or with ‘Set as favourite’ under the character list on the bar. A different character chosen on the bar lasts only until the end of your visit to that page, and the favourite comes back next time. | El personaje favorito solo cambia si lo cambias tú: en la ventana del perfil o con «Poner como favorito», debajo de la lista de personajes de la barra. Si eliges otro personaje en la barra, solo se usa hasta el final de tu visita a esa página; la próxima vez vuelve el favorito. | ekran | `/es/how-it-works` |
| `howItWorks.seasons.title` | Pory roku i wydarzenia specjalne | Seasons and special occasions | Estaciones del año y ocasiones especiales | ekran | `/es/how-it-works` |
| `howItWorks.seasons.windows` | Część postaci i kategorii obiektów jest na listach tylko w swoich dniach, według daty na urządzeniu. Wiosną (od 1 marca do 31 maja) lista postaci ma Bociana, Motyla i Pszczółkę, latem (od 1 czerwca do 31 sierpnia) Biedronkę i Kraba, jesienią (od 1 września do 30 listopada) Jeża, Lisa i Wiewiórkę. Od 1 grudnia do 6 stycznia dochodzą Mikołaj i Renifer, a pasek kategorii na kartach „Symetria”, „Nonogram”, „Dyktando graficzne” i „Skopiuj obrazek” ma kategorię „Boże Narodzenie”. Od 1 grudnia do końca lutego lista ma też Bałwanka, Pingwina i Niedźwiedzia polarnego, a pasek kategorię „Zima”. Od 1 marca do 31 maja pasek ma też kategorię „Wiosna” (pisanka, krokus, stokrotka, ul, tulipan, biedronka, bocian, konewka), a od 1 czerwca do 31 sierpnia kategorię „Lato” (słońce, arbuz, parasol plażowy, rozgwiazda, namiot, krab, żaglówka, wiaderko z łopatką, flaming, a także truskawka, ananas, latarnia morska i rożek z lodami). | Some characters and object categories are on the lists only on their own days, going by the date on the device. In spring (1 March to 31 May) the character list has the Stork, the Butterfly and the Bee, in summer (1 June to 31 August) the Ladybird and the Crab, and in autumn (1 September to 30 November) the Hedgehog, the Fox and the Squirrel. From 1 December to 6 January Father Christmas and the Reindeer join them, and the category bar on the ‘Symmetry’, ‘Nonogram’, ‘Graphic dictation’ and ‘Copy the picture’ cards has the ‘Christmas’ category. From 1 December to the end of February the list also has the Snowman, the Penguin and the Polar bear, and the bar has the ‘Winter’ category. From 1 March to 31 May the bar also has the ‘Spring’ category (Easter egg, crocus, daisy, beehive, tulip, ladybird, stork, watering can), and from 1 June to 31 August the ‘Summer’ category (sun, watermelon, beach umbrella, starfish, tent, crab, sailing boat, bucket and spade, flamingo, as well as strawberry, pineapple, lighthouse and ice-cream cone). | Algunos personajes y categorías de objetos solo aparecen en las listas en sus fechas, según el día que marca el dispositivo. En primavera (del 1 de marzo al 31 de mayo) están la cigüeña, la mariposa y la abeja; en verano (del 1 de junio al 31 de agosto), la mariquita y el cangrejo; en otoño (del 1 de septiembre al 30 de noviembre), el erizo, el zorro y la ardilla. Del 1 de diciembre al 6 de enero se suman Papá Noel y el reno, y en las fichas «Simetría», «Nonograma», «Dictado gráfico» y «Copia el dibujo» aparece la categoría «Navidad». Del 1 de diciembre a finales de febrero están también el muñeco de nieve, el pingüino y el oso polar, además de la categoría «Invierno». Del 1 de marzo al 31 de mayo aparece también la categoría «Primavera» (huevo de Pascua, croco, margarita, colmena, tulipán, mariquita, cigüeña y regadera) y, del 1 de junio al 31 de agosto, la categoría «Verano» (sol, sandía, sombrilla, estrella de mar, tienda de campaña, cangrejo, velero, cubo con pala y flamenco, y también fresa, piña, faro y cucurucho de helado). | ekran | `/es/how-it-works` |
| `howItWorks.seasons.events` | Wokół wydarzeń specjalnych lista postaci ma jeszcze postacie okazji, od dwóch tygodni przed dniem do dnia po nim: Babcię i Dziadka (Dzień Babci i Dziadka, od 7 do 23 stycznia), Misia i Amorka (Walentynki, od 31 stycznia do 15 lutego), Zajączka i Kurczaczka (Wielkanoc, od 8 marca do 30 kwietnia), Mamę (od 12 do 27 maja), Misia z balonem (Dzień Dziecka, od 18 maja do 2 czerwca), Tatę (od 9 do 24 czerwca), Sowę oraz Chłopca i Dziewczynkę z plecakiem (Pierwszy dzwonek, od 15 sierpnia do 7 września), Duszka, Nietoperza i Pająka na nitce (Dynioween, od 17 października do 1 listopada). Miś jest też na liście od 11 do 26 listopada, na Dzień Pluszowego Misia. | Around special occasions the character list also has characters for the occasion, from two weeks before the day until the day after it: Grandma and Grandpa (Grandparents’ Day, 7 to 23 January), the Teddy bear and Cupid (Valentine’s Day, 31 January to 15 February), the Bunny and the Chick (Easter, 8 March to 30 April), Mum (12 to 27 May), the Teddy bear with a balloon (Children’s Day, 18 May to 2 June), Dad (9 to 24 June), the Owl and the Boy and the Girl with a school bag (back to school, 15 August to 7 September), and the Ghost, the Bat and the Spider on a thread (Halloween, 17 October to 1 November). The Teddy bear is also on the list from 11 to 26 November, for Teddy Bear Day. | En torno a algunas ocasiones especiales, la lista tiene más personajes, desde dos semanas antes hasta el día siguiente: la abuela y el abuelo (del 7 al 23 de enero), el osito y Cupido (San Valentín, del 31 de enero al 15 de febrero), el conejito y el pollito (Pascua, del 8 de marzo al 30 de abril), mamá (del 12 al 27 de mayo), el osito con globo (del 18 de mayo al 2 de junio), papá (del 9 al 24 de junio), el búho y el niño y la niña con mochila (la vuelta al cole, del 15 de agosto al 7 de septiembre), y el fantasma, el murciélago y la araña en su hilo (Halloween, del 17 de octubre al 1 de noviembre). El osito está en la lista también del 11 al 26 de noviembre. | ekran | `/es/how-it-works` |
| `howItWorks.seasons.outside` | Poza swoimi dniami postać nie jest na liście, ale zapisana ulubiona albo ostatnio użyta zostaje, a „Wszystkie” przez cały rok losuje z pełnego katalogu obiektów. | Outside its days a character is not on the list, but a saved favourite or the last one used stays, and ‘All’ picks from the full catalogue of objects all year round. | Fuera de sus fechas, un personaje no está en la lista, pero se conserva si es el favorito guardado o el último que se ha usado. La opción «Todas» elige durante todo el año entre todos los objetos del catálogo. | ekran | `/es/how-it-works` |
| `howItWorks.data.title` | Twoje dane | Your data | Tus datos | ekran | `/es/how-it-works` |
| `howItWorks.data.onDevice` | Profile, ustawienia kart i własny obrazek zostają w przeglądarce na tym urządzeniu. Aplikacja nie ma kont i nie wysyła ich na serwer. | Profiles, card settings and your own picture stay in the browser on this device. The app has no accounts and does not send them to a server. | Los perfiles, los ajustes de las fichas y la imagen propia se quedan en el navegador de este dispositivo. La aplicación no tiene cuentas y no los envía a ningún servidor. | ekran | `/es/how-it-works` |
| `howItWorks.data.speaker` | Głośnik czyta stałe zdanie polecenia głosem przeglądarki. Gdy urządzenie nie ma lokalnego polskiego głosu, przeglądarka może wysłać to zdanie do swojej usługi głosu, a zdanie może zdradzić poziom i tryb karty. Tak samo jest ze słowem pory dnia na karcie „Zegar”. Aplikacja nie przekazuje jej profilu, imienia ani innych ustawień. | The speaker reads the fixed sentence of the instruction in the browser’s voice. When the device has no local English voice, the browser may send that sentence to its voice service, and the sentence may reveal the card’s level and mode. The same goes for the part of the day on the ‘Clock’ card. The app does not pass on the profile, the name or any other settings. | El altavoz lee la frase fija de la instrucción con la voz del navegador. Si el dispositivo no tiene una voz local en español, el navegador puede enviar esa frase a su servicio de voz, y la frase puede revelar el nivel y el modo de la ficha. Lo mismo ocurre con el momento del día en la ficha «El reloj». La aplicación no le transmite el perfil, el nombre ni otros ajustes. | ekran | `/es/how-it-works` |

<!-- prettier-ignore-end -->

## Polskie teksty poza słownikiem (wyjątki)

Przeszukane: `src` bez testów i bez `src/i18n/messages/pl*`. Nie znalazł się żaden tekst dla rodzica do przeniesienia. Zostaje:

| Gdzie                                               | Co i dlaczego                                                                                     |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `src/lib/money/currencies.ts`                       | „zł”: znak waluty, ten sam w obu językach (przycisk paska na obu stronach).                       |
| `src/i18n/messages/es/levels.ts`, `es/pages.ts`     | „złoty”, „zł”: nazwa waluty w hiszpańskim tekście.                                                |
| `src/lib/clock/engine.ts`                           | Nazwy przypadków `knownBad` (dane testu żywotności) z nazwą trybu („Połącz”).                     |
| `src/lib/clock/play.ts`                             | Komunikat błędu programisty z id trybu („Połącz”).                                                |
| `src/lib/odd-one-out/icons.ts`, `pictures.ts`       | Wewnętrzne nazwy ikon i kategorii rysunków; widok nazywa obrazek numerem („Dibujo 1.1”).          |
| `src/lib/pattern-lines/patterns.ts`                 | Wewnętrzne nazwy wzorów szlaczków.                                                                |
| `src/lib/shadows/families.ts`, `shadows/pictures/*` | Wewnętrzne nazwy rodzin, póz i części rysunków; widok nazywa je numerem („Dibujo 1”, „Sombra 1”). |
| Komentarze w całym `src`                            | Cytują polskie napisy i pojęcia domeny.                                                           |
