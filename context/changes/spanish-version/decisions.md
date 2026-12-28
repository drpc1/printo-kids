# Decyzje o tekstach (S-74, faza 1)

**Stan: teksty wybrane przez użytkowniczkę 2026-12-26. Żadnego nie sprawdziła osoba znająca hiszpański z Hiszpanii, więc każdy ma status „do sprawdzenia”.** Następne fazy mogą ruszyć, ale po poprawkach może być trzeba zbudować miniatury jeszcze raz.

Podgląd: [print-fit/index.html](print-fit/index.html). Pomiar: [print-fit/report.md](print-fit/report.md). Teksty i odrzucone warianty: [print-fit/texts.json](print-fit/texts.json).

Ponowny pomiar, np. gdy zmieni się układ dymka, z katalogu głównego repo:

```
node --experimental-strip-types context/changes/spanish-version/print-fit/measure.mts
```

## Odpowiedzi na pytania 1–5 z planu

| Nr  | Pytanie           | Decyzja                                                                                                                     |
| --- | ----------------- | --------------------------------------------------------------------------------------------------------------------------- |
| 1   | Zwrot             | „tú”, do dziecka i do rodzica                                                                                               |
| 2   | Dziecko w opisach | „el niño” jako forma ogólna; gdzie się da, zdanie bez tego słowa                                                            |
| 3   | Nazwy kart        | tabela „Tytuły kart”; zamiast propozycji „El intruso” i „Laberinto de números” są „Busca el intruso” i „Laberinto numérico” |
| 4   | Słowo na start    | „Inicio”; „Salida” znaczy też „wyjście”. W kółku Kodowania mieści się dopiero po fazie 2                                    |
| 5   | Godziny 1–3       | osobne słowo „de la madrugada”, przy 23 „de la noche”. Klucz powstanie w fazie 2                                            |

„Kto ma więcej” to „Dónde hay más dinero”, a nie „Quién tiene más”, bo karta porównuje wartość pieniędzy, a nie liczbę monet.

## Zasady języka

- Zwrot „tú” wszędzie, bez „vosotros” i „usted”.
- Słownictwo z Hiszpanii: ficha, cuadrícula, casilla, fila, columna, bloque, inicio, meta, aguja (zegara), móvil, ordenador. Lista jest do potwierdzenia.
- Parametry: „el perfil de {name}”, „nivel {level}”. Nazwy poziomów zgadzają się z „nivel”: fácil, medio, difícil.
- Bez słów z rodzajem dziecka („solo” / „sola”); zamiast nich „sin ayuda”.
- Pytania i wykrzyknienia mają oba znaki, a „¿” stoi na początku zdania. Tytuły kart nie zaczynają się od „¿”.
- Pory dnia: de la mañana (6–10), de la tarde (13–16 i 19–20), de la noche (23), de la madrugada (1–3).
- Kodowanie Zapisz mówi „escribe”, a nie „dibuja”: dziecko wpisuje strzałki w kratki pod planszą.

## Zależy od fazy 2

- **Kółko startu**: „Inicio” jest dziś według szacunku za szerokie o 0,5–0,7 mm na Poziomach 1–4. Mieści się przy czcionce 94–98% dzisiejszej.
- **`sheet.zegar.partOfDay.smallHours`**: tego klucza jeszcze nie ma. Słowo zmierzono w miejscu `sheet.zegar.partOfDay.night`.

## Do osoby z Hiszpanii

Oprócz całej listy warto zapytać osobno:

- czy „Grafomotricidad” jest zrozumiałe dla rodzica;
- czy „Sigue las flechas” pasuje do karty, na której dziecko w jednym trybie samo zapisuje strzałki;
- czy „pistas” (znaczki przy rzędach nonogramu) i „cenefa” (szlaczek) to słowa z przedszkola;
- jakie słowo pasuje przy 13 i 19–20;
- czy dzieci znają „·” i „:” jako znaki mnożenia i dzielenia.

## Teksty drukowane

Zapas to najmniejszy z pomiarów, w nawiasie miejsce, w którym jest najciaśniej.

| Klucz                                       | Wybrany tekst                                                                 | Znaczenie                                                                 | Zapas (mm)                                    | Kto przyjął               | Osoba z Hiszpanii |
| ------------------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------- | --------------------------------------------- | ------------------------- | ----------------- |
| `sheet.label.start`                         | Inicio                                                                        | Początek                                                                  | −0,7 (Kodowanie, Poziom 3, kółko bez postaci) | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `sheet.label.finish`                        | Meta                                                                          | Meta                                                                      | 6,6 (Labirynt, Poziom 1, na środku kolumny)   | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `sheet.symetria.instruction`                | Dibuja la otra mitad, como en un espejo.                                      | Narysuj drugą połowę, jak w lustrze.                                      | 23,0 (dymek, własny obrazek, 1 linia)         | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `sheet.sekwencje.instruction`               | ¿Qué va en la casilla vacía? Complétala.                                      | Co pasuje w puste pole? Uzupełnij je.                                     | 50,0 (bez postaci, 1 linia)                   | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `sheet.sudoku.instruction`                  | Completa las casillas vacías. No repitas nada en filas, columnas ni bloques.  | Uzupełnij puste pola. Nic nie powtarzaj w rzędach, kolumnach ani blokach. | 3,7 (dymek, własny obrazek, 2 linie)          | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `sheet.sudoku.use`                          | Usa:                                                                          | Użyj:                                                                     | 3,6 (ramka pod planszą sudoku)                | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `sheet.nonogram.instruction`                | Colorea según los números. ¿Qué se esconde?                                   | Koloruj według liczb. Co się ukryło?                                      | 39,5 (bez postaci, 1 linia)                   | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `sheet.nonogram.latwy.instruction`          | Colorea cada fila según las pistas.                                           | Pokoloruj każdy rząd według wskazówek.                                    | 39,2 (dymek, własny obrazek, 1 linia)         | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `sheet.dyktando.instruction`                | Empieza en el punto. Dibuja por las líneas siguiendo las flechas.             | Zacznij od kropki. Rysuj po liniach według strzałek.                      | 10,1 (dymek, własny obrazek, 2 linie)         | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `sheet.pieniadze.instruction`               | ¿Dónde hay más dinero? Escribe &lt;, &gt; o =.                                | Gdzie jest więcej pieniędzy? Wpisz &lt;, &gt; lub =.                      | 50,0 (bez postaci, 1 linia)                   | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `sheet.niepasuje.instruction`               | ¿Cuál es el intruso? Rodéalo.                                                 | Który jest intruzem? Zakreśl go.                                          | 87,5 (dymek, własny obrazek, 2 linie)         | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `sheet.kopiuj.instruction`                  | Copia el dibujo en la cuadrícula vacía.                                       | Przerysuj obrazek na pustą kratkę.                                        | 26,3 (dymek, własny obrazek, 1 linia)         | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `sheet.krzyzowka.instruction`               | Completa las cuentas en horizontal y en vertical.                             | Uzupełnij działania w poziomie i w pionie.                                | 0,9 (dymek, Krab, 1 linia)                    | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `sheet.odnajmniejszego.instruction`         | Numera de menor a mayor. Usa números o puntos.                                | Ponumeruj od najmniejszego do największego. Użyj liczb albo kropek.       | 40,5 (bez postaci, 1 linia)                   | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `sheet.cienie.instruction`                  | Une cada dibujo con su sombra.                                                | Połącz każdy obrazek z jego cieniem.                                      | 55,3 (dymek, własny obrazek, 1 linia)         | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `sheet.szlaczki.dots.instruction`           | Repasa los puntos con el lápiz.                                               | Poprowadź ołówek po kropkach.                                             | 52,1 (dymek, własny obrazek, 1 linia)         | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `sheet.szlaczki.dotsThenFree.instruction`   | Repasa los puntos y luego sigue sin ayuda.                                    | Poprowadź po kropkach, a potem rysuj dalej bez pomocy.                    | 16,6 (dymek, własny obrazek, 1 linia)         | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `sheet.szlaczki.line.instruction`           | Continúa la cenefa hasta el final de la línea.                                | Dokończ szlaczek do końca linii.                                          | 3,7 (dymek, własny obrazek, 1 linia)          | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `sheet.liczby.byOne.instruction`            | Sigue los números 1, 2, 3… del inicio a la meta.                              | Idź po liczbach 1, 2, 3… od startu do mety.                               | 4,2 (dymek, Krab, 1 linia)                    | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `sheet.liczby.byTwo.instruction`            | Cuenta de 2 en 2: 2, 4, 6… del inicio a la meta.                              | Licz co 2: 2, 4, 6… od startu do mety.                                    | 4,2 (dymek, Krab, 1 linia)                    | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `sheet.liczby.byFive.instruction`           | Cuenta de 5 en 5: 5, 10, 15… del inicio a la meta.                            | Licz co 5: 5, 10, 15… od startu do mety.                                  | 0,5 (dymek, Wiewiórka, 1 linia)               | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `sheet.zegar.odczytaj.instruction`          | ¿Qué hora es? Escríbela debajo del reloj.                                     | Która godzina? Wpisz ją pod zegarem.                                      | 46,5 (bez postaci, 1 linia)                   | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `sheet.zegar.dorysuj.instruction`           | Dibuja las agujas: la corta y la larga.                                       | Narysuj wskazówki: krótką i długą.                                        | 26,3 (dymek, własny obrazek, 1 linia)         | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `sheet.zegar.polacz.instruction`            | Une cada reloj con su hora.                                                   | Połącz każdy zegar z jego godziną.                                        | 65,0 (dymek, własny obrazek, 1 linia)         | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `sheet.zegar.partOfDay.morning`             | de la mañana                                                                  | rano                                                                      | 14,8 (Zegar Połącz, z postacią)               | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `sheet.zegar.partOfDay.afternoon`           | de la tarde                                                                   | po południu                                                               | 17,4 (Zegar Połącz, z postacią)               | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `sheet.zegar.partOfDay.evening`             | de la tarde                                                                   | po południu; hiszpański nie ma osobnego słowa na wieczór                  | 17,4 (Zegar Połącz, z postacią)               | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `sheet.zegar.partOfDay.night`               | de la noche                                                                   | w nocy, przed północą                                                     | 17,4 (Zegar Połącz, z postacią)               | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `sheet.kodowanie.zapisz.instruction`        | Busca el camino más corto a la meta. Escribe una flecha por cada paso.        | Znajdź najkrótszą drogę do mety. Zapisz jedną strzałkę na każdy krok.     | 35,9 (dymek, własny obrazek, 2 linie)         | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `sheet.kodowanie.zapisz.instructionGrouped` | Escribe el camino más corto a la meta. Pon el número de casillas y la flecha. | Zapisz najkrótszą drogę do mety. Wpisz liczbę kratek i strzałkę.          | 29,5 (dymek, własny obrazek, 2 linie)         | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `sheet.kodowanie.wykonaj.instruction`       | Sigue las flechas. Rodea el dibujo al que llegas.                             | Idź za strzałkami. Zakreśl obrazek, do którego dojdziesz.                 | 18,5 (bez postaci, 1 linia)                   | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `sheet.zegar.partOfDay.smallHours`          | de la madrugada                                                               | nad ranem, po północy                                                     | 7,0 (Zegar Połącz, z postacią)                | użytkowniczka, 2026-12-26 | do sprawdzenia    |

## Zdania głośnika

| Klucz                                  | Wybrany tekst                                                                       | Znaczenie                                                              | Zapas (mm) | Kto przyjął               | Osoba z Hiszpanii |
| -------------------------------------- | ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ---------- | ------------------------- | ----------------- |
| `speech.pieniadze.instruction`         | ¿Dónde hay más dinero? Pon el signo: mayor, menor o igual.                          | Gdzie jest więcej pieniędzy? Wstaw znak: większe, mniejsze albo równe. | bez limitu | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `speech.niepasuje.instruction`         | Elige el intruso de cada fila.                                                      | Wybierz intruza w każdym rzędzie.                                      | bez limitu | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `speech.odnajmniejszego.instruction`   | Ordena los dibujos de menor a mayor. Arrástralos con el dedo.                       | Ułóż obrazki od najmniejszego do największego. Przeciągnij je palcem.  | bez limitu | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `speech.liczby.byOne.instruction`      | Pasa el dedo por los números: uno, dos, tres, y así desde el inicio hasta la meta.  | Prowadź palcem po liczbach: jeden, dwa, trzy i tak od startu do mety.  | bez limitu | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `speech.liczby.byTwo.instruction`      | Cuenta de dos en dos: dos, cuatro, seis, y así desde el inicio hasta la meta.       | Licz co dwa: dwa, cztery, sześć i tak od startu do mety.               | bez limitu | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `speech.liczby.byFive.instruction`     | Cuenta de cinco en cinco: cinco, diez, quince, y así desde el inicio hasta la meta. | Licz co pięć: pięć, dziesięć, piętnaście i tak od startu do mety.      | bez limitu | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `speech.kodowanie.wykonaj.instruction` | Traza el camino que indican las flechas.                                            | Poprowadź drogę, którą wskazują strzałki.                              | bez limitu | użytkowniczka, 2026-12-26 | do sprawdzenia    |

## Tytuły kart

| Klucz                        | Wybrany tekst         | Znaczenie                                           | Limit słowa | Kto przyjął               | Osoba z Hiszpanii |
| ---------------------------- | --------------------- | --------------------------------------------------- | ----------- | ------------------------- | ----------------- |
| `card.cienie.title`          | Sombras               | Cienie                                              | w porządku  | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `card.dyktando.title`        | Dictado gráfico       | Dyktando graficzne                                  | w porządku  | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `card.kodowanie.title`       | Sigue las flechas     | Idź za strzałkami                                   | w porządku  | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `card.krzyzowka.title`       | Crucigrama matemático | Krzyżówka matematyczna                              | w porządku  | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `card.pieniadze.title`       | Dónde hay más dinero  | Gdzie jest więcej pieniędzy                         | w porządku  | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `card.niepasuje.title`       | Busca el intruso      | Znajdź intruza                                      | w porządku  | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `card.labirynt.title`        | Laberinto             | Labirynt                                            | w porządku  | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `card.liczby.title`          | Laberinto numérico    | Labirynt liczbowy                                   | w porządku  | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `card.nonogram.title`        | Nonograma             | Nonogram                                            | w porządku  | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `card.odnajmniejszego.title` | De menor a mayor      | Od najmniejszego do największego                    | w porządku  | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `card.sekwencje.title`       | Secuencias            | Sekwencje                                           | w porządku  | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `card.kopiuj.title`          | Copia el dibujo       | Skopiuj obrazek                                     | w porządku  | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `card.sudoku.title`          | Sudoku                | Sudoku                                              | w porządku  | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `card.symetria.title`        | Simetría              | Symetria                                            | w porządku  | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `card.szlaczki.title`        | Grafomotricidad       | Ćwiczenie ręki przed pisaniem (słowo z przedszkoli) | w porządku  | użytkowniczka, 2026-12-26 | do sprawdzenia    |
| `card.zegar.title`           | El reloj              | Zegar                                               | w porządku  | użytkowniczka, 2026-12-26 | do sprawdzenia    |

## Pozostałe teksty ekranu (faza 3)

Szkic agenta według zasad powyżej. Całość jest w `src/i18n/messages/es/`. Użytkowniczka ogląda go w kroku 3.6, a osoba znająca hiszpański z Hiszpanii sprawdza w fazie 5. Osobno warto zapytać o te słowa:

| Klucz                     | Tekst                        | Wątpliwość                                                                    |
| ------------------------- | ---------------------------- | ----------------------------------------------------------------------------- |
| `currency.pln.*`          | eslotis                      | forma słownikowa; w bankach bywa „zlotys”                                     |
| `play.empty`              | sin rellenar                 | bez rodzaju, bo stoi przy „casilla”, „hora” i „minutos”; czy brzmi naturalnie |
| `play.sudokuCellGiven`    | ya puesto                    | cyfra podana na planszy; czy lepiej „dado”                                    |
| `play.dial`               | Reloj de agujas              | tarcza; zamiast „esfera”                                                      |
| `mode.*.description`      | se escribe la hora…          | bezosobowo, żeby ominąć „el niño”                                             |
| `levels.sekwencje.*`      | series                       | karta nazywa się „Secuencias”                                                 |
| `levels.szlaczki.poziom4` | entre las líneas de la pauta | czy rodzic zna słowo „pauta” (liniatura)                                      |
| `levels.niepasuje.*`      | despista, despistan          | myli, mylą; czy lepiej „engaña”                                               |
| `money.level.*`           | la cantidad de piezas engaña | liczba sztuk myli; „piezas” czy „monedas y billetes”                          |
| `skill.spostrzegawczosc`  | Observación                  | czy lepiej „Atención”                                                         |
| `character.sowa`          | Búho                         | czy lepiej „Lechuza”                                                          |
| `character.mis`           | Osito                        | czy lepiej „Osito de peluche”                                                 |
| opisy kart                | el personaje lo celebra      | po polsku postać chwali dziecko; tak nie trzeba wybierać „le” albo „lo”       |

- Stopka „Danos tu opinión” prowadzi do hiszpańskiego formularza opinii (pytanie 8 z planu, GitHub 702). Jego teksty (`survey/form-texts.md`) i napisy na banerze (`survey/`) też ma zobaczyć osoba znająca hiszpański.
- „Cómo funciona” nie nazywa Dnia Babci i Dziadka, Dnia Dziecka ani Dnia Pluszowego Misia, tylko podaje postacie i daty (pytanie 11). Zostały nazwy: San Valentín, Pascua, vuelta al cole, Halloween.
- Tylko głos z Ameryki na urządzeniu: głośnik nim czyta (rekomendacja pytania 6).

## Próbny wydruk (faza 4)

**Pomiar w przeglądarce** (2026-12-27, Chromium na Windows, druk do PDF): 67 arkuszy, czyli 16 kart bez postaci, z krabem (najszerszy rysunek, więc najwęższy dymek) i z własnym obrazkiem, pięć najciaśniejszych także na poziomie z najdłuższym poleceniem, oraz cztery karty zegara z „24 h”.

- Każdy arkusz to jedna strona A4.
- Żaden napis nie wchodzi w margines 10 mm po bokach. W labiryncie podpis stoi równo z marginesem.
- Od napisu do krawędzi dymka jest co najmniej 11,8 mm (krzyżówka, krab).
- „Inicio” mieści się w kółku Kodowania na Poziomie 4.
- Na zegarze z „24 h” pojawiły się wszystkie cztery słowa, także „de la madrugada”.

Układ polecenia bez postaci zmienił się w fazie 4 niemieckiego (szeroka czcionka Linuksa). Po hiszpańsku „Sigue las flechas…” stoi teraz w dwóch liniach, a krzyżówka ma czcionkę 6,6 zamiast 7 mm. Zapasy w tabeli „Teksty drukowane” są sprzed tej zmiany.

**Na papierze i na urządzeniach (2026-12-27)**: użytkowniczka zrobiła próby ręczne kroków 3.6–3.8 i 4.4–4.6 i uznała, że wszystko wygląda dobrze. Region głosu na telefonach nie został podany.
