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
| 4   | Godziny 1–3    | osobne słowo „da madrugada”, przy 23 „da noite”; klucz `sheet.zegar.partOfDay.smallHours` jest od fazy 2                            |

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

## Po fazie 2

Faza 2 jest zrobiona, a faza 4 sprawdziła ją na zbudowanej stronie:

- **Kółko startu**: „Início” mieści się w kółku na wszystkich poziomach (tabela w „Próbny wydruk (faza 4)”). Zapas „−0,7 mm” w tabeli „Teksty” to szacunek sprzed fazy 2.
- **`sheet.zegar.partOfDay.smallHours`**: klucz jest w słowniku, a „da madrugada” pojawia się na kartce.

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

Zapas to najmniejszy z pomiarów szacunkiem układu. Przy nazwach dotyczy najdłuższego słowa w kolumnie katalogu na telefonie 360 px. „0,0” przy labiryncie znaczy, że napis stoi równo ze ścianą. Wszystkie teksty przyjęła użytkowniczka 2026-12-26, a słowo na godziny 1–3 wynika z odpowiedzi 4; osoba z Portugalii: **do sprawdzenia** przy każdym.

| Klucz                                       | Tekst                                                                            | Najmniejszy zapas | Gdzie                    | Kto przyjął               | Osoba z Portugalii |
| ------------------------------------------- | -------------------------------------------------------------------------------- | ----------------- | ------------------------ | ------------------------- | ------------------ |
| `card.cienie.title`                         | Sombras                                                                          | 84,0 px           | nazwa w katalogu, 360 px | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `card.dyktando.title`                       | Ditado gráfico                                                                   | 97,3 px           | nazwa w katalogu, 360 px | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `card.kodowanie.title`                      | Programação com setas                                                            | 51,4 px           | nazwa w katalogu, 360 px | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `card.krzyzowka.title`                      | Contas cruzadas                                                                  | 83,1 px           | nazwa w katalogu, 360 px | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `card.pieniadze.title`                      | Quem tem mais                                                                    | 103,9 px          | nazwa w katalogu, 360 px | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `card.niepasuje.title`                      | O intruso                                                                        | 97,0 px           | nazwa w katalogu, 360 px | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `card.labirynt.title`                       | Labirinto                                                                        | 83,3 px           | nazwa w katalogu, 360 px | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `card.liczby.title`                         | Labirinto de números                                                             | 83,3 px           | nazwa w katalogu, 360 px | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `card.nonogram.title`                       | Nonograma                                                                        | 60,8 px           | nazwa w katalogu, 360 px | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `card.odnajmniejszego.title`                | Por ordem de tamanho                                                             | 83,1 px           | nazwa w katalogu, 360 px | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `card.sekwencje.title`                      | Sequências                                                                       | 64,4 px           | nazwa w katalogu, 360 px | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `card.kopiuj.title`                         | Copia o desenho                                                                  | 86,3 px           | nazwa w katalogu, 360 px | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `card.sudoku.title`                         | Sudoku                                                                           | 93,0 px           | nazwa w katalogu, 360 px | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `card.symetria.title`                       | Simetria                                                                         | 88,2 px           | nazwa w katalogu, 360 px | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `card.szlaczki.title`                       | Grafismos                                                                        | 75,1 px           | nazwa w katalogu, 360 px | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `card.zegar.title`                          | Relógio                                                                          | 92,8 px           | nazwa w katalogu, 360 px | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `sheet.label.start`                         | Início                                                                           | −0,7 mm           | Kodowanie, w kółku       | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `sheet.label.finish`                        | Meta                                                                             | 0,0 mm            | labirynt, do marginesu   | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `sheet.sudoku.use`                          | Usa:                                                                             | 3,0 mm            | ramka pod planszą        | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `sheet.zegar.partOfDay.morning`             | da manhã                                                                         | 12,6 mm           | pod tarczą, Połącz       | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `sheet.zegar.partOfDay.afternoon`           | da tarde                                                                         | 12,6 mm           | pod tarczą, Połącz       | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `sheet.zegar.partOfDay.evening`             | da noite                                                                         | 12,6 mm           | pod tarczą, Połącz       | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `sheet.zegar.partOfDay.night`               | da noite                                                                         | 12,6 mm           | pod tarczą, Połącz       | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `sheet.zegar.partOfDay.smallHours`          | da madrugada                                                                     | 7,4 mm            | pod tarczą, Połącz       | wspólna decyzja z S-74    | do sprawdzenia     |
| `sheet.symetria.instruction`                | Desenha a outra metade, como num espelho.                                        | 19,8 mm           | dymek                    | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `sheet.sekwencje.instruction`               | O que falta na casa vazia? Completa.                                             | 64,0 mm           | bez postaci              | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `sheet.sudoku.instruction`                  | Completa as casas vazias. Nada se repete numa linha, coluna ou bloco.            | 13,4 mm           | dymek                    | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `sheet.nonogram.instruction`                | Pinta segundo os números. O que se esconde?                                      | 39,5 mm           | bez postaci              | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `sheet.nonogram.latwy.instruction`          | Pinta cada linha segundo as pistas.                                              | 39,2 mm           | dymek                    | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `sheet.dyktando.instruction`                | Começa no ponto. Segue as setas pelas linhas da quadrícula.                      | 16,6 mm           | dymek                    | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `sheet.pieniadze.instruction`               | Onde há mais dinheiro? Escreve &lt;, &gt; ou =.                                  | 46,5 mm           | bez postaci              | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `sheet.niepasuje.instruction`               | Qual é o intruso? Rodeia-o.                                                      | 95,5 mm           | bez postaci              | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `sheet.kopiuj.instruction`                  | Copia o desenho para a quadrícula vazia.                                         | 23,0 mm           | dymek                    | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `sheet.krzyzowka.instruction`               | Completa as contas na horizontal e na vertical.                                  | 0,5 mm            | dymek                    | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `sheet.odnajmniejszego.instruction`         | Numera do mais pequeno ao maior. Usa números ou pontos.                          | 11,3 mm           | bez postaci              | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `sheet.cienie.instruction`                  | Liga cada imagem à sua sombra.                                                   | 55,3 mm           | dymek                    | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `sheet.szlaczki.dots.instruction`           | Passa o lápis por cima dos pontos.                                               | 42,4 mm           | dymek                    | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `sheet.szlaczki.dotsThenFree.instruction`   | Passa por cima dos pontos e depois continua sem ajuda.                           | 1,0 mm            | bez postaci              | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `sheet.szlaczki.line.instruction`           | Continua o padrão até ao fim da linha.                                           | 29,5 mm           | dymek                    | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `sheet.liczby.byOne.instruction`            | Segue os números 1, 2, 3… do início até à meta.                                  | 0,5 mm            | dymek                    | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `sheet.liczby.byTwo.instruction`            | Conta de 2 em 2: 2, 4, 6… do início até à meta.                                  | 0,5 mm            | dymek                    | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `sheet.liczby.byFive.instruction`           | Conta de 5 em 5: 5, 10, 15… do início até à meta.                                | 0,9 mm            | dymek                    | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `sheet.zegar.odczytaj.instruction`          | Que horas são? Escreve por baixo do relógio.                                     | 36,0 mm           | bez postaci              | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `sheet.zegar.dorysuj.instruction`           | Desenha o ponteiro pequeno e o ponteiro grande.                                  | 0,5 mm            | dymek                    | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `sheet.zegar.polacz.instruction`            | Liga cada relógio à hora certa.                                                  | 52,1 mm           | dymek                    | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `sheet.kodowanie.zapisz.instruction`        | Desenha com setas o caminho mais curto até à meta. Cada seta é um passo.         | 0,5 mm            | dymek                    | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `sheet.kodowanie.zapisz.instructionGrouped` | Escreve o caminho mais curto até à meta. Usa sempre um número e uma seta.        | 23,0 mm           | dymek                    | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `sheet.kodowanie.wykonaj.instruction`       | Segue as setas. Rodeia a imagem a que chegas.                                    | 32,5 mm           | bez postaci              | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `speech.pieniadze.instruction`              | Onde há mais dinheiro? Põe o sinal: maior, menor ou igual.                       | –                 | bez limitu               | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `speech.niepasuje.instruction`              | Escolhe em cada linha a imagem que não pertence ao grupo.                        | –                 | bez limitu               | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `speech.odnajmniejszego.instruction`        | Ordena as imagens da mais pequena à maior. Arrasta-as com o dedo.                | –                 | bez limitu               | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `speech.liczby.byOne.instruction`           | Passa o dedo pelos números: um, dois, três e por aí fora, do início até à meta.  | –                 | bez limitu               | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `speech.liczby.byTwo.instruction`           | Conta de dois em dois: dois, quatro, seis e por aí fora, do início até à meta.   | –                 | bez limitu               | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `speech.liczby.byFive.instruction`          | Conta de cinco em cinco: cinco, dez, quinze e por aí fora, do início até à meta. | –                 | bez limitu               | użytkowniczka, 2026-12-26 | do sprawdzenia     |
| `speech.kodowanie.wykonaj.instruction`      | Traça o caminho que as setas mostram.                                            | –                 | bez limitu               | użytkowniczka, 2026-12-26 | do sprawdzenia     |

## „Policz” (faza 3)

Karta doszła po wyborze z 2026-12-26 (S-79). Polecenia zaproponował agent, a użytkowniczka przyjęła je 2026-12-28; osoba z Portugalii ma je jeszcze sprawdzić. Zmierzone tym samym skryptem co reszta.

| Klucz                                 | Tekst                                    | Zapas w dymku | Zapas bez postaci | Kto przyjął               | Osoba z Portugalii |
| ------------------------------------- | ---------------------------------------- | ------------- | ----------------- | ------------------------- | ------------------ |
| `sheet.policz.kropki.instruction`     | Desenha um ponto por cada imagem.        | 45,6 mm       | 82,8 mm           | użytkowniczka, 2026-12-28 | do sprawdzenia     |
| `sheet.policz.zakresl.instruction`    | Rodeia o número de imagens.              | 65,0 mm       | 102,3 mm          | użytkowniczka, 2026-12-28 | do sprawdzenia     |
| `sheet.policz.wpisz.instruction`      | Escreve quantas imagens há.              | 65,0 mm       | 102,3 mm          | użytkowniczka, 2026-12-28 | do sprawdzenia     |
| `sheet.policz.wymieszane.instruction` | Escreve quantas imagens há de cada tipo. | 23,0 mm       | 60,0 mm           | użytkowniczka, 2026-12-28 | do sprawdzenia     |

- Każde polecenie to jedno zdanie, które mówi, co policzyć i czego dotyczy odpowiedź. Zastąpiły szkic z dwóch zdań („Conta as imagens. …”): „o mesmo número” i „o número certo” nie mówiły, czego liczba, a „as imagens iguais” nie mówiło, że każdy rodzaj liczy się osobno.
- „Um ponto por cada imagem” (jedna kropka za każdy obrazek) zamiast dosłownego „tantos pontos quantas as imagens”, które brzmi ciężko.
- Nazwa karty (`card.policz.title`): „Conta as imagens”, mieści się w kolumnie katalogu na 360 px. Opis (`card.policz.description`) jest w `pt/pages.ts`. Oba to szkic, do sprawdzenia tak jak polecenia.

## Pozostałe teksty ekranu (faza 3)

Szkic agenta według zasad powyżej. Całość jest w `src/i18n/messages/pt/`. Użytkowniczka ogląda go w kroku 3.6, a osoba znająca portugalski z Portugalii sprawdza w fazie 5. Osobno warto zapytać o te słowa:

| Klucz                              | Tekst                            | Wątpliwość                                                                        |
| ---------------------------------- | -------------------------------- | --------------------------------------------------------------------------------- |
| `currency.pln.*`                   | zlótis                           | forma słownikowa; bywa też „zlotys”                                               |
| `levels.*`, opisy kart             | quadrados grandes                | wielkość kratek; pole do wypełnienia to „casa”, ale „casas grandes” myli z domami |
| `play.empty`                       | por preencher                    | bez rodzaju, bo stoi przy „casa”, „horas” i „minutos”                             |
| `play.sudokuCellGiven`             | já preenchido                    | cyfra lub kształt podany na planszy                                               |
| `play.dial`                        | Relógio de ponteiros             | tarcza; zamiast „mostrador”                                                       |
| `play.check`                       | Verificar                        | czy dla dziecka nie lepiej „Confirmar”                                            |
| `levels.zegar.*`                   | horas certas                     | pełne godziny; polecenie „à hora certa” znaczy „właściwa godzina”                 |
| `levels.niepasuje.*`               | confunde, confundem              | myli, mylą; przy pieniądzach jest „engana”                                        |
| `levels.szlaczki.poziom4`          | em papel pautado                 | liniatura                                                                         |
| `levels.policz.*`                  | um tipo em cada linha            | jeden rodzaj obrazka w rzędzie                                                    |
| `summary.default`                  | predefinições                    | ustawienia domyślne                                                               |
| `skill.spostrzegawczosc`           | Observação                       | czy lepiej „Atenção”                                                              |
| `character.*`                      | a personagem                     | rodzaj żeński; „o personagem” też bywa                                            |
| `character.mama`, `character.tata` | Mamã, Papá                       | czy lepiej „Mãe”, „Pai”                                                           |
| `character.sowa`                   | Mocho                            | czy lepiej „Coruja”                                                               |
| `character.wlasne`                 | Imagem própria                   | czy lepiej „A minha imagem”                                                       |
| `card.krzyzowka.description`       | umas palavras cruzadas de contas | nazwa karty to „Contas cruzadas”                                                  |
| opisy kart                         | a personagem dá-lhe os parabéns  | postać chwali dziecko                                                             |

- Stopka prowadzi do portugalskiego formularza opinii (pytanie 7 z planu). Jego teksty (`survey/form-texts.md`) i napisy na banerze (`survey/`) też ma zobaczyć osoba znająca portugalski z Portugalii.
- „Como funciona” nie nazywa Dnia Matki, Ojca, Babci i Dziadka ani Pluszowego Misia, tylko podaje postacie i daty (pytanie 10). Zostały nazwy: Dia dos Namorados, Páscoa, Dia da Criança (w Portugalii 1 czerwca, do potwierdzenia), regresso às aulas, Halloween.
- Tylko głos brazylijski na urządzeniu: głośnik nim czyta (użytkowniczka, 2026-12-28; pytanie 5 z planu). Docelowo mają to rozwiązać nagrania (S-77).

## Próbny wydruk (faza 4)

**Pomiar w przeglądarce** (2026-12-28, Chromium na Windows, druk do PDF): 131 arkuszy. To 17 kart bez postaci, z krabem (najszerszy rysunek, więc najwęższy dymek) i z własnym obrazkiem, karty z kilkoma poleceniami w każdym z nich, Kodowanie na Poziomach 1–4 w obu trybach i 20 zegarów z „24 h”.

- Każdy arkusz to jedna strona A4.
- Każde polecenie ze słownika pojawiło się na jakiejś kartce.
- Po bokach żaden napis nie jest bliżej brzegu kartki niż 11,2 mm (dyktando). Podpis mety w labiryncie stoi równo z marginesem 10 mm, jak w każdym języku.
- Od napisu do krawędzi dymka, licząc także górę i dół, jest co najmniej 2,7 mm.
- Na zegarach z „24 h” pojawiły się wszystkie cztery słowa: „da manhã”, „da tarde”, „da noite” i „da madrugada”.
- „Início” mieści się w kółku startu. Poprawka z francuskiej fazy 4 wystarcza:

| Kodowanie bez postaci | Od środka do rogu słowa | Wnętrze kółka |
| --------------------- | ----------------------- | ------------- |
| Poziom 1              | 9,42 mm                 | 11,74 mm      |
| Poziom 2              | 7,97 mm                 | 9,94 mm       |
| Poziom 3              | 5,95 mm                 | 7,42 mm       |
| Poziom 4              | 4,80 mm                 | 5,98 mm       |

**Znaleziony w CI błąd: „Conta de 5 em 5: 5, 10, 15… do início até à meta.” wychodziło z dymka** kraba w szerszej czcionce Linuksa (Labirynt liczbowy, Poziom 6). Układ liczył cyfrę jak przeciętną literę, więc zostawiał to zdanie w jednej linii z zapasem 0,9 mm. Dymek liczy teraz cyfry według ich szerokości w Arialu i łamie zdanie po wielokropku. Przy części postaci na dwie linie przechodzą też inne polecenia Labiryntu liczbowego po portugalsku, hiszpańsku i francusku. Polski, angielski i niemiecki bez zmian.

**Tak samo „Desenha com setas o caminho mais curto até à meta.”** (Kodowanie, Poziomy 1–3, z krabem) wychodziło w szerokiej czcionce o 2,7 mm z każdej strony, a w Segoe UI miało 8,3 mm zapasu. Linia, którą dymek musi zmniejszyć, jest teraz pisana bez odstępu między literami, jak słowo w kółku startu. Rozmiar liter i podział na linie się nie zmieniły. Dotyczy to też zmniejszonych linii w Kodowaniu po angielsku i francusku oraz w sudoku po niemiecku i polsku (po polsku tylko przy jednej postaci). Test najciaśniejszych dymków mierzy teraz w szerokiej czcionce i obejmuje Poziom 1.

**Do wydruku na papierze (kroki 4.4 i 4.5).** Status: czeka na użytkowniczkę.

W Chrome, wszystkie 17 kart, z postacią i bez niej. Na każdej: jedna strona A4, margines 10 mm, cały tekst w dymku albo w linii. Szczególnie:

| Karta (adres)                            | Ustawienia                                    | Na co patrzeć                             |
| ---------------------------------------- | --------------------------------------------- | ----------------------------------------- |
| Programação com setas (`/pt/coding`)     | bez postaci, Poziomy 1–4, tryb „Escrever”     | „Início” wewnątrz kółka, nie dotyka linii |
| Programação com setas (`/pt/coding`)     | z postacią i z własnym obrazkiem              | polecenie w dymku, dwa zdania             |
| Por ordem de tamanho (`/pt/size-order`)  | bez postaci, z postacią, własny obrazek       | całe polecenie nad zadaniem               |
| Contas cruzadas (`/pt/math-crossword`)   | Poziom 7, jw.                                 | polecenie w dymku i w linii               |
| Grafismos (`/pt/patterns`)               | Poziom 3, bez postaci                         | polecenie w jednej linii                  |
| Ditado gráfico (`/pt/dictation`)         | jw.                                           | najbliżej marginesu                       |
| Labirinto de números (`/pt/number-maze`) | Poziomy 5 i 6, z postacią                     | polecenie w dymku                         |
| Relógio (`/pt/clock`)                    | „24 h”, aż trafi się 1:00–3:59 i 23           | „da madrugada”, a przy 23 „da noite”      |
| Conta as imagens (`/pt/count`)           | Poziom 1, trzy sposoby odpowiedzi, i Poziom 4 | karta doszła po planie                    |

Telefon: „Programação com setas” bez postaci, „Por ordem de tamanho” i „Contas cruzadas”, osobno w Safari, Chrome iOS i Brave iOS (`lessons.md`).

Głośnik (krok 4.6): na iPhonie i Androidzie `/pt/sudoku`, „Resolver no ecrã”, stuknięcie czyta po portugalsku, drugie przerywa. Zapisać, z jakiego kraju jest głos.
