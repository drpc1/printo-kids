# Decyzje o tekstach drukowanych i czytanych (S-75, faza 1)

**Stan: teksty wybrane przez użytkowniczkę 2026-12-26. Żadnego nie sprawdziła osoba znająca portugalski z Portugalii (GitHub 703), więc każdy ma status „do sprawdzenia”.** Następne fazy mogą ruszyć, ale po poprawkach może być trzeba zbudować miniatury jeszcze raz.

Podgląd: [print-fit/index.html](print-fit/index.html). Pomiar: [print-fit/report.md](print-fit/report.md). Teksty, ich znaczenie po polsku i odrzucone warianty: [print-fit/texts.mts](print-fit/texts.mts).

Ponowny pomiar, np. gdy próbny wydruk zmieni układ dymka, z katalogu głównego repo (kilkanaście sekund):

```
node --experimental-strip-types context/changes/portuguese-version/print-fit/measure.mts
```

## Odpowiedzi na pytania 1–4 z planu

| Nr  | Pytanie        | Decyzja                                                                                                                             |
| --- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Zwrot          | dwa tony: do dziecka „tu”, do rodzica trzecia osoba bez słowa „você”                                                                |
| 2   | Nazwy kart     | tabela „Teksty”; inaczej niż rekomendował plan: „Programação com setas”, „Contas cruzadas”, „Quem tem mais”, „Por ordem de tamanho” |
| 3   | Słowo na start | „Início”. Według szacunku mieści się w kółku Kodowania dopiero po fazie 2                                                           |
| 4   | Godziny 1–3    | **otwarte**, decyzja przed fazą 2; propozycja to osobne słowo „da madrugada”, przy 23 „da noite”                                    |

- „Programação com setas”, a nie „Segue as setas”: karta ma też tryb, w którym dziecko samo zapisuje strzałki, a za strzałkami idzie się także w dyktandzie.
- „Partida” na start odpadła: wymaga czcionki w kółku 81–85% dzisiejszej, a faza 2 dopuszcza od 90%. Znaczy też „mecz”.
- Przed wyborem warianty oceniło drugie AI. Nie zastępuje to osoby z Portugalii.

## Zasady języka

1. **Zwrot.** Do dziecka (`sheet.*` i `speech.*`) „tu”. Do rodzica (reszta) trzecia osoba bez słowa „você”, a na przyciskach bezokolicznik („Imprimir”).
2. **Pisownia** po Porozumieniu ortograficznym 1990.
3. **Słownictwo z Portugalii**, do potwierdzenia: ficha, quadrícula, casa, linha, coluna, bloco, início, meta, ponteiro (zegara), ecrã, telemóvel, ficheiro, Pai Natal.
4. **Czynność w toku** to „está a” z bezokolicznikiem, a nie forma na „-ndo”.
5. **Parametry**: „perfil de {name}” bez rodzajnika, „nível {level}”. Nazwy poziomów zgadzają się z „nível”: fácil, médio, difícil.
6. **Dziecko** to „a criança”. Bez słów z rodzajem dziecka („sozinho” / „sozinha”); zamiast nich „sem ajuda”.
7. **Pory dnia**: „da manhã” (6–10), „da tarde” (13–16), „da noite” (19–20 i 23), propozycja „da madrugada” (1–3).
8. **Polecenie** ma najwyżej dwa zdania, bez skrótów z kropką. Zdanie głośnika nie ma cyfr ani znaków `< > = … →`.

## Zależy od fazy 2

- **Kółko startu**: „Início” jest dziś według szacunku za szerokie o najwyżej 0,7 mm. Mieści się przy czcionce 94–98% dzisiejszej.
- **`sheet.zegar.partOfDay.smallHours`**: tego klucza jeszcze nie ma. Słowo zmierzono w miejscu `sheet.zegar.partOfDay.night`, przy godzinach 1–3.

## Do osoby z Portugalii

Oprócz całej listy warto zapytać osobno:

- czy „Programação com setas” i „Contas cruzadas” są zrozumiałe dla rodzica;
- czy „Quem tem mais” nie sugeruje liczenia monet; karta porównuje ich wartość;
- czy „Desenha com setas o caminho” jest jasne, gdy dziecko wpisuje strzałki w okienka pod planszą, czy lepiej „Escreve”;
- czy „e por aí fora” dobrze brzmi w zdaniu do dziecka;
- czy „casa” (pole), „pistas” (znaczki przy rzędach nonogramu) i „Grafismos” to słowa z przedszkola;
- jakie słowo pasuje przy 19–20 i przy 1–3;
- czy dzieci znają „·” i „:” jako znaki mnożenia i dzielenia.

## Teksty

Zapas to najmniejszy z pomiarów szacunkiem układu. Przy nazwach dotyczy najdłuższego słowa w kolumnie katalogu na telefonie 360 px. „0,0” przy labiryncie znaczy, że napis stoi równo ze ścianą. Wszystkie teksty przyjęła użytkowniczka 2026-12-26, poza słowem na godziny 1–3; osoba z Portugalii: **do sprawdzenia** przy każdym.

| Klucz                                       | Tekst                                                                            | Najmniejszy zapas | Gdzie                    | Kto przyjął                   | Osoba z Portugalii |
| ------------------------------------------- | -------------------------------------------------------------------------------- | ----------------- | ------------------------ | ----------------------------- | ------------------ |
| `card.cienie.title`                         | Sombras                                                                          | 84,0 px           | nazwa w katalogu, 360 px | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `card.dyktando.title`                       | Ditado gráfico                                                                   | 97,3 px           | nazwa w katalogu, 360 px | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `card.kodowanie.title`                      | Programação com setas                                                            | 51,4 px           | nazwa w katalogu, 360 px | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `card.krzyzowka.title`                      | Contas cruzadas                                                                  | 83,1 px           | nazwa w katalogu, 360 px | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `card.pieniadze.title`                      | Quem tem mais                                                                    | 103,9 px          | nazwa w katalogu, 360 px | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `card.niepasuje.title`                      | O intruso                                                                        | 97,0 px           | nazwa w katalogu, 360 px | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `card.labirynt.title`                       | Labirinto                                                                        | 83,3 px           | nazwa w katalogu, 360 px | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `card.liczby.title`                         | Labirinto de números                                                             | 83,3 px           | nazwa w katalogu, 360 px | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `card.nonogram.title`                       | Nonograma                                                                        | 60,8 px           | nazwa w katalogu, 360 px | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `card.odnajmniejszego.title`                | Por ordem de tamanho                                                             | 83,1 px           | nazwa w katalogu, 360 px | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `card.sekwencje.title`                      | Sequências                                                                       | 64,4 px           | nazwa w katalogu, 360 px | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `card.kopiuj.title`                         | Copia o desenho                                                                  | 86,3 px           | nazwa w katalogu, 360 px | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `card.sudoku.title`                         | Sudoku                                                                           | 93,0 px           | nazwa w katalogu, 360 px | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `card.symetria.title`                       | Simetria                                                                         | 88,2 px           | nazwa w katalogu, 360 px | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `card.szlaczki.title`                       | Grafismos                                                                        | 75,1 px           | nazwa w katalogu, 360 px | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `card.zegar.title`                          | Relógio                                                                          | 92,8 px           | nazwa w katalogu, 360 px | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `sheet.label.start`                         | Início                                                                           | −0,7 mm           | Kodowanie, w kółku       | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `sheet.label.finish`                        | Meta                                                                             | 0,0 mm            | labirynt, do marginesu   | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `sheet.sudoku.use`                          | Usa:                                                                             | 3,0 mm            | ramka pod planszą        | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `sheet.zegar.partOfDay.morning`             | da manhã                                                                         | 12,6 mm           | pod tarczą, Połącz       | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `sheet.zegar.partOfDay.afternoon`           | da tarde                                                                         | 12,6 mm           | pod tarczą, Połącz       | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `sheet.zegar.partOfDay.evening`             | da noite                                                                         | 12,6 mm           | pod tarczą, Połącz       | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `sheet.zegar.partOfDay.night`               | da noite                                                                         | 12,6 mm           | pod tarczą, Połącz       | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `sheet.zegar.partOfDay.smallHours`          | da madrugada                                                                     | 7,4 mm            | pod tarczą, Połącz       | czeka na decyzję przed fazą 2 | do sprawdzenia     |
| `sheet.symetria.instruction`                | Desenha a outra metade, como num espelho.                                        | 19,8 mm           | dymek                    | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `sheet.sekwencje.instruction`               | O que falta na casa vazia? Completa.                                             | 64,0 mm           | bez postaci              | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `sheet.sudoku.instruction`                  | Completa as casas vazias. Nada se repete numa linha, coluna ou bloco.            | 13,4 mm           | dymek                    | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `sheet.nonogram.instruction`                | Pinta segundo os números. O que se esconde?                                      | 39,5 mm           | bez postaci              | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `sheet.nonogram.latwy.instruction`          | Pinta cada linha segundo as pistas.                                              | 39,2 mm           | dymek                    | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `sheet.dyktando.instruction`                | Começa no ponto. Segue as setas pelas linhas da quadrícula.                      | 16,6 mm           | dymek                    | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `sheet.pieniadze.instruction`               | Onde há mais dinheiro? Escreve &lt;, &gt; ou =.                                  | 46,5 mm           | bez postaci              | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `sheet.niepasuje.instruction`               | Qual é o intruso? Rodeia-o.                                                      | 95,5 mm           | bez postaci              | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `sheet.kopiuj.instruction`                  | Copia o desenho para a quadrícula vazia.                                         | 23,0 mm           | dymek                    | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `sheet.krzyzowka.instruction`               | Completa as contas na horizontal e na vertical.                                  | 0,5 mm            | dymek                    | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `sheet.odnajmniejszego.instruction`         | Numera do mais pequeno ao maior. Usa números ou pontos.                          | 11,3 mm           | bez postaci              | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `sheet.cienie.instruction`                  | Liga cada imagem à sua sombra.                                                   | 55,3 mm           | dymek                    | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `sheet.szlaczki.dots.instruction`           | Passa o lápis por cima dos pontos.                                               | 42,4 mm           | dymek                    | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `sheet.szlaczki.dotsThenFree.instruction`   | Passa por cima dos pontos e depois continua sem ajuda.                           | 1,0 mm            | bez postaci              | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `sheet.szlaczki.line.instruction`           | Continua o padrão até ao fim da linha.                                           | 29,5 mm           | dymek                    | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `sheet.liczby.byOne.instruction`            | Segue os números 1, 2, 3… do início até à meta.                                  | 0,5 mm            | dymek                    | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `sheet.liczby.byTwo.instruction`            | Conta de 2 em 2: 2, 4, 6… do início até à meta.                                  | 0,5 mm            | dymek                    | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `sheet.liczby.byFive.instruction`           | Conta de 5 em 5: 5, 10, 15… do início até à meta.                                | 0,9 mm            | dymek                    | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `sheet.zegar.odczytaj.instruction`          | Que horas são? Escreve por baixo do relógio.                                     | 36,0 mm           | bez postaci              | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `sheet.zegar.dorysuj.instruction`           | Desenha o ponteiro pequeno e o ponteiro grande.                                  | 0,5 mm            | dymek                    | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `sheet.zegar.polacz.instruction`            | Liga cada relógio à hora certa.                                                  | 52,1 mm           | dymek                    | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `sheet.kodowanie.zapisz.instruction`        | Desenha com setas o caminho mais curto até à meta. Cada seta é um passo.         | 0,5 mm            | dymek                    | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `sheet.kodowanie.zapisz.instructionGrouped` | Escreve o caminho mais curto até à meta. Usa sempre um número e uma seta.        | 23,0 mm           | dymek                    | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `sheet.kodowanie.wykonaj.instruction`       | Segue as setas. Rodeia a imagem a que chegas.                                    | 32,5 mm           | bez postaci              | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `speech.pieniadze.instruction`              | Onde há mais dinheiro? Põe o sinal: maior, menor ou igual.                       | –                 | bez limitu               | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `speech.niepasuje.instruction`              | Escolhe em cada linha a imagem que não pertence ao grupo.                        | –                 | bez limitu               | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `speech.odnajmniejszego.instruction`        | Ordena as imagens da mais pequena à maior. Arrasta-as com o dedo.                | –                 | bez limitu               | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `speech.liczby.byOne.instruction`           | Passa o dedo pelos números: um, dois, três e por aí fora, do início até à meta.  | –                 | bez limitu               | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `speech.liczby.byTwo.instruction`           | Conta de dois em dois: dois, quatro, seis e por aí fora, do início até à meta.   | –                 | bez limitu               | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `speech.liczby.byFive.instruction`          | Conta de cinco em cinco: cinco, dez, quinze e por aí fora, do início até à meta. | –                 | bez limitu               | użytkowniczka, 2026-12-26     | do sprawdzenia     |
| `speech.kodowanie.wykonaj.instruction`      | Traça o caminho que as setas mostram.                                            | –                 | bez limitu               | użytkowniczka, 2026-12-26     | do sprawdzenia     |
