# Dopasowanie hiszpańskich tekstów (S-74, faza 1)

Plik tworzy `measure.mts` z `texts.json`. Nie poprawiaj go ręcznie. Podgląd: [index.html](index.html).

Kluczy: 31 `sheet.*`, 7 `speech.*`, 16 tytułów kart i jedno słowo z fazy 2. Wariantów: 72. Wytłuszczony wariant to wybrany albo, przed wyborem, proponowany.

Szerokości w milimetrach są szacunkiem z liczby znaków, tym samym, którego używa układ kart. Dymek sprawdzony z 39 postaciami i własnym obrazkiem; w tabeli jest najgorszy z nich. Linia dymka, która się nie mieści w 6,2 mm, dostaje mniejszą czcionkę z 3 mm zapasu, a najmniejsza dozwolona to 5,5 mm.

**Wynik: każdy proponowany tekst przechodzi, z wyjątkiem kółka startu, które czeka na fazę 2.**

## Teksty drukowane

| Klucz                                       | Wariant | Najszersza linia                                      | Znaki | Miejsce                                | Czcionka | Szerokość | Limit | Zapas | Stan                            |
| ------------------------------------------- | ------- | ----------------------------------------------------- | ----- | -------------------------------------- | -------- | --------- | ----- | ----- | ------------------------------- |
| `sheet.label.start`                         | **a**   | Inicio                                                | 6     | Labirynt, Poziom 1, na środku kolumny  | 7,0      | 21,8      | 190,0 | 168,2 | mieści się                      |
| `sheet.label.start`                         | **a**   | Inicio                                                | 6     | Labirynt liczbowy, Poziom 4            | 5,5      | 17,2      | 23,8  | 6,6   | mieści się                      |
| `sheet.label.start`                         | **a**   | Inicio                                                | 6     | Kodowanie, Poziom 1, kółko bez postaci | 7,5      | 23,3      | 22,9  | −0,5  | **za szeroki, naprawia faza 2** |
| `sheet.label.start`                         | **a**   | Inicio                                                | 6     | Kodowanie, Poziom 2, kółko bez postaci | 6,4      | 19,9      | 19,3  | −0,6  | **za szeroki, naprawia faza 2** |
| `sheet.label.start`                         | **a**   | Inicio                                                | 6     | Kodowanie, Poziom 3, kółko bez postaci | 4,8      | 15,1      | 14,4  | −0,7  | **za szeroki, naprawia faza 2** |
| `sheet.label.start`                         | **a**   | Inicio                                                | 6     | Kodowanie, Poziom 4, kółko bez postaci | 4,0      | 12,4      | 11,6  | −0,7  | **za szeroki, naprawia faza 2** |
| `sheet.label.start`                         | b       | Salida                                                | 6     | Labirynt, Poziom 1, na środku kolumny  | 7,0      | 21,8      | 190,0 | 168,2 | mieści się                      |
| `sheet.label.start`                         | b       | Salida                                                | 6     | Labirynt liczbowy, Poziom 4            | 5,5      | 17,2      | 23,8  | 6,6   | mieści się                      |
| `sheet.label.start`                         | b       | Salida                                                | 6     | Kodowanie, Poziom 1, kółko bez postaci | 7,5      | 23,3      | 22,9  | −0,5  | **za szeroki, naprawia faza 2** |
| `sheet.label.start`                         | b       | Salida                                                | 6     | Kodowanie, Poziom 2, kółko bez postaci | 6,4      | 19,9      | 19,3  | −0,6  | **za szeroki, naprawia faza 2** |
| `sheet.label.start`                         | b       | Salida                                                | 6     | Kodowanie, Poziom 3, kółko bez postaci | 4,8      | 15,1      | 14,4  | −0,7  | **za szeroki, naprawia faza 2** |
| `sheet.label.start`                         | b       | Salida                                                | 6     | Kodowanie, Poziom 4, kółko bez postaci | 4,0      | 12,4      | 11,6  | −0,7  | **za szeroki, naprawia faza 2** |
| `sheet.label.finish`                        | **a**   | Meta                                                  | 4     | Labirynt, Poziom 1, na środku kolumny  | 7,0      | 14,6      | 21,1  | 6,6   | mieści się                      |
| `sheet.label.finish`                        | **a**   | Meta                                                  | 4     | Labirynt liczbowy, Poziom 4            | 5,5      | 11,4      | 23,8  | 12,3  | mieści się                      |
| `sheet.symetria.instruction`                | **a**   | Dibuja la otra mitad, como en un espejo.              | 40    | dymek, własny obrazek, 1 linia         | 6,2      | 129,0     | 152,0 | 23,0  | mieści się                      |
| `sheet.symetria.instruction`                | **a**   | Dibuja la otra mitad, como en un espejo.              | 40    | bez postaci, 1 linia                   | 7,0      | 140,0     | 190,0 | 50,0  | mieści się                      |
| `sheet.sekwencje.instruction`               | **a**   | ¿Qué va en la casilla vacía?                          | 28    | dymek, własny obrazek, 2 linie         | 6,2      | 90,3      | 152,0 | 61,7  | mieści się                      |
| `sheet.sekwencje.instruction`               | **a**   | ¿Qué va en la casilla vacía? Complétala.              | 40    | bez postaci, 1 linia                   | 7,0      | 140,0     | 190,0 | 50,0  | mieści się                      |
| `sheet.sudoku.instruction`                  | **a**   | No repitas nada en filas, columnas ni bloques.        | 46    | dymek, własny obrazek, 2 linie         | 6,2      | 148,3     | 152,0 | 3,7   | mieści się                      |
| `sheet.sudoku.instruction`                  | **a**   | No repitas nada en filas, columnas ni bloques.        | 46    | bez postaci, 2 linie                   | 6,5      | 149,5     | 190,0 | 40,5  | mieści się                      |
| `sheet.sudoku.instruction`                  | b       | Nada se repite en una fila, columna o bloque.         | 45    | dymek, własny obrazek, 2 linie         | 6,2      | 145,1     | 152,0 | 6,9   | mieści się                      |
| `sheet.sudoku.instruction`                  | b       | Nada se repite en una fila, columna o bloque.         | 45    | bez postaci, 2 linie                   | 6,5      | 146,3     | 190,0 | 43,8  | mieści się                      |
| `sheet.sudoku.use`                          | **a**   | Usa:                                                  | 4     | ramka pod planszą sudoku               | 5,0      | 10,4      | 14,0  | 3,6   | mieści się                      |
| `sheet.nonogram.instruction`                | **a**   | Colorea según los números.                            | 26    | dymek, własny obrazek, 2 linie         | 6,2      | 83,8      | 152,0 | 68,2  | mieści się                      |
| `sheet.nonogram.instruction`                | **a**   | Colorea según los números. ¿Qué se esconde?           | 43    | bez postaci, 1 linia                   | 7,0      | 150,5     | 190,0 | 39,5  | mieści się                      |
| `sheet.nonogram.latwy.instruction`          | **a**   | Colorea cada fila según las pistas.                   | 35    | dymek, własny obrazek, 1 linia         | 6,2      | 112,8     | 152,0 | 39,2  | mieści się                      |
| `sheet.nonogram.latwy.instruction`          | **a**   | Colorea cada fila según las pistas.                   | 35    | bez postaci, 1 linia                   | 7,0      | 122,5     | 190,0 | 67,5  | mieści się                      |
| `sheet.dyktando.instruction`                | **a**   | Dibuja por las líneas siguiendo las flechas.          | 44    | dymek, własny obrazek, 2 linie         | 6,2      | 141,9     | 152,0 | 10,1  | mieści się                      |
| `sheet.dyktando.instruction`                | **a**   | Dibuja por las líneas siguiendo las flechas.          | 44    | bez postaci, 2 linie                   | 7,0      | 154,0     | 190,0 | 36,0  | mieści się                      |
| `sheet.dyktando.instruction`                | b       | Sigue las flechas por las líneas de la cuadrícula.    | 50    | dymek, własny obrazek, 2 linie         | 5,7      | 148,2     | 152,0 | 3,8   | mieści się                      |
| `sheet.dyktando.instruction`                | b       | Sigue las flechas por las líneas de la cuadrícula.    | 50    | bez postaci, 2 linie                   | 7,0      | 175,0     | 190,0 | 15,0  | mieści się                      |
| `sheet.pieniadze.instruction`               | **a**   | ¿Dónde hay más dinero?                                | 22    | dymek, własny obrazek, 2 linie         | 6,2      | 70,9      | 152,0 | 81,1  | mieści się                      |
| `sheet.pieniadze.instruction`               | **a**   | ¿Dónde hay más dinero? Escribe &lt;, &gt; o =.        | 40    | bez postaci, 1 linia                   | 7,0      | 140,0     | 190,0 | 50,0  | mieści się                      |
| `sheet.niepasuje.instruction`               | **a**   | ¿Cuál es el intruso?                                  | 20    | dymek, własny obrazek, 2 linie         | 6,2      | 64,5      | 152,0 | 87,5  | mieści się                      |
| `sheet.niepasuje.instruction`               | **a**   | ¿Cuál es el intruso? Rodéalo.                         | 29    | bez postaci, 1 linia                   | 7,0      | 101,5     | 190,0 | 88,5  | mieści się                      |
| `sheet.kopiuj.instruction`                  | **a**   | Copia el dibujo en la cuadrícula vacía.               | 39    | dymek, własny obrazek, 1 linia         | 6,2      | 125,7     | 152,0 | 26,3  | mieści się                      |
| `sheet.kopiuj.instruction`                  | **a**   | Copia el dibujo en la cuadrícula vacía.               | 39    | bez postaci, 1 linia                   | 7,0      | 136,5     | 190,0 | 53,5  | mieści się                      |
| `sheet.krzyzowka.instruction`               | **a**   | Completa las cuentas en horizontal y en vertical.     | 49    | dymek, Krab, 1 linia                   | 6,2      | 158,0     | 158,9 | 0,9   | zapas poniżej 3 mm              |
| `sheet.krzyzowka.instruction`               | **a**   | Completa las cuentas en horizontal y en vertical.     | 49    | bez postaci, 1 linia                   | 7,0      | 171,5     | 190,0 | 18,5  | mieści się                      |
| `sheet.krzyzowka.instruction`               | b       | Completa el crucigrama en horizontal y en vertical.   | 51    | dymek, Duszek, 1 linia                 | 6,2      | 164,4     | 164,4 | 0,0   | zapas poniżej 3 mm              |
| `sheet.krzyzowka.instruction`               | b       | Completa el crucigrama en horizontal y en vertical.   | 51    | bez postaci, 1 linia                   | 7,0      | 178,5     | 190,0 | 11,5  | mieści się                      |
| `sheet.krzyzowka.instruction`               | c       | Lee hacia la derecha y abajo.                         | 29    | dymek, własny obrazek, 2 linie         | 6,2      | 93,5      | 152,0 | 58,5  | mieści się                      |
| `sheet.krzyzowka.instruction`               | c       | Completa el crucigrama. Lee hacia la derecha y abajo. | 53    | bez postaci, 1 linia                   | 7,0      | 185,5     | 190,0 | 4,5   | mieści się                      |
| `sheet.odnajmniejszego.instruction`         | **a**   | Numera de menor a mayor.                              | 24    | dymek, własny obrazek, 2 linie         | 6,2      | 77,4      | 152,0 | 74,6  | mieści się                      |
| `sheet.odnajmniejszego.instruction`         | **a**   | Numera de menor a mayor. Usa números o puntos.        | 46    | bez postaci, 1 linia                   | 6,5      | 149,5     | 190,0 | 40,5  | mieści się                      |
| `sheet.cienie.instruction`                  | **a**   | Une cada dibujo con su sombra.                        | 30    | dymek, własny obrazek, 1 linia         | 6,2      | 96,7      | 152,0 | 55,3  | mieści się                      |
| `sheet.cienie.instruction`                  | **a**   | Une cada dibujo con su sombra.                        | 30    | bez postaci, 1 linia                   | 6,5      | 97,5      | 190,0 | 92,5  | mieści się                      |
| `sheet.szlaczki.dots.instruction`           | **a**   | Repasa los puntos con el lápiz.                       | 31    | dymek, własny obrazek, 1 linia         | 6,2      | 99,9      | 152,0 | 52,1  | mieści się                      |
| `sheet.szlaczki.dots.instruction`           | **a**   | Repasa los puntos con el lápiz.                       | 31    | bez postaci, 1 linia                   | 7,0      | 108,5     | 190,0 | 81,5  | mieści się                      |
| `sheet.szlaczki.dotsThenFree.instruction`   | **a**   | Repasa los puntos y luego sigue sin ayuda.            | 42    | dymek, własny obrazek, 1 linia         | 6,2      | 135,4     | 152,0 | 16,6  | mieści się                      |
| `sheet.szlaczki.dotsThenFree.instruction`   | **a**   | Repasa los puntos y luego sigue sin ayuda.            | 42    | bez postaci, 1 linia                   | 7,0      | 147,0     | 190,0 | 43,0  | mieści się                      |
| `sheet.szlaczki.line.instruction`           | **a**   | Continúa la cenefa hasta el final de la línea.        | 46    | dymek, własny obrazek, 1 linia         | 6,2      | 148,3     | 152,0 | 3,7   | mieści się                      |
| `sheet.szlaczki.line.instruction`           | **a**   | Continúa la cenefa hasta el final de la línea.        | 46    | bez postaci, 1 linia                   | 7,0      | 161,0     | 190,0 | 29,0  | mieści się                      |
| `sheet.liczby.byOne.instruction`            | **a**   | Sigue los números 1, 2, 3… del inicio a la meta.      | 48    | dymek, Krab, 1 linia                   | 6,2      | 154,8     | 158,9 | 4,2   | mieści się                      |
| `sheet.liczby.byOne.instruction`            | **a**   | Sigue los números 1, 2, 3… del inicio a la meta.      | 48    | bez postaci, 1 linia                   | 6,5      | 156,0     | 190,0 | 34,0  | mieści się                      |
| `sheet.liczby.byTwo.instruction`            | **a**   | Cuenta de 2 en 2: 2, 4, 6… del inicio a la meta.      | 48    | dymek, Krab, 1 linia                   | 6,2      | 154,8     | 158,9 | 4,2   | mieści się                      |
| `sheet.liczby.byTwo.instruction`            | **a**   | Cuenta de 2 en 2: 2, 4, 6… del inicio a la meta.      | 48    | bez postaci, 1 linia                   | 6,5      | 156,0     | 190,0 | 34,0  | mieści się                      |
| `sheet.liczby.byFive.instruction`           | **a**   | Cuenta de 5 en 5: 5, 10, 15… del inicio a la meta.    | 50    | dymek, Wiewiórka, 1 linia              | 6,2      | 161,2     | 161,8 | 0,5   | zapas poniżej 3 mm              |
| `sheet.liczby.byFive.instruction`           | **a**   | Cuenta de 5 en 5: 5, 10, 15… del inicio a la meta.    | 50    | bez postaci, 1 linia                   | 6,5      | 162,5     | 190,0 | 27,5  | mieści się                      |
| `sheet.zegar.odczytaj.instruction`          | **a**   | Escríbela debajo del reloj.                           | 27    | dymek, własny obrazek, 2 linie         | 6,2      | 87,0      | 152,0 | 65,0  | mieści się                      |
| `sheet.zegar.odczytaj.instruction`          | **a**   | ¿Qué hora es? Escríbela debajo del reloj.             | 41    | bez postaci, 1 linia                   | 7,0      | 143,5     | 190,0 | 46,5  | mieści się                      |
| `sheet.zegar.dorysuj.instruction`           | **a**   | Dibuja las agujas: la corta y la larga.               | 39    | dymek, własny obrazek, 1 linia         | 6,2      | 125,7     | 152,0 | 26,3  | mieści się                      |
| `sheet.zegar.dorysuj.instruction`           | **a**   | Dibuja las agujas: la corta y la larga.               | 39    | bez postaci, 1 linia                   | 7,0      | 136,5     | 190,0 | 53,5  | mieści się                      |
| `sheet.zegar.polacz.instruction`            | **a**   | Une cada reloj con su hora.                           | 27    | dymek, własny obrazek, 1 linia         | 6,2      | 87,0      | 152,0 | 65,0  | mieści się                      |
| `sheet.zegar.polacz.instruction`            | **a**   | Une cada reloj con su hora.                           | 27    | bez postaci, 1 linia                   | 7,0      | 94,5      | 190,0 | 95,5  | mieści się                      |
| `sheet.zegar.partOfDay.morning`             | **a**   | de la mañana                                          | 12    | Zegar Połącz, z postacią               | 5,0      | 31,2      | 46,0  | 14,8  | mieści się                      |
| `sheet.zegar.partOfDay.afternoon`           | **a**   | de la tarde                                           | 11    | Zegar Połącz, z postacią               | 5,0      | 28,6      | 46,0  | 17,4  | mieści się                      |
| `sheet.zegar.partOfDay.evening`             | **a**   | de la tarde                                           | 11    | Zegar Połącz, z postacią               | 5,0      | 28,6      | 46,0  | 17,4  | mieści się                      |
| `sheet.zegar.partOfDay.night`               | **a**   | de la noche                                           | 11    | Zegar Połącz, z postacią               | 5,0      | 28,6      | 46,0  | 17,4  | mieści się                      |
| `sheet.kodowanie.zapisz.instruction`        | **a**   | Busca el camino más corto a la meta.                  | 36    | dymek, własny obrazek, 2 linie         | 6,2      | 116,1     | 152,0 | 35,9  | mieści się                      |
| `sheet.kodowanie.zapisz.instruction`        | **a**   | Busca el camino más corto a la meta.                  | 36    | bez postaci, 2 linie                   | 7,0      | 126,0     | 190,0 | 64,0  | mieści się                      |
| `sheet.kodowanie.zapisz.instruction`        | b       | Escribe con flechas el camino más corto a la meta.    | 50    | dymek, własny obrazek, 2 linie         | 5,7      | 148,2     | 152,0 | 3,8   | mieści się                      |
| `sheet.kodowanie.zapisz.instruction`        | b       | Escribe con flechas el camino más corto a la meta.    | 50    | bez postaci, 2 linie                   | 7,0      | 175,0     | 190,0 | 15,0  | mieści się                      |
| `sheet.kodowanie.zapisz.instruction`        | c       | Dibuja con flechas el camino más corto a la meta.     | 49    | dymek, własny obrazek, 2 linie         | 5,8      | 147,8     | 152,0 | 4,2   | mieści się                      |
| `sheet.kodowanie.zapisz.instruction`        | c       | Dibuja con flechas el camino más corto a la meta.     | 49    | bez postaci, 2 linie                   | 7,0      | 171,5     | 190,0 | 18,5  | mieści się                      |
| `sheet.kodowanie.zapisz.instructionGrouped` | **a**   | Escribe el camino más corto a la meta.                | 38    | dymek, własny obrazek, 2 linie         | 6,2      | 122,5     | 152,0 | 29,5  | mieści się                      |
| `sheet.kodowanie.zapisz.instructionGrouped` | **a**   | Escribe el camino más corto a la meta.                | 38    | bez postaci, 2 linie                   | 7,0      | 133,0     | 190,0 | 57,0  | mieści się                      |
| `sheet.kodowanie.wykonaj.instruction`       | **a**   | Rodea el dibujo al que llegas.                        | 30    | dymek, własny obrazek, 2 linie         | 6,2      | 96,7      | 152,0 | 55,3  | mieści się                      |
| `sheet.kodowanie.wykonaj.instruction`       | **a**   | Sigue las flechas. Rodea el dibujo al que llegas.     | 49    | bez postaci, 1 linia                   | 7,0      | 171,5     | 190,0 | 18,5  | mieści się                      |
| `sheet.zegar.partOfDay.smallHours`          | **a**   | de la madrugada                                       | 15    | Zegar Połącz, z postacią               | 5,0      | 39,0      | 46,0  | 7,0   | mieści się                      |

`sheet.zegar.partOfDay.smallHours` powstanie w fazie 2. Tu słowo stoi w miejscu `sheet.zegar.partOfDay.night`.

## Kółko startu po fazie 2

Dziś czcionka to stałe 0,22 pola. Tabela pokazuje największą, przy której słowo mieści się w kółku. Reguła i zmiana kodu należą do fazy 2.

| Słowo  | Poziom 1           | Poziom 2           | Poziom 3           | Poziom 4           |
| ------ | ------------------ | ------------------ | ------------------ | ------------------ |
| Inicio | 7,3 mm (98% z 7,5) | 6,2 mm (97% z 6,4) | 4,6 mm (95% z 4,8) | 3,7 mm (94% z 4,0) |
| Salida | 7,3 mm (98% z 7,5) | 6,2 mm (97% z 6,4) | 4,6 mm (95% z 4,8) | 3,7 mm (94% z 4,0) |

## Zasady zdań drukowanych

Najwyżej dwa zdania, „¿” na początku zdania, liczba linii bez postaci taka, jakiej wymaga test.

| Klucz                                       | Wariant | Tekst                                                                         | Znaki | Zasady     |
| ------------------------------------------- | ------- | ----------------------------------------------------------------------------- | ----- | ---------- |
| `sheet.cienie.instruction`                  | **a**   | Une cada dibujo con su sombra.                                                | 30    | w porządku |
| `sheet.dyktando.instruction`                | **a**   | Empieza en el punto. Dibuja por las líneas siguiendo las flechas.             | 65    | w porządku |
| `sheet.dyktando.instruction`                | b       | Empieza en el punto. Sigue las flechas por las líneas de la cuadrícula.       | 71    | w porządku |
| `sheet.kodowanie.zapisz.instruction`        | **a**   | Busca el camino más corto a la meta. Escribe una flecha por cada paso.        | 70    | w porządku |
| `sheet.kodowanie.zapisz.instruction`        | b       | Escribe con flechas el camino más corto a la meta. Una flecha es un paso.     | 73    | w porządku |
| `sheet.kodowanie.zapisz.instruction`        | c       | Dibuja con flechas el camino más corto a la meta. Una flecha es un paso.      | 72    | w porządku |
| `sheet.kodowanie.wykonaj.instruction`       | **a**   | Sigue las flechas. Rodea el dibujo al que llegas.                             | 49    | w porządku |
| `sheet.kodowanie.zapisz.instructionGrouped` | **a**   | Escribe el camino más corto a la meta. Pon el número de casillas y la flecha. | 77    | w porządku |
| `sheet.krzyzowka.instruction`               | **a**   | Completa las cuentas en horizontal y en vertical.                             | 49    | w porządku |
| `sheet.krzyzowka.instruction`               | b       | Completa el crucigrama en horizontal y en vertical.                           | 51    | w porządku |
| `sheet.krzyzowka.instruction`               | c       | Completa el crucigrama. Lee hacia la derecha y abajo.                         | 53    | w porządku |
| `sheet.pieniadze.instruction`               | **a**   | ¿Dónde hay más dinero? Escribe &lt;, &gt; o =.                                | 40    | w porządku |
| `sheet.niepasuje.instruction`               | **a**   | ¿Cuál es el intruso? Rodéalo.                                                 | 29    | w porządku |
| `sheet.liczby.byOne.instruction`            | **a**   | Sigue los números 1, 2, 3… del inicio a la meta.                              | 48    | w porządku |
| `sheet.liczby.byTwo.instruction`            | **a**   | Cuenta de 2 en 2: 2, 4, 6… del inicio a la meta.                              | 48    | w porządku |
| `sheet.liczby.byFive.instruction`           | **a**   | Cuenta de 5 en 5: 5, 10, 15… del inicio a la meta.                            | 50    | w porządku |
| `sheet.nonogram.latwy.instruction`          | **a**   | Colorea cada fila según las pistas.                                           | 35    | w porządku |
| `sheet.nonogram.instruction`                | **a**   | Colorea según los números. ¿Qué se esconde?                                   | 43    | w porządku |
| `sheet.odnajmniejszego.instruction`         | **a**   | Numera de menor a mayor. Usa números o puntos.                                | 46    | w porządku |
| `sheet.sekwencje.instruction`               | **a**   | ¿Qué va en la casilla vacía? Complétala.                                      | 40    | w porządku |
| `sheet.kopiuj.instruction`                  | **a**   | Copia el dibujo en la cuadrícula vacía.                                       | 39    | w porządku |
| `sheet.sudoku.instruction`                  | **a**   | Completa las casillas vacías. No repitas nada en filas, columnas ni bloques.  | 76    | w porządku |
| `sheet.sudoku.instruction`                  | b       | Completa las casillas vacías. Nada se repite en una fila, columna o bloque.   | 75    | w porządku |
| `sheet.symetria.instruction`                | **a**   | Dibuja la otra mitad, como en un espejo.                                      | 40    | w porządku |
| `sheet.szlaczki.dots.instruction`           | **a**   | Repasa los puntos con el lápiz.                                               | 31    | w porządku |
| `sheet.szlaczki.dotsThenFree.instruction`   | **a**   | Repasa los puntos y luego sigue sin ayuda.                                    | 42    | w porządku |
| `sheet.szlaczki.line.instruction`           | **a**   | Continúa la cenefa hasta el final de la línea.                                | 46    | w porządku |
| `sheet.zegar.odczytaj.instruction`          | **a**   | ¿Qué hora es? Escríbela debajo del reloj.                                     | 41    | w porządku |
| `sheet.zegar.dorysuj.instruction`           | **a**   | Dibuja las agujas: la corta y la larga.                                       | 39    | w porządku |
| `sheet.zegar.polacz.instruction`            | **a**   | Une cada reloj con su hora.                                                   | 27    | w porządku |

## Zdania głośnika

Bez limitu szerokości, bo ich nie widać. Bez cyfr i znaków `< > = … →`, z kropką albo pytajnikiem na końcu, inne niż zdanie z kartki.

| Klucz                                  | Wariant | Tekst                                                                               | Znaki | Zasady     |
| -------------------------------------- | ------- | ----------------------------------------------------------------------------------- | ----- | ---------- |
| `speech.pieniadze.instruction`         | **a**   | ¿Dónde hay más dinero? Pon el signo: mayor, menor o igual.                          | 58    | w porządku |
| `speech.niepasuje.instruction`         | **a**   | Elige el intruso de cada fila.                                                      | 30    | w porządku |
| `speech.odnajmniejszego.instruction`   | **a**   | Ordena los dibujos de menor a mayor. Arrástralos con el dedo.                       | 61    | w porządku |
| `speech.liczby.byOne.instruction`      | **a**   | Pasa el dedo por los números: uno, dos, tres, y así desde el inicio hasta la meta.  | 82    | w porządku |
| `speech.liczby.byTwo.instruction`      | **a**   | Cuenta de dos en dos: dos, cuatro, seis, y así desde el inicio hasta la meta.       | 77    | w porządku |
| `speech.liczby.byFive.instruction`     | **a**   | Cuenta de cinco en cinco: cinco, diez, quince, y así desde el inicio hasta la meta. | 83    | w porządku |
| `speech.kodowanie.wykonaj.instruction` | **a**   | Traza el camino que indican las flechas.                                            | 40    | w porządku |

## Tytuły kart

Limit: 18 liter w jednym słowie. To szacunek dla kolumny katalogu na telefonie 360 px; dłuższy tytuł łamie się między słowami.

| Karta                  | Wariant | Tytuł                    | Znaki | Najdłuższe słowo | Zasady     |
| ---------------------- | ------- | ------------------------ | ----- | ---------------- | ---------- |
| Cienie                 | **a**   | Sombras                  | 7     | 7                | w porządku |
| Dyktando graficzne     | **a**   | Dictado gráfico          | 15    | 7                | w porządku |
| Dyktando graficzne     | b       | Dibujo con flechas       | 18    | 7                | w porządku |
| Kodowanie              | **a**   | Sigue las flechas        | 17    | 7                | w porządku |
| Kodowanie              | b       | Programación con flechas | 24    | 12               | w porządku |
| Kodowanie              | c       | Primeros códigos         | 16    | 8                | w porządku |
| Krzyżówka matematyczna | **a**   | Crucigrama matemático    | 21    | 10               | w porządku |
| Krzyżówka matematyczna | b       | Crucigrama de cuentas    | 21    | 10               | w porządku |
| Kto ma więcej          | **a**   | Dónde hay más dinero     | 20    | 6                | w porządku |
| Kto ma więcej          | b       | Quién tiene más          | 15    | 5                | w porządku |
| Który nie pasuje       | a       | El intruso               | 10    | 7                | w porządku |
| Który nie pasuje       | **b**   | Busca el intruso         | 16    | 7                | w porządku |
| Labirynt               | **a**   | Laberinto                | 9     | 9                | w porządku |
| Labirynt liczbowy      | a       | Laberinto de números     | 20    | 9                | w porządku |
| Labirynt liczbowy      | **b**   | Laberinto numérico       | 18    | 9                | w porządku |
| Nonogram               | **a**   | Nonograma                | 9     | 9                | w porządku |
| Od najmniejszego       | **a**   | De menor a mayor         | 16    | 5                | w porządku |
| Od najmniejszego       | b       | Ordena por tamaño        | 17    | 6                | w porządku |
| Sekwencje              | **a**   | Secuencias               | 10    | 10               | w porządku |
| Skopiuj obrazek        | **a**   | Copia el dibujo          | 15    | 6                | w porządku |
| Sudoku                 | **a**   | Sudoku                   | 6     | 6                | w porządku |
| Symetria               | **a**   | Simetría                 | 8     | 8                | w porządku |
| Szlaczki               | **a**   | Grafomotricidad          | 15    | 15               | w porządku |
| Szlaczki               | b       | Trazos y cenefas         | 16    | 7                | w porządku |
| Szlaczki               | c       | Cenefas                  | 7     | 7                | w porządku |
| Zegar                  | **a**   | El reloj                 | 8     | 5                | w porządku |
