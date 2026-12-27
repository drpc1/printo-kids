# Decyzje o tekstach drukowanych i czytanych (S-73, faza 2)

**Stan: teksty wybrane przez użytkowniczkę 2026-12-26. Żadnego nie sprawdziła osoba znająca niemiecki (GitHub 701), więc każdy ma status „do sprawdzenia”.** Faza 3 może ruszyć, ale po poprawkach może być trzeba zbudować miniatury jeszcze raz.

Podgląd: [print-fit/index.html](print-fit/index.html). Pomiar: [print-fit/report.md](print-fit/report.md). Teksty, ich znaczenie po polsku i odrzucone warianty: [print-fit/texts.mts](print-fit/texts.mts).

Ponowny pomiar, np. gdy próbny wydruk zmieni układ dymka, z katalogu głównego repo (kilkanaście sekund):

```
node --experimental-strip-types context/changes/german-version/print-fit/measure.mts
```

## Odpowiedzi na pytania 2–5 z planu

| Nr  | Pytanie                  | Decyzja                                                                 |
| --- | ------------------------ | ----------------------------------------------------------------------- |
| 2   | Zwrot                    | „du” w całej aplikacji i w poleceniach; o dziecku „das Kind”            |
| 3   | Odmiana niemieckiego     | Niemcy: tag `de-DE`, `hreflang="de"`, pisownia z „ß”                    |
| 4   | Nazwy kart               | tabela „Teksty”                                                         |
| 5   | Polecenie się nie mieści | nie zdarzyło się: wystarczył dobór słów, **układ kart się nie zmienia** |

- Przed wyborem warianty oceniło drugie AI. Nie zastępuje to osoby znającej niemiecki.
- „Nonogramm” ma dwa „m”: tak piszą niemiecka Wikipedia i strony z łamigłówkami. „Nonogram” to pisownia angielska.
- „vom kleinsten zum größten” w zdaniu głośnika zostaje małą literą, bo odnosi się do „die Bilder”.
- „Ordne nach Größe” odpadło, bo nie mówi, od którego obrazka zacząć, a karta ma mieć jedną odpowiedź.

## Zasady języka

1. **Zwrot.** „du” do dziecka i do rodzica. O dziecku „das Kind”.
2. **Słowa na kartach:**

   | Po polsku                      | Po niemiecku                      | Uwaga                                                |
   | ------------------------------ | --------------------------------- | ---------------------------------------------------- |
   | karta                          | Arbeitsblatt                      |                                                      |
   | kratka do zamalowania          | Kästchen                          | cała kratka to „Gitter”, jej linie to „Gitterlinien” |
   | puste pole do wypełnienia      | Feld                              | sudoku, sekwencje                                    |
   | rząd w siatce                  | Zeile                             | sudoku i nonogram                                    |
   | rząd obrazków                  | Reihe                             | „Który nie pasuje”                                   |
   | kolumna, blok                  | Spalte, Block                     |                                                      |
   | droga, start, meta             | Weg, Start, Ziel                  |                                                      |
   | wskazówka krótka, długa        | kurzer Zeiger, langer Zeiger      |                                                      |
   | znaczki przy rzędach nonogramu | Zeichen                           |                                                      |
   | poziomy                        | leicht, mittel, schwer; Stufe 1…N | przyjęte, użytkowniczka 2026-12-26                   |
   | tryby zegara                   | Ablesen, Einzeichnen, Verbinden   | przyjęte, użytkowniczka 2026-12-26                   |
   | tryby Kodowania                | Aufschreiben, Ausführen           | przyjęte, użytkowniczka 2026-12-26                   |

3. **„malen” i „zeichnen”.** „malen” (i „ausmalen”) przy kolorowaniu i szlaczkach, „zeichnen” przy rysowaniu kształtów, dróg i wskazówek.
4. **Parametry.** `{level}`, `{category}`, `{name}` i `{title}` stoją w cudzysłowie albo po dwukropku, bez rodzajnika i bez końcówki. Bez dopełniacza imienia („{name}s Profil”).
5. **Cudzysłowy** niemieckie: „…“.
6. **Pory dnia:** „morgens” (6–10), „nachmittags” (13–16), „abends” (19–20), „nachts” (23 i 1–3).
7. **Polecenie** ma najwyżej dwa zdania, bez skrótów i liczebników porządkowych z kropką, i kończy się kropką albo pytajnikiem. Zdanie głośnika nie ma cyfr, znaków `< > = … →` ani wielokropka.
8. **Dwie linie bez postaci** muszą mieć dyktando i Kodowanie w Zapisz: całe polecenie ma tam co najmniej 55 znaków. Przy poprawkach nie skracać go poniżej.

## Na granicy limitu

- **Sudoku**, drugie zdanie: zero znaków zapasu. Przy szerokich postaciach i własnym obrazku ma mniejszą czcionkę, a najmniejsza dozwolona to 5,5 mm. Krótsza wersja w zapasie: „In Zeile, Spalte und Block ist nichts doppelt.”
- **„Nimm:”** zajmuje całe 5 znaków przed kształtami sudoku. „Wähle:” się nie mieści.
- **Nonogram średni i trudny** i **labirynt liczbowy Poziom 6**: po 2 znaki. **Krzyżówka**: 3 znaki.

## Próbny wydruk (faza 4)

**Pomiar w przeglądarce** (2026-12-27, Chromium na Windows, druk do PDF): 63 arkusze, czyli 16 kart bez postaci, z krabem (najszerszy rysunek, więc najwęższy dymek) i z własnym obrazkiem, a pięć najciaśniejszych także na poziomie z najdłuższym poleceniem.

- Każdy arkusz to jedna strona A4.
- Żaden napis nie wchodzi w margines 10 mm po bokach. „Ziel” w labiryncie stoi równo z marginesem.
- Od napisu do krawędzi dymka jest co najmniej 9,2 mm (Kodowanie, własny obrazek).

**Szeroka czcionka Linuksa** (2026-12-27): CI rysuje kartki czcionką o szerokościach DejaVu Sans, a kartka dziedziczy z ekranu odstęp 0,24 mm na literę. Bez postaci 10 z 84 linii poleceń (pl, en, de) wchodziło w margines, najgorzej do 1,7 mm od brzegu, w tym polska krzyżówka (2,4 mm). Z czcionkami Windows i Androida mieściły się wszystkie. iPhone i Mac nie są sprawdzone.

Użytkowniczka wybrała regułę z dymka także bez postaci: najpierw każde zdanie w osobnej linii, potem mniejsza czcionka, nie mniejsza niż 5,5 mm. Układ liczy teraz 0,58 rozmiaru czcionki na literę zamiast 0,50. Po zmianie każda linia ma w Verdanie (te same szerokości) co najmniej 14,6 mm od brzegu. Bez postaci wygląda inaczej:

- po polsku: krzyżówka w dwóch liniach;
- po angielsku: krzyżówka, nonogram i „Od najmniejszego” w dwóch liniach, pierwsza linia Kodowania (Poziomy 1–3) 6,5 zamiast 7 mm;
- po niemiecku: krzyżówka, nonogram i „Od najmniejszego” w dwóch liniach; mniejsza czcionka w labiryncie liczbowym (Poziomy 5 i 6: 6 i 5,8 mm), w szlaczkach (Poziom 3: 6,5 mm) i w drugim zdaniu sudoku (6,2 mm).

**Na papierze**: użytkowniczka potwierdziła wydruki (kroki 4.4 i 4.5, 2026-12-27). Trzy najciaśniejsze karty: Sudoku 9×9, Nonogramm „schwer” (trudny), Zahlenlabyrinth „Stufe 6” (Labirynt liczbowy, Poziom 6).

**Głośnik** (krok 4.6, 2026-12-27): użytkowniczka sprawdziła niemiecki głośnik na iPhonie. Android nie jest sprawdzony, więc krok zostaje otwarty; nie zatrzymuje fazy 5. Na komputerze z Windows bez niemieckiego głosu głośnik jest w Chrome i Edge (głosy z internetu), a w Brave go nie ma, zgodnie z regułą.

## Do osoby znającej niemiecki

Oprócz całej listy warto zapytać osobno:

- czy dla dzieci w tym wieku lepsze jest „Zeile”, czy „Reihe” w sudoku i nonogramie;
- czy „morgens” pasuje jeszcze przy 9 i 10, czy lepiej „vormittags”;
- czy „Wege programmieren” to dobra nazwa dla 5–6-latków, a „Zeichendiktat” jest jasne dla rodzica;
- czy „Nummeriere vom Kleinsten an. Nimm Zahlen oder Punkte.” brzmi naturalnie;
- czy „Zeige mit Pfeilen den kürzesten Weg” jest jasne, gdy dziecko wpisuje strzałki w okienka pod planszą, czy lepiej „Schreibe”;
- czy powtórzone „Schreibe” w Kodowaniu na Poziomie 4 nie razi;
- czy dzieci znają „·” i „:” jako znaki mnożenia i dzielenia.

## Teksty

Zapas to najmniejszy z pomiarów szacunkiem układu. Przy nazwach i umiejętnościach dotyczy najdłuższego słowa w katalogu na telefonie 360 px. „0,0” przy labiryncie znaczy, że napis stoi równo ze ścianą.

| Klucz                                       | Tekst                                                                                        | Najmniejszy zapas | Gdzie                          | Kto przyjął               | Osoba znająca niemiecki |
| ------------------------------------------- | -------------------------------------------------------------------------------------------- | ----------------- | ------------------------------ | ------------------------- | ----------------------- |
| `card.cienie.title`                         | Schatten                                                                                     | 84,8 px           | nazwa w katalogu, 360 px       | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `card.dyktando.title`                       | Zeichendiktat                                                                                | 49,2 px           | nazwa w katalogu, 360 px       | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `card.kodowanie.title`                      | Wege programmieren                                                                           | 34,5 px           | nazwa w katalogu, 360 px       | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `card.krzyzowka.title`                      | Rechenrätsel                                                                                 | 53,7 px           | nazwa w katalogu, 360 px       | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `card.pieniadze.title`                      | Geld vergleichen                                                                             | 64,5 px           | nazwa w katalogu, 360 px       | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `card.niepasuje.title`                      | Was passt nicht                                                                              | 109,8 px          | nazwa w katalogu, 360 px       | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `card.labirynt.title`                       | Labyrinth                                                                                    | 79,5 px           | nazwa w katalogu, 360 px       | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `card.liczby.title`                         | Zahlenlabyrinth                                                                              | 34,1 px           | nazwa w katalogu, 360 px       | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `card.nonogram.title`                       | Nonogramm                                                                                    | 55,0 px           | nazwa w katalogu, 360 px       | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `card.odnajmniejszego.title`                | Der Größe nach ordnen                                                                        | 95,9 px           | nazwa w katalogu, 360 px       | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `card.sekwencje.title`                      | Muster fortsetzen                                                                            | 74,3 px           | nazwa w katalogu, 360 px       | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `card.kopiuj.title`                         | Bild abzeichnen                                                                              | 65,9 px           | nazwa w katalogu, 360 px       | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `card.sudoku.title`                         | Sudoku                                                                                       | 93,0 px           | nazwa w katalogu, 360 px       | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `card.symetria.title`                       | Symmetrie                                                                                    | 70,3 px           | nazwa w katalogu, 360 px       | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `card.szlaczki.title`                       | Schwungübungen                                                                               | 16,9 px           | nazwa w katalogu, 360 px       | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `card.zegar.title`                          | Uhr                                                                                          | 121,5 px          | nazwa w katalogu, 360 px       | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `skill.czas-pieniadze`                      | Zeit und Geld                                                                                | 92,7 px           | znacznik na miniaturze, 360 px | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `skill.liczby`                              | Zahlen                                                                                       | 81,2 px           | znacznik na miniaturze, 360 px | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `skill.logika`                              | Logik                                                                                        | 88,3 px           | znacznik na miniaturze, 360 px | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `skill.rysowanie`                           | Zeichnen                                                                                     | 68,4 px           | znacznik na miniaturze, 360 px | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `skill.spostrzegawczosc`                    | Genau hinsehen                                                                               | 69,0 px           | znacznik na miniaturze, 360 px | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `sheet.label.start`                         | Start                                                                                        | 0,0 mm            | labirynt, do marginesu         | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `sheet.label.finish`                        | Ziel                                                                                         | 0,0 mm            | labirynt, do marginesu         | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `sheet.sudoku.use`                          | Nimm:                                                                                        | 0,3 mm            | ramka pod planszą              | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `sheet.zegar.partOfDay.morning`             | morgens                                                                                      | 13,9 mm           | pod tarczą, Połącz             | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `sheet.zegar.partOfDay.afternoon`           | nachmittags                                                                                  | 8,7 mm            | pod tarczą, Połącz             | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `sheet.zegar.partOfDay.evening`             | abends                                                                                       | 15,2 mm           | pod tarczą, Połącz             | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `sheet.zegar.partOfDay.night`               | nachts                                                                                       | 15,2 mm           | pod tarczą, Połącz             | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `sheet.symetria.instruction`                | Zeichne die andere Hälfte wie im Spiegel.                                                    | 19,8 mm           | dymek                          | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `sheet.sekwencje.instruction`               | Was passt in das leere Feld? Ergänze es.                                                     | 50,0 mm           | bez postaci                    | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `sheet.sudoku.instruction`                  | Fülle die leeren Felder aus. In Zeile, Spalte und Block darf nichts doppelt sein.            | 0,7 mm            | dymek                          | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `sheet.nonogram.instruction`                | Male die Kästchen nach den Zahlen aus. Was entsteht?                                         | 8,0 mm            | bez postaci                    | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `sheet.nonogram.latwy.instruction`          | Male jede Zeile nach den Zeichen aus.                                                        | 32,7 mm           | dymek                          | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `sheet.dyktando.instruction`                | Beginne beim Punkt. Folge den Pfeilen auf den Gitterlinien.                                  | 26,3 mm           | dymek                          | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `sheet.pieniadze.instruction`               | Wo ist mehr Geld? Schreibe &lt;, &gt; oder =.                                                | 53,5 mm           | bez postaci                    | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `sheet.niepasuje.instruction`               | Was passt nicht dazu? Kreise es ein.                                                         | 64,0 mm           | bez postaci                    | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `sheet.kopiuj.instruction`                  | Zeichne das Bild im leeren Gitter ab.                                                        | 32,7 mm           | dymek                          | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `sheet.krzyzowka.instruction`               | Löse das Rätsel. Rechne nach rechts und nach unten.                                          | 11,5 mm           | bez postaci                    | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `sheet.odnajmniejszego.instruction`         | Nummeriere vom Kleinsten an. Nimm Zahlen oder Punkte.                                        | 17,8 mm           | bez postaci                    | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `sheet.cienie.instruction`                  | Verbinde jedes Bild mit seinem Schatten.                                                     | 23,0 mm           | dymek                          | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `sheet.szlaczki.dots.instruction`           | Fahre mit dem Stift die Punkte nach.                                                         | 35,9 mm           | dymek                          | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `sheet.szlaczki.dotsThenFree.instruction`   | Fahre die Punkte nach und male dann allein weiter.                                           | 0,5 mm            | dymek                          | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `sheet.szlaczki.line.instruction`           | Male das Muster bis zum Ende der Linie weiter.                                               | 3,7 mm            | dymek                          | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `sheet.liczby.byOne.instruction`            | Folge den Zahlen 1, 2, 3… vom Start zum Ziel.                                                | 6,9 mm            | dymek                          | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `sheet.liczby.byTwo.instruction`            | Zähle in Zweierschritten: 2, 4, 6… vom Start zum Ziel.                                       | 14,5 mm           | bez postaci                    | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `sheet.liczby.byFive.instruction`           | Zähle in Fünferschritten: 5, 10, 15… vom Start zum Ziel.                                     | 8,0 mm            | bez postaci                    | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `sheet.zegar.odczytaj.instruction`          | Wie spät ist es? Schreibe es unter die Uhr.                                                  | 39,5 mm           | bez postaci                    | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `sheet.zegar.dorysuj.instruction`           | Zeichne den kurzen und den langen Zeiger ein.                                                | 6,9 mm            | dymek                          | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `sheet.zegar.polacz.instruction`            | Verbinde jede Uhr mit der passenden Uhrzeit.                                                 | 10,1 mm           | dymek                          | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `sheet.kodowanie.zapisz.instruction`        | Zeige mit Pfeilen den kürzesten Weg zum Ziel. Ein Pfeil ist ein Schritt.                     | 6,9 mm            | dymek                          | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `sheet.kodowanie.zapisz.instructionGrouped` | Schreibe den kürzesten Weg zum Ziel auf. Schreibe immer eine Zahl und einen Pfeil.           | 19,8 mm           | dymek                          | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `sheet.kodowanie.wykonaj.instruction`       | Folge den Pfeilen. Kreise ein, wo du ankommst.                                               | 29,0 mm           | bez postaci                    | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `speech.pieniadze.instruction`              | Wo ist mehr Geld? Setze das Zeichen ein: größer, kleiner oder gleich.                        | –                 | bez limitu                     | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `speech.niepasuje.instruction`              | Wähle in jeder Reihe aus, was nicht dazu passt.                                              | –                 | bez limitu                     | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `speech.odnajmniejszego.instruction`        | Ordne die Bilder vom kleinsten zum größten. Ziehe sie mit dem Finger.                        | –                 | bez limitu                     | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `speech.liczby.byOne.instruction`           | Fahre mit dem Finger die Zahlen entlang: eins, zwei, drei und so weiter, vom Start zum Ziel. | –                 | bez limitu                     | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `speech.liczby.byTwo.instruction`           | Zähle in Zweierschritten: zwei, vier, sechs und so weiter, vom Start zum Ziel.               | –                 | bez limitu                     | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `speech.liczby.byFive.instruction`          | Zähle in Fünferschritten: fünf, zehn, fünfzehn und so weiter, vom Start zum Ziel.            | –                 | bez limitu                     | użytkowniczka, 2026-12-26 | do sprawdzenia          |
| `speech.kodowanie.wykonaj.instruction`      | Zeichne den Weg, den die Pfeile zeigen.                                                      | –                 | bez limitu                     | użytkowniczka, 2026-12-26 | do sprawdzenia          |

## Pozostałe teksty ekranu (faza 3)

Szkic agenta według zasad powyżej. Całość jest w `src/i18n/messages/de/`. Stan: użytkowniczka przyjęła nazwy poziomów i trybów, a potem obejrzała strony w kroku 3.6 (2026-12-26). Wszystkie sprawdzi osoba znająca niemiecki (faza 5).

| Po polsku                                          | Po niemiecku                                      | Znaczenie i uwaga                                        |
| -------------------------------------------------- | ------------------------------------------------- | -------------------------------------------------------- |
| łatwy / średni / trudny, Poziom 1…N                | leicht / mittel / schwer, Stufe 1…N               | „Stufe” to stopień, poziom                               |
| Odczytaj / Dorysuj / Połącz (zegar)                | Ablesen / Einzeichnen / Verbinden                 | Odczytywanie / Dorysowywanie / Łączenie                  |
| Zapisz / Wykonaj (Kodowanie)                       | Aufschreiben / Ausführen                          | Zapisywanie / Wykonywanie                                |
| Generuj / Drukuj                                   | Erstellen / Drucken                               | Utwórz / Drukuj                                          |
| Rozwiąż na ekranie                                 | Am Bildschirm lösen                               | dosłownie                                                |
| Postać, ulubiona postać                            | Figur, Lieblingsfigur                             |                                                          |
| Interaktywna, Interaktywne karty                   | Interaktiv, Interaktive Arbeitsblätter            |                                                          |
| Jak to działa                                      | So funktioniert es                                | „Tak to działa”                                          |
| {imię}: „Edytuj …”, „Usuń …”, „{karta} na ekranie” | „Bearbeiten: …”, „Löschen: …”, „Am Bildschirm: …” | po dwukropku, żeby nie odmieniać imienia ani nazwy       |
| Nie ma więcej różnych kart na poziomie „…”         | Für „…“ gibt es keine weiteren Arbeitsblätter.    | bez słowa „Stufe”, bo nazwa poziomu sama brzmi „Stufe 3” |
| monety 1 i 2 €                                     | Münzen zu 1 und 2 €                               | znak po liczbie, jak po polsku                           |
| złote                                              | Zloty                                             | niemiecka pisownia bez „ł”                               |
| obiekt                                             | Motiv                                             | obrazek, który powstaje w kratce                         |

Stopka „Feedback geben” prowadzi do niemieckiego formularza (pytanie 7, GitHub 701). Jego teksty i napisy na banerze (`survey/`) też są do pokazania osobie znającej niemiecki.

Do osoby znającej niemiecki, poza listą wyżej: czy „Gänge” to dobre słowo na alejki labiryntu, „Lineatur” na linie w szlaczkach, a „Stapel” na kupki pieniędzy.
