# Decyzje o tekstach drukowanych i czytanych (S-76, faza 1)

**Stan: użytkowniczka wybrała 2026-12-26 nazwy kart, umiejętności, podpisy na kartce i wszystkie teksty, które miały warianty. Pozostałe polecenia miały jedną wersję i są rekomendacją. Żadnego nie sprawdziła osoba znająca francuski z Francji (GitHub 704), więc każdy ma status „do sprawdzenia”.** Następne fazy mogą ruszyć, ale po poprawkach może być trzeba zbudować miniatury jeszcze raz.

Podgląd: [print-fit/index.html](print-fit/index.html). Pomiar: [print-fit/report.md](print-fit/report.md). Teksty, ich znaczenie po polsku i warianty: [print-fit/texts.mts](print-fit/texts.mts).

Ponowny pomiar z katalogu głównego repo (ok. minuty):

```
node --experimental-strip-types context/changes/french-version/print-fit/measure.mts
```

## Odpowiedzi na pytania 1–4 z planu

| Nr  | Pytanie        | Decyzja                                                                                          |
| --- | -------------- | ------------------------------------------------------------------------------------------------ |
| 1   | Zwrot          | do dziecka „tu”, do rodzica „vous”, na przyciskach bezokolicznik                                 |
| 2   | Nazwy kart     | tabela „Teksty”; nazwy czyta rodzic, więc nie mają trybu rozkazującego na „tu”                   |
| 3   | Słowo na start | „Départ”, w parze z „Arrivée”. W kółku Kodowania ma mniejszą czcionkę                            |
| 4   | Pory dnia      | „le matin”, „l’après-midi”, „le soir”, „la nuit”; „la nuit” także na nowym kluczu na godziny 0–4 |

Przed wyborem nazw i poleceń warianty oceniło drugie AI. Po jego uwagach zmieniły się dwa polecenia: nonogram („Quelle image apparaît ?” zamiast „Quelle image se cache ?”) i Kodowanie Wykonaj („l’image” zamiast „la case”, bo dziecko zakreśla obrazek). Nie zastępuje to osoby z Francji.

## Zasady języka

1. **Zwrot.** Do dziecka (`sheet.*` i `speech.*`) „tu” w trybie rozkazującym. Do rodzica (reszta) „vous”, a na przyciskach bezokolicznik („Imprimer”).
2. **Twarda spacja** U+00A0 przed `? ! : ; €` i wewnątrz « ». W kodzie zapisana jako `\u00a0`. Wąskiej (U+202F) nie używamy.
3. **Apostrof** U+2019 („l’arrivée”). Wielkie litery zachowują akcent („Écris”). W nazwach i nagłówkach wielka jest tylko pierwsza litera.
4. **Polecenia na kartce** bez cudzysłowów, bo zdanie kończące się „? »” rozpadłoby się na dwie linie. Najwyżej dwa zdania, bez skrótów z kropką.
5. **Zdanie głośnika** nie ma cyfr ani znaków `< > = … →`.
6. **Parametry** nigdy po „de”, „le”, „la”, „que”, bo psuje je elizja („d’Anna”): „Supprimer le profil « {name} » ?”, „Enregistré pour {name}”.
7. **Poziomy** zgadzają się z „niveau”: facile, moyen, difficile.
8. **Dziecko** to „l’enfant”. Bez słów z rodzajem dziecka („tout seul” / „toute seule”); zamiast nich „sans aide”.
9. **Słownictwo**, do potwierdzenia: fiche (karta), quadrillage (kratka do rysowania), case (pole), ligne, colonne, bloc, départ, arrivée, aiguille (wskazówka), écran, fichier, „8 Mo” (8 MB). Na kratkę do rysowania zawsze „quadrillage”, nie „grille”.

## Zależało od fazy 2

Faza 2 jest zrobiona: kod ma i kółko startu, i klucz na godziny po północy.

- **Kółko startu**: „Départ” w zwykłym rozmiarze jest za szerokie. `startTextSize` liczy 0,55 na literę i daje mu 89–93% zwykłej czcionki, więc mieści się w prawdziwej pogrubionej czcionce z zapasem co najmniej 0,2 mm na kartce (Segoe UI i Arial). Czcionki telefonu sprawdzi wydruk w fazie 4.
- **Prawdziwa szerokość „Départ”** (3,24 wielkości czcionki) jest w raporcie, w wierszu `sheet.label.start`, i w teście `src/lib/coding/layout.test.ts`.
- **Twarda spacja**: łamanie dymka ją zachowuje.
- **`sheet.zegar.partOfDay.smallHours`**: klucz jest w słownikach. Słowo zmierzono pod nim, przy godzinach 1–3.

## Do osoby z Francji

Oprócz całej listy warto zapytać osobno:

- czy lepiej „Dessin fléché” czy „Dessin codé”, „Nonogramme” czy „Logimage”;
- czy „Déplacements codés” i „Graphisme et frises” są zrozumiałe dla rodzica;
- czy „la nuit” pasuje przy 23:00 i przy 1:00–3:59, a „le soir” przy 19:00–20:59;
- czy „Avec” przed rzędem kształtów pod sudoku jest jasne bez dwukropka;
- czy „Colorie selon les nombres” i „selon les repères” brzmią naturalnie;
- czy „Chiffres ou points.” bez czasownika jest w porządku w poleceniu dla dziecka;
- czy „Entoure l’image où tu arrives” brzmi naturalnie;
- czy dzieci znają „·” i „:” jako znaki mnożenia i dzielenia;
- czy w opisach poziomów „Kto ma więcej” lepiej „pièces de 1 et 2 €” niż „pièces : 1 et 2 €”;
- czy „Compter les images” i polecenia karty „Policz” brzmią naturalnie.

## Szkic całego słownika

[texts-draft.json](texts-draft.json) ma wszystkie 420 kluczy słownika po francusku (stan `main` z 2026-12-27): teksty z tabeli niżej i tłumaczenie maszynowe pozostałych, według zasad z tego pliku. Powstał do wspólnego arkusza `context/changes/german-version/arkusz-4-jezyki.xlsx`. Nie sprawdziła go osoba znająca francuski. Faza 3 może z niego zbudować słownik; najpierw trzeba wpisać poprawki z arkusza i dodać klucze, które doszły później.

Faza 3 zbudowała słownik z tego szkicu. Od tej chwili źródłem tekstów są pliki `src/i18n/messages/fr*`, a szkic zostaje jako ślad. Arkusz w repo nie miał jeszcze poprawek osoby sprawdzającej. Zmiany względem szkicu:

- **`page.cardDescription`** zastąpił 16 osobnych zdań pod nagłówkiem karty. Nazwy kart w „Jak to działa” i w `bar.nonogramLevel` stoją w « », tak jak po polsku.
- **`failure.exhausted*`**: „pour « {level} »” zamiast „au niveau « {level} »”, bo z numerem wychodziło „au niveau « Niveau 3 »”.
- **`howItWorks.seasons.events`** nie nazywa świąt, które we Francji są innego dnia (babcia i dziadek, dzień dziecka) albo ich tam nie ma (dzień misia). Zostały postacie i daty.
- **`age.teens`**: „en général pour les adolescents” zamiast „en général adolescents”.

## Karta „Policz” (S-79)

Doszła po fazie 1, więc tych tekstów nie wybierała użytkowniczka. Teksty z kartki zmierzone tak samo jak pozostałe, dymek z każdą postacią i własnym obrazkiem, prawdziwa czcionka w przeglądarce. Każdy bez postaci mieści się w jednej linii. Pozostałe klucze karty (`levels.policz.*`, `answer.policz.*`, `bar.answer`, `bar.chooseAnswer`) są w słowniku i nie mają limitu z kartki.

| Klucz                                 | Tekst                                            | Najmniejszy zapas | Gdzie                    | Kto przyjął  | Osoba z Francji |
| ------------------------------------- | ------------------------------------------------ | ----------------- | ------------------------ | ------------ | --------------- |
| `sheet.policz.kropki.instruction`     | Compte les images. Dessine autant de points.     | 57,4 mm           | bez postaci              | rekomendacja | do sprawdzenia  |
| `sheet.policz.zakresl.instruction`    | Compte les images. Entoure le bon nombre.        | 62,8 mm           | bez postaci              | rekomendacja | do sprawdzenia  |
| `sheet.policz.wpisz.instruction`      | Compte les images. Écris combien il y en a.      | 63,9 mm           | bez postaci              | rekomendacja | do sprawdzenia  |
| `sheet.policz.wymieszane.instruction` | Compte les images identiques. Écris leur nombre. | 46,6 mm           | bez postaci              | rekomendacja | do sprawdzenia  |
| `card.policz.title`                   | Compter les images                               | 84,6 px           | nazwa w katalogu, 360 px | rekomendacja | do sprawdzenia  |

Nazwa i opis weszły do słownika razem z rejestrem. Opis nie był mierzony, bo nie ma limitu:

> L’enfant compte des images éparpillées et montre combien il y en a : en dessinant autant de points, en entourant un nombre parmi trois ou en écrivant le nombre. La fiche a quatre lignes, chacune avec une seule sorte d’image et une place pour la réponse, ou bien un seul cadre d’images mélangées et, en dessous, une image de chaque sorte avec une case vide pour le nombre. Le niveau change jusqu’à combien l’enfant compte et si les sortes sont mélangées ; « Réponse » se choisit aux niveaux avec des lignes, et avec les couleurs activées, les images sont en couleurs.

## Polecenia w dwóch liniach

Po fazie 1 karty bez postaci zaczęły liczyć litery szerzej (GitHub 761), więc cztery polecenia stoją teraz w dwóch liniach, zdanie pod zdaniem: nonogram, „Od najmniejszego”, „Kto ma więcej” i Kodowanie Wykonaj. W innych językach też tak bywa. Zapas „bez postaci” w tabeli niżej jest z fazy 1, dla jednej linii; aktualny jest w [print-fit/report.md](print-fit/report.md). Lista jest w `TWO_LINES.fr` w `src/lib/plain-instruction-cards.test.ts`.

## Głos z Kanady

Pytanie 5 planu nie dostało odpowiedzi, więc obowiązuje rekomendacja: gdy urządzenie ma tylko głos kanadyjski, głośnik czyta nim.

## Teksty

Zapas to najmniejszy z pomiarów. Przy nazwach i umiejętnościach dotyczy najdłuższego słowa na telefonie 360 px. „0,0” przy labiryncie znaczy, że napis stoi równo ze ścianą. Osoba z Francji: **do sprawdzenia** przy każdym tekście.

| Klucz                                       | Tekst                                                                                          | Najmniejszy zapas | Gdzie                         | Kto przyjął               | Osoba z Francji |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------- | ----------------- | ----------------------------- | ------------------------- | --------------- |
| `card.cienie.title`                         | Les ombres                                                                                     | 93,5 px           | nazwa w katalogu, 360 px      | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `card.dyktando.title`                       | Dessin fléché                                                                                  | 99,1 px           | nazwa w katalogu, 360 px      | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `card.kodowanie.title`                      | Déplacements codés                                                                             | 45,1 px           | nazwa w katalogu, 360 px      | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `card.krzyzowka.title`                      | Calculs croisés                                                                                | 95,5 px           | nazwa w katalogu, 360 px      | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `card.pieniadze.title`                      | Comparer des sommes d’argent                                                                   | 76,3 px           | nazwa w katalogu, 360 px      | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `card.niepasuje.title`                      | L’intrus                                                                                       | 95,5 px           | nazwa w katalogu, 360 px      | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `card.labirynt.title`                       | Labyrinthe                                                                                     | 71,0 px           | nazwa w katalogu, 360 px      | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `card.liczby.title`                         | Labyrinthe des nombres                                                                         | 71,0 px           | nazwa w katalogu, 360 px      | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `card.nonogram.title`                       | Nonogramme                                                                                     | 46,5 px           | nazwa w katalogu, 360 px      | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `card.odnajmniejszego.title`                | Ranger par taille                                                                              | 95,5 px           | nazwa w katalogu, 360 px      | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `card.sekwencje.title`                      | Suites logiques                                                                                | 86,1 px           | nazwa w katalogu, 360 px      | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `card.kopiuj.title`                         | Dessin sur quadrillage                                                                         | 66,1 px           | nazwa w katalogu, 360 px      | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `card.sudoku.title`                         | Sudoku                                                                                         | 93,0 px           | nazwa w katalogu, 360 px      | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `card.symetria.title`                       | Symétrie                                                                                       | 84,5 px           | nazwa w katalogu, 360 px      | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `card.szlaczki.title`                       | Graphisme et frises                                                                            | 69,8 px           | nazwa w katalogu, 360 px      | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `card.zegar.title`                          | Lire l’heure                                                                                   | 98,3 px           | nazwa w katalogu, 360 px      | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `skill.czas-pieniadze`                      | Temps et argent                                                                                | 82,5 px           | znaczek na miniaturze, 360 px | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `skill.liczby`                              | Nombres                                                                                        | 67,9 px           | znaczek na miniaturze, 360 px | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `skill.logika`                              | Logique                                                                                        | 74,0 px           | znaczek na miniaturze, 360 px | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `skill.rysowanie`                           | Dessin                                                                                         | 81,3 px           | znaczek na miniaturze, 360 px | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `skill.spostrzegawczosc`                    | Observation                                                                                    | 51,4 px           | znaczek na miniaturze, 360 px | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `sheet.label.start`                         | Départ                                                                                         | 0,0 mm            | labirynt, do marginesu        | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `sheet.label.finish`                        | Arrivée                                                                                        | 0,0 mm            | labirynt, do marginesu        | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `sheet.sudoku.use`                          | Avec                                                                                           | 3,0 mm            | ramka pod planszą             | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `sheet.zegar.partOfDay.morning`             | le matin                                                                                       | 12,6 mm           | pod tarczą, Połącz            | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `sheet.zegar.partOfDay.afternoon`           | l’après-midi                                                                                   | 7,4 mm            | pod tarczą, Połącz            | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `sheet.zegar.partOfDay.evening`             | le soir                                                                                        | 13,9 mm           | pod tarczą, Połącz            | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `sheet.zegar.partOfDay.night`               | la nuit                                                                                        | 13,9 mm           | pod tarczą, Połącz            | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `sheet.zegar.partOfDay.smallHours`          | la nuit                                                                                        | 13,9 mm           | pod tarczą, Połącz            | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `sheet.symetria.instruction`                | Dessine l’autre moitié, comme dans un miroir.                                                  | 6,9 mm            | dymek                         | rekomendacja              | do sprawdzenia  |
| `sheet.sekwencje.instruction`               | Que manque-t-il ? Complète les cases vides.                                                    | 39,5 mm           | bez postaci                   | rekomendacja              | do sprawdzenia  |
| `sheet.sudoku.instruction`                  | Complète les cases vides. Pas de répétition par ligne, colonne ou bloc.                        | 6,9 mm            | dymek                         | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `sheet.nonogram.instruction`                | Colorie selon les nombres. Quelle image apparaît ?                                             | 15,0 mm           | bez postaci                   | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `sheet.nonogram.latwy.instruction`          | Colorie chaque ligne selon les repères.                                                        | 26,3 mm           | dymek                         | rekomendacja              | do sprawdzenia  |
| `sheet.dyktando.instruction`                | Pars du point. Suis les flèches sur les lignes du quadrillage.                                 | 0,5 mm            | dymek                         | rekomendacja              | do sprawdzenia  |
| `sheet.pieniadze.instruction`               | Où y a-t-il le plus d’argent ? Écris &lt;, &gt; ou =.                                          | 25,5 mm           | bez postaci                   | rekomendacja              | do sprawdzenia  |
| `sheet.niepasuje.instruction`               | Quel est l’intrus ? Entoure-le.                                                                | 81,5 mm           | bez postaci                   | rekomendacja              | do sprawdzenia  |
| `sheet.kopiuj.instruction`                  | Reproduis le dessin sur le quadrillage vide.                                                   | 10,1 mm           | dymek                         | rekomendacja              | do sprawdzenia  |
| `sheet.krzyzowka.instruction`               | Complète les calculs, en ligne et en colonne.                                                  | 6,9 mm            | dymek                         | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `sheet.odnajmniejszego.instruction`         | Numérote du plus petit au plus grand. Chiffres ou points.                                      | 4,8 mm            | bez postaci                   | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `sheet.cienie.instruction`                  | Relie chaque image à son ombre.                                                                | 52,1 mm           | dymek                         | rekomendacja              | do sprawdzenia  |
| `sheet.szlaczki.dots.instruction`           | Repasse sur les pointillés avec ton crayon.                                                    | 13,4 mm           | dymek                         | rekomendacja              | do sprawdzenia  |
| `sheet.szlaczki.dotsThenFree.instruction`   | Repasse sur les pointillés, puis continue sans aide.                                           | 0,7 mm            | dymek                         | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `sheet.szlaczki.line.instruction`           | Continue la frise jusqu’au bout de la ligne.                                                   | 10,1 mm           | dymek                         | rekomendacja              | do sprawdzenia  |
| `sheet.liczby.byOne.instruction`            | Suis les nombres 1, 2, 3… du départ à l’arrivée.                                               | 4,2 mm            | dymek                         | rekomendacja              | do sprawdzenia  |
| `sheet.liczby.byTwo.instruction`            | Compte de 2 en 2 : 2, 4, 6… du départ à l’arrivée.                                             | 0,5 mm            | dymek                         | rekomendacja              | do sprawdzenia  |
| `sheet.liczby.byFive.instruction`           | Compte de 5 en 5 : 5, 10, 15… du départ à l’arrivée.                                           | 0,7 mm            | dymek                         | rekomendacja              | do sprawdzenia  |
| `sheet.zegar.odczytaj.instruction`          | Quelle heure est-il ? Écris-la sous l’horloge.                                                 | 29,0 mm           | bez postaci                   | rekomendacja              | do sprawdzenia  |
| `sheet.zegar.dorysuj.instruction`           | Dessine la petite et la grande aiguille.                                                       | 23,0 mm           | dymek                         | rekomendacja              | do sprawdzenia  |
| `sheet.zegar.polacz.instruction`            | Relie chaque horloge à la bonne heure.                                                         | 29,5 mm           | dymek                         | rekomendacja              | do sprawdzenia  |
| `sheet.kodowanie.zapisz.instruction`        | Trouve le chemin le plus court jusqu’à l’arrivée. Écris une flèche par pas.                    | 0,9 mm            | dymek                         | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `sheet.kodowanie.zapisz.instructionGrouped` | Trouve le chemin le plus court jusqu’à l’arrivée. Écris à chaque fois un nombre et une flèche. | 0,9 mm            | dymek                         | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `sheet.kodowanie.wykonaj.instruction`       | Suis les flèches. Entoure l’image où tu arrives.                                               | 22,0 mm           | bez postaci                   | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `speech.pieniadze.instruction`              | Où y a-t-il le plus d’argent ? Mets le signe : plus grand, plus petit ou égal.                 | –                 | głośnik                       | rekomendacja              | do sprawdzenia  |
| `speech.niepasuje.instruction`              | Choisis l’intrus dans chaque ligne.                                                            | –                 | głośnik                       | rekomendacja              | do sprawdzenia  |
| `speech.odnajmniejszego.instruction`        | Range les images de la plus petite à la plus grande. Déplace-les avec ton doigt.               | –                 | głośnik                       | rekomendacja              | do sprawdzenia  |
| `speech.liczby.byOne.instruction`           | Passe ton doigt sur les nombres, dans l’ordre, du départ à l’arrivée.                          | –                 | głośnik                       | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `speech.liczby.byTwo.instruction`           | Compte de deux en deux, du départ à l’arrivée.                                                 | –                 | głośnik                       | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `speech.liczby.byFive.instruction`          | Compte de cinq en cinq, du départ à l’arrivée.                                                 | –                 | głośnik                       | użytkowniczka, 2026-12-26 | do sprawdzenia  |
| `speech.kodowanie.wykonaj.instruction`      | Trace le chemin que montrent les flèches.                                                      | –                 | głośnik                       | rekomendacja              | do sprawdzenia  |
