# Dopasowanie tekstów na kartce (S-72, faza 3)

Plik tworzy `scripts/print-fit-report.mjs`. Nie poprawiaj go ręcznie. Warianty do wyboru: [index.html](index.html), decyzje: [decisions.md](../decisions.md).

Szerokości są szacunkiem z liczby znaków, tym samym, którego używa układ kart: dymek i napisy × 0,52, polecenie bez postaci × 0,5. Prawdziwa czcionka zależy od systemu. Zdania są zwykle węższe od szacunku: w czcionkach Segoe UI (Windows), Arial i Roboto (Android) naprawdę nie mieszczą się tylko polecenia z przypadków 3 i 9 oraz napisy labiryntu z przypadku 13. Czcionki iPhone’a nie zmierzono.

Miejsce na tekst w dymku: własny obrazek 152,0 mm, najszersza postać (Krab) 158,9 mm, najwęższa postać (Mikołaj) 171,1 mm. Polecenie bez postaci: 190,0 mm.

Pomiarów: 314. Za szerokich: 34 (12 przypadków). Z zapasem poniżej 3 mm: 14. Razem przypadków do decyzji: 16.

## Przekroczenia i zapasy poniżej 3 mm

| Nr  | Język | Karta                         | Miejsce                              | Najszersza linia                                       | Szerokość (mm) | Limit (mm) | Zapas (mm) | Stan            |
| --- | ----- | ----------------------------- | ------------------------------------ | ------------------------------------------------------ | -------------- | ---------- | ---------- | --------------- |
| 1   | pl    | Symetria                      | własny obrazek                       | Dorysuj drugą połowę tak, jak w lustrze.               | 156,0          | 152,0      | −4,0       | **za szeroki**  |
| 1   | pl    | Symetria                      | najszersza postać (Krab)             | Dorysuj drugą połowę tak, jak w lustrze.               | 156,0          | 158,9      | 2,9        | zapas &lt; 3 mm |
| 2   | pl    | Sudoku                        | własny obrazek                       | Nic się nie powtarza w rzędzie, kolumnie i bloku.      | 158,0          | 152,0      | −6,0       | **za szeroki**  |
| 2   | pl    | Sudoku                        | najszersza postać (Krab)             | Nic się nie powtarza w rzędzie, kolumnie i bloku.      | 158,0          | 158,9      | 0,9        | zapas &lt; 3 mm |
| 3   | pl    | Szlaczki, Poziom 3            | własny obrazek                       | Poprowadź po kropkach, potem rysuj dalej sam.          | 175,5          | 152,0      | −23,5      | **za szeroki**  |
| 3   | pl    | Szlaczki, Poziom 3            | najszersza postać (Krab)             | Poprowadź po kropkach, potem rysuj dalej sam.          | 175,5          | 158,9      | −16,6      | **za szeroki**  |
| 3   | pl    | Szlaczki, Poziom 3            | najwęższa postać (Mikołaj)           | Poprowadź po kropkach, potem rysuj dalej sam.          | 175,5          | 171,1      | −4,4       | **za szeroki**  |
| 4   | pl    | Labirynt liczbowy, Poziom 1–4 | własny obrazek                       | Idź po liczbach 1, 2, 3… od startu do mety.            | 167,7          | 152,0      | −15,7      | **za szeroki**  |
| 4   | pl    | Labirynt liczbowy, Poziom 1–4 | najszersza postać (Krab)             | Idź po liczbach 1, 2, 3… od startu do mety.            | 167,7          | 158,9      | −8,8       | **za szeroki**  |
| 5   | pl    | Labirynt liczbowy, Poziom 6   | własny obrazek                       | Licz co 5: 5, 10, 15… od startu do mety.               | 156,0          | 152,0      | −4,0       | **za szeroki**  |
| 5   | pl    | Labirynt liczbowy, Poziom 6   | najszersza postać (Krab)             | Licz co 5: 5, 10, 15… od startu do mety.               | 156,0          | 158,9      | 2,9        | zapas &lt; 3 mm |
| 6   | pl    | Krzyżówka matematyczna        | bez postaci, 1 linia                 | Uzupełnij krzyżówkę. Działania czytaj w prawo i w dół. | 189,0          | 190,0      | 1,0        | zapas &lt; 3 mm |
| 7   | en    | Szlaczki, Poziom 3            | własny obrazek                       | Trace the dots, then carry on by yourself.             | 163,8          | 152,0      | −11,8      | **za szeroki**  |
| 7   | en    | Szlaczki, Poziom 3            | najszersza postać (Krab)             | Trace the dots, then carry on by yourself.             | 163,8          | 158,9      | −4,9       | **za szeroki**  |
| 8   | en    | Szlaczki, Poziom 4            | własny obrazek                       | Continue the pattern to the end of the line.           | 171,6          | 152,0      | −19,6      | **za szeroki**  |
| 8   | en    | Szlaczki, Poziom 4            | najszersza postać (Krab)             | Continue the pattern to the end of the line.           | 171,6          | 158,9      | −12,7      | **za szeroki**  |
| 8   | en    | Szlaczki, Poziom 4            | najwęższa postać (Mikołaj)           | Continue the pattern to the end of the line.           | 171,6          | 171,1      | −0,5       | **za szeroki**  |
| 9   | en    | Labirynt liczbowy, Poziom 1–4 | własny obrazek                       | Follow the numbers 1, 2, 3… from start to finish.      | 191,1          | 152,0      | −39,1      | **za szeroki**  |
| 9   | en    | Labirynt liczbowy, Poziom 1–4 | najszersza postać (Krab)             | Follow the numbers 1, 2, 3… from start to finish.      | 191,1          | 158,9      | −32,2      | **za szeroki**  |
| 9   | en    | Labirynt liczbowy, Poziom 1–4 | najwęższa postać (Mikołaj)           | Follow the numbers 1, 2, 3… from start to finish.      | 191,1          | 171,1      | −20,0      | **za szeroki**  |
| 10  | en    | Labirynt liczbowy, Poziom 5   | własny obrazek                       | Count in 2s: 2, 4, 6… from start to finish.            | 167,7          | 152,0      | −15,7      | **za szeroki**  |
| 10  | en    | Labirynt liczbowy, Poziom 5   | najszersza postać (Krab)             | Count in 2s: 2, 4, 6… from start to finish.            | 167,7          | 158,9      | −8,8       | **za szeroki**  |
| 11  | en    | Labirynt liczbowy, Poziom 6   | własny obrazek                       | Count in 5s: 5, 10, 15… from start to finish.          | 175,5          | 152,0      | −23,5      | **za szeroki**  |
| 11  | en    | Labirynt liczbowy, Poziom 6   | najszersza postać (Krab)             | Count in 5s: 5, 10, 15… from start to finish.          | 175,5          | 158,9      | −16,6      | **za szeroki**  |
| 11  | en    | Labirynt liczbowy, Poziom 6   | najwęższa postać (Mikołaj)           | Count in 5s: 5, 10, 15… from start to finish.          | 175,5          | 171,1      | −4,4       | **za szeroki**  |
| 12  | en    | Kodowanie, Zapisz, Poziom 1–3 | własny obrazek                       | Use arrows to show the shortest way to the finish.     | 161,2          | 152,0      | −9,2       | **za szeroki**  |
| 12  | en    | Kodowanie, Zapisz, Poziom 1–3 | najszersza postać (Krab)             | Use arrows to show the shortest way to the finish.     | 161,2          | 158,9      | −2,3       | **za szeroki**  |
| 13  | pl    | Labirynt, Poziom 2            | pod wyjściem w skrajnej kolumnie     | Meta                                                   | 14,6           | 17,3       | 1,4        | zapas &lt; 3 mm |
| 13  | pl    | Labirynt, Poziom 3            | pod wyjściem w skrajnej kolumnie     | Meta                                                   | 14,6           | 14,6       | 0,0        | zapas &lt; 3 mm |
| 13  | pl    | Labirynt, Poziom 4            | pod wyjściem w skrajnej kolumnie     | Meta                                                   | 14,6           | 12,7       | −0,9       | **za szeroki**  |
| 13  | pl    | Labirynt, Poziom 5            | pod wyjściem w skrajnej kolumnie     | Meta                                                   | 14,6           | 10,0       | −2,3       | **za szeroki**  |
| 13  | pl    | Labirynt, Poziom 6            | nad wejściem, kolumna 1 z 29         | Start                                                  | 18,2           | 6,6        | −5,8       | **za szeroki**  |
| 13  | pl    | Labirynt, Poziom 6            | pod wyjściem w skrajnej kolumnie     | Meta                                                   | 14,6           | 6,6        | −4,0       | **za szeroki**  |
| 13  | en    | Labirynt, Poziom 1            | pod wyjściem w skrajnej kolumnie     | Finish                                                 | 21,8           | 21,1       | −0,4       | **za szeroki**  |
| 13  | en    | Labirynt, Poziom 2            | pod wyjściem w skrajnej kolumnie     | Finish                                                 | 21,8           | 17,3       | −2,3       | **za szeroki**  |
| 13  | en    | Labirynt, Poziom 3            | pod wyjściem w skrajnej kolumnie     | Finish                                                 | 21,8           | 14,6       | −3,6       | **za szeroki**  |
| 13  | en    | Labirynt, Poziom 4            | pod wyjściem w skrajnej kolumnie     | Finish                                                 | 21,8           | 12,7       | −4,6       | **za szeroki**  |
| 13  | en    | Labirynt, Poziom 5            | pod wyjściem w skrajnej kolumnie     | Finish                                                 | 21,8           | 10,0       | −5,9       | **za szeroki**  |
| 13  | en    | Labirynt, Poziom 6            | nad wejściem, kolumna 1 z 29         | Start                                                  | 18,2           | 6,6        | −5,8       | **za szeroki**  |
| 13  | en    | Labirynt, Poziom 6            | pod wyjściem w skrajnej kolumnie     | Finish                                                 | 21,8           | 6,6        | −7,6       | **za szeroki**  |
| 14  | pl    | Kodowanie, Poziom 2           | w kółku, bez postaci                 | Start                                                  | 16,6           | 19,3       | 2,8        | zapas &lt; 3 mm |
| 14  | pl    | Kodowanie, Poziom 3           | w kółku, bez postaci                 | Start                                                  | 12,6           | 14,4       | 1,8        | zapas &lt; 3 mm |
| 14  | pl    | Kodowanie, Poziom 4           | w kółku, bez postaci                 | Start                                                  | 10,3           | 11,6       | 1,3        | zapas &lt; 3 mm |
| 14  | en    | Kodowanie, Poziom 2           | w kółku, bez postaci                 | Start                                                  | 16,6           | 19,3       | 2,8        | zapas &lt; 3 mm |
| 14  | en    | Kodowanie, Poziom 3           | w kółku, bez postaci                 | Start                                                  | 12,6           | 14,4       | 1,8        | zapas &lt; 3 mm |
| 14  | en    | Kodowanie, Poziom 4           | w kółku, bez postaci                 | Start                                                  | 10,3           | 11,6       | 1,3        | zapas &lt; 3 mm |
| 15  | en    | Zegar, Połącz, 24 h           | pod tarczą, do marginesu, z postacią | in the afternoon                                       | 41,6           | 46,0       | 2,2        | zapas &lt; 3 mm |
| 16  | pl    | Sudoku, kształty              | w ramce pod planszą                  | Użyj:                                                  | 13,0           | 14,0       | 1,0        | zapas &lt; 3 mm |

Przy napisach na środku kolumny (labirynt) zapas to odległość bliższego końca napisu od marginesu 10 mm.

## Wszystkie teksty i ich najciaśniejsze miejsce

| Klucz                                       | Język | Tekst                                                                     | Najciaśniej                                                                    | Zapas (mm) |
| ------------------------------------------- | ----- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | ---------- |
| `sheet.symetria.instruction`                | pl    | Dorysuj drugą połowę tak, jak w lustrze.                                  | Symetria: własny obrazek                                                       | −4,0       |
| `sheet.symetria.instruction`                | en    | Draw the other half, as in a mirror.                                      | Symetria: własny obrazek                                                       | 11,6       |
| `sheet.sekwencje.instruction`               | pl    | Co pasuje w puste pole? Uzupełnij.                                        | Sekwencje: bez postaci, 1 linia                                                | 71,0       |
| `sheet.sekwencje.instruction`               | en    | What goes in the empty box? Fill it in.                                   | Sekwencje: bez postaci, 1 linia                                                | 53,5       |
| `sheet.sudoku.instruction`                  | pl    | Uzupełnij puste pola. Nic się nie powtarza w rzędzie, kolumnie i bloku.   | Sudoku: własny obrazek                                                         | −6,0       |
| `sheet.sudoku.instruction`                  | en    | Fill in the empty squares. No repeats in any row, column or block.        | Sudoku: własny obrazek                                                         | 26,3       |
| `sheet.nonogram.instruction`                | pl    | Zamaluj kratki według liczb. Co się ukryło?                               | Nonogram, średni i trudny: bez postaci, 1 linia                                | 39,5       |
| `sheet.nonogram.instruction`                | en    | Colour the squares by the numbers. What is hiding?                        | Nonogram, średni i trudny: bez postaci, 1 linia                                | 15,0       |
| `sheet.nonogram.latwy.instruction`          | pl    | Pokoloruj każdy rząd według znaczków.                                     | Nonogram, łatwy: własny obrazek                                                | 7,7        |
| `sheet.nonogram.latwy.instruction`          | en    | Colour each row to match the markers.                                     | Nonogram, łatwy: własny obrazek                                                | 7,7        |
| `sheet.dyktando.instruction`                | pl    | Rysuj po liniach kratki według strzałek. Zacznij od kropki.               | Dyktando graficzne: własny obrazek                                             | 23,0       |
| `sheet.dyktando.instruction`                | en    | Start at the dot. Follow the arrows along the grid lines.                 | Dyktando graficzne: własny obrazek                                             | 26,3       |
| `sheet.pieniadze.instruction`               | pl    | Gdzie jest więcej pieniędzy? Wskaż &lt;, &gt; lub =.                      | Kto ma więcej: bez postaci, 1 linia                                            | 29,0       |
| `sheet.pieniadze.instruction`               | en    | Where is there more money? Write &lt;, &gt; or =.                         | Kto ma więcej: bez postaci, 1 linia                                            | 39,5       |
| `sheet.niepasuje.instruction`               | pl    | Który nie pasuje? Zakreśl go.                                             | Który nie pasuje: bez postaci, 1 linia                                         | 88,5       |
| `sheet.niepasuje.instruction`               | en    | Which is the odd one out? Circle it.                                      | Który nie pasuje: bez postaci, 1 linia                                         | 64,0       |
| `sheet.kopiuj.instruction`                  | pl    | Przerysuj obrazek na pustą kratkę.                                        | Skopiuj obrazek: własny obrazek                                                | 19,4       |
| `sheet.kopiuj.instruction`                  | en    | Copy the picture onto the empty grid.                                     | Skopiuj obrazek: własny obrazek                                                | 7,7        |
| `sheet.krzyzowka.instruction`               | pl    | Uzupełnij krzyżówkę. Działania czytaj w prawo i w dół.                    | Krzyżówka matematyczna: bez postaci, 1 linia                                   | 1,0        |
| `sheet.krzyzowka.instruction`               | en    | Fill in the crossword. Read the sums across and down.                     | Krzyżówka matematyczna: bez postaci, 1 linia                                   | 4,5        |
| `sheet.odnajmniejszego.instruction`         | pl    | Ponumeruj od najmniejszego. Cyfrą albo kropkami.                          | Od najmniejszego: bez postaci, 1 linia                                         | 34,0       |
| `sheet.odnajmniejszego.instruction`         | en    | Number them from the smallest. Use digits or dots.                        | Od najmniejszego: bez postaci, 1 linia                                         | 27,5       |
| `sheet.cienie.instruction`                  | pl    | Połącz każdy obrazek z jego cieniem.                                      | Cienie: własny obrazek                                                         | 11,6       |
| `sheet.cienie.instruction`                  | en    | Match each picture to its shadow.                                         | Cienie: własny obrazek                                                         | 23,3       |
| `sheet.szlaczki.dots.instruction`           | pl    | Prowadź ołówek po kropkach.                                               | Szlaczki, Poziom 1–2: własny obrazek                                           | 46,7       |
| `sheet.szlaczki.dots.instruction`           | en    | Trace the dots with a pencil.                                             | Szlaczki, Poziom 1–2: własny obrazek                                           | 38,9       |
| `sheet.szlaczki.dotsThenFree.instruction`   | pl    | Poprowadź po kropkach, potem rysuj dalej sam.                             | Szlaczki, Poziom 3: własny obrazek                                             | −23,5      |
| `sheet.szlaczki.dotsThenFree.instruction`   | en    | Trace the dots, then carry on by yourself.                                | Szlaczki, Poziom 3: własny obrazek                                             | −11,8      |
| `sheet.szlaczki.line.instruction`           | pl    | Dokończ szlaczek do końca linii.                                          | Szlaczki, Poziom 4: własny obrazek                                             | 27,2       |
| `sheet.szlaczki.line.instruction`           | en    | Continue the pattern to the end of the line.                              | Szlaczki, Poziom 4: własny obrazek                                             | −19,6      |
| `sheet.liczby.byOne.instruction`            | pl    | Idź po liczbach 1, 2, 3… od startu do mety.                               | Labirynt liczbowy, Poziom 1–4: własny obrazek                                  | −15,7      |
| `sheet.liczby.byOne.instruction`            | en    | Follow the numbers 1, 2, 3… from start to finish.                         | Labirynt liczbowy, Poziom 1–4: własny obrazek                                  | −39,1      |
| `sheet.liczby.byTwo.instruction`            | pl    | Licz co 2: 2, 4, 6… od startu do mety.                                    | Labirynt liczbowy, Poziom 5: własny obrazek                                    | 3,8        |
| `sheet.liczby.byTwo.instruction`            | en    | Count in 2s: 2, 4, 6… from start to finish.                               | Labirynt liczbowy, Poziom 5: własny obrazek                                    | −15,7      |
| `sheet.liczby.byFive.instruction`           | pl    | Licz co 5: 5, 10, 15… od startu do mety.                                  | Labirynt liczbowy, Poziom 6: własny obrazek                                    | −4,0       |
| `sheet.liczby.byFive.instruction`           | en    | Count in 5s: 5, 10, 15… from start to finish.                             | Labirynt liczbowy, Poziom 6: własny obrazek                                    | −23,5      |
| `sheet.zegar.odczytaj.instruction`          | pl    | Która godzina? Wpisz pod zegarem.                                         | Zegar, Odczytaj: bez postaci, 1 linia                                          | 74,5       |
| `sheet.zegar.odczytaj.instruction`          | en    | What time is it? Write it under the clock.                                | Zegar, Odczytaj: bez postaci, 1 linia                                          | 43,0       |
| `sheet.zegar.dorysuj.instruction`           | pl    | Dorysuj wskazówki: krótką i długą.                                        | Zegar, Dorysuj: własny obrazek                                                 | 19,4       |
| `sheet.zegar.dorysuj.instruction`           | en    | Draw the short hand and the long hand.                                    | Zegar, Dorysuj: własny obrazek                                                 | 3,8        |
| `sheet.zegar.polacz.instruction`            | pl    | Połącz zegar z tą samą godziną.                                           | Zegar, Połącz: własny obrazek                                                  | 31,1       |
| `sheet.zegar.polacz.instruction`            | en    | Match each clock to its time.                                             | Zegar, Połącz: własny obrazek                                                  | 38,9       |
| `sheet.kodowanie.zapisz.instruction`        | pl    | Zapisz strzałkami najkrótszą drogę do mety. Jedna strzałka to jeden krok. | Kodowanie, Zapisz, Poziom 1–3: własny obrazek                                  | 13,4       |
| `sheet.kodowanie.zapisz.instruction`        | en    | Use arrows to show the shortest way to the finish. One arrow is one step. | Kodowanie, Zapisz, Poziom 1–3: własny obrazek                                  | −9,2       |
| `sheet.kodowanie.zapisz.instructionGrouped` | pl    | Zapisz najkrótszą drogę do mety. Liczba kratek i strzałka.                | Kodowanie, Zapisz, Poziom 4: własny obrazek                                    | 48,8       |
| `sheet.kodowanie.zapisz.instructionGrouped` | en    | Write the shortest way to the finish. Number of squares and an arrow.     | Kodowanie, Zapisz, Poziom 4: własny obrazek                                    | 32,7       |
| `sheet.kodowanie.wykonaj.instruction`       | pl    | Idź za strzałkami. Zakreśl, dokąd dojdziesz.                              | Kodowanie, Wykonaj: bez postaci, 1 linia                                       | 36,0       |
| `sheet.kodowanie.wykonaj.instruction`       | en    | Follow the arrows. Circle where you end up.                               | Kodowanie, Wykonaj: bez postaci, 1 linia                                       | 39,5       |
| `sheet.label.start`                         | pl    | Start                                                                     | Labirynt, Poziom 6: nad wejściem, kolumna 1 z 29                               | −5,8       |
| `sheet.label.start`                         | en    | Start                                                                     | Labirynt, Poziom 6: nad wejściem, kolumna 1 z 29                               | −5,8       |
| `sheet.label.finish`                        | pl    | Meta                                                                      | Labirynt, Poziom 6: pod wyjściem w skrajnej kolumnie                           | −4,0       |
| `sheet.label.finish`                        | en    | Finish                                                                    | Labirynt, Poziom 6: pod wyjściem w skrajnej kolumnie                           | −7,6       |
| `sheet.sudoku.use`                          | pl    | Użyj:                                                                     | Sudoku, kształty: w ramce pod planszą                                          | 1,0        |
| `sheet.sudoku.use`                          | en    | Use:                                                                      | Sudoku, kształty: w ramce pod planszą                                          | 3,6        |
| `sheet.zegar.partOfDay.afternoon`           | pl    | po południu                                                               | Zegar, Połącz, 24 h: pod tarczą, do sąsiedniej tarczy albo kropki, bez postaci | 4,0        |
| `sheet.zegar.partOfDay.afternoon`           | en    | in the afternoon                                                          | Zegar, Połącz, 24 h: pod tarczą, do marginesu, z postacią                      | 2,2        |
| `sheet.zegar.partOfDay.morning`             | pl    | rano                                                                      | Zegar, Połącz, 24 h: pod tarczą, do sąsiedniej tarczy albo kropki, z postacią  | 4,1        |
| `sheet.zegar.partOfDay.morning`             | en    | in the morning                                                            | Zegar, Połącz, 24 h: pod tarczą, do sąsiedniej tarczy albo kropki, z postacią  | 4,1        |
| `sheet.zegar.partOfDay.evening`             | pl    | wieczorem                                                                 | Zegar, Połącz, 24 h: pod tarczą, do sąsiedniej tarczy albo kropki, bez postaci | 4,0        |
| `sheet.zegar.partOfDay.evening`             | en    | in the evening                                                            | Zegar, Połącz, 24 h: pod tarczą, do sąsiedniej tarczy albo kropki, bez postaci | 4,0        |
| `sheet.zegar.partOfDay.night`               | pl    | w nocy                                                                    | Zegar, Połącz, 24 h: pod tarczą, do sąsiedniej tarczy albo kropki, bez postaci | 4,0        |
| `sheet.zegar.partOfDay.night`               | en    | at night                                                                  | Zegar, Połącz, 24 h: pod tarczą, do sąsiedniej tarczy albo kropki, bez postaci | 4,0        |
