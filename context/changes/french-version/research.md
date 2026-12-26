---
date: 2026-12-26T21:26:41+01:00
researcher: Claude (Opus 5.6)
git_commit: 8b6abc38389f785dbfd91bfd403333c6e2812c32
branch: claude/french-version-plan-9017b4
repository: drpc1/printo-kids
topic: "S-76 french-version: co francuski z Francji wymaga inaczej niż niemiecki, hiszpański i portugalski"
tags: [research, i18n, french, print, typography, speech, clock, S-76]
status: complete
last_updated: 2026-12-26
last_updated_by: Claude (Opus 5.6)
---

# Research: wersja francuska (S-76, GitHub 704)

**Git Commit**: 8b6abc38 (merge PR 753) · **Branch**: claude/french-version-plan-9017b4 · **Repository**: drpc1/printo-kids

Ten dokument opisuje to, czym francuski różni się od języków już zaplanowanych. Wspólne ustalenia (rejestr, adresy, słownik, limity druku, miniatury, smoke) są w `context/changes/german-version/research.md`. Research zrobiony bez subagentów i bez rozmowy z użytkowniczką.

**Wszystkie francuskie teksty w tym dokumencie to szkic agenta. Nie sprawdziła ich osoba znająca francuski.** Znak „~” w przykładach oznacza twardą spację.

## Research Question

Czego francuski z Francji wymaga inaczej: długość poleceń, spacje przed „? ! : ;” i cudzysłowy « », zwrot, słowo na start, pory dnia, liczba mnoga, euro, nazwy kart, głosy?

## Summary

1. **Typografia to największa różnica i jedyna, która wymaga zmiany kodu w kilku miejscach.** Przed „? ! : ;” stoi twarda spacja. Łamanie dymka zamienia ją dziś na zwykłą i dwa istniejące testy są wtedy czerwone. Dwukropek na przyciskach paska jest wpisany w kod, więc po francusku wyszłoby „Niveau:” zamiast „Niveau~:”.
2. **„Départ” nie mieści się w kółku Kodowania nawet po wspólnej fazie 2 z planów S-74 i S-75.** Słowo ma szersze litery niż szacunek 0,52. Pogrubione wychodzi poza wnętrze kółka o 0,5–0,9 mm na kartce.
3. **„Utilise~:” („Użyj:”) nie mieści się przed kształtami sudoku.** Pasuje „Avec” („Z”), bez dwukropka.
4. **Polecenia się mieszczą.** Każde z 24 ma w szkicu wersję, która przechodzi testy układu. Najciaśniejsze jest „Od najmniejszego” (1 znak zapasu).
5. **Pory dnia mogą się obejść czterema słowami**: „le matin, l’après-midi, le soir, la nuit”. To słowa z programu przedszkola. Piąty klucz z S-74 dostaje wtedy to samo słowo co noc.
6. **Dwa tony**: do dziecka „tu”, do rodzica „vous”. Tak jak w portugalskim, inaczej niż w niemieckim i hiszpańskim.
7. **Głos jest łatwiejszy niż po portugalsku.** Chrome na komputerze i fabryczny iPhone mają głos z Francji. Reguła wyboru działa bez zmian.

## Detailed Findings

### 1. Tag, `hreflang` i liczba mnoga

- Wpis: `id: "fr"`, `tag: "fr-FR"`, `hreflang: "fr"`, `nativeName: "Français"`, `inProduction: false` (typ: `src/i18n/languages.ts:3-12`). Sam kod w `hreflang`, jak w pozostałych językach; innej wersji francuskiego nie ma.
- `Intl.PluralRules("fr-FR")` ma `one`, `many`, `other` (Node 24.21, ICU 78.3, CLDR 48). **`one` obejmuje 0 i 1**, 2, 21 i 81 to `other`, a 1 000 000 to `many`.
- Klucz z formami jest jeden: `levels.sudoku.blanks`. Test kompletności wymaga też `many` (`src/i18n/messages-check.ts:48-51`), choć sudoku ma najwyżej 81 pól. Szkic: `one` „{count} case vide sur {total}”, `other` „{count} cases vides sur {total}”, `many` „{count} de cases vides sur {total}”.
- `ListFormat` daje „1, 2 et 5”. Sortowanie stawia „É” przy „E”, a „Œ” przy „O” (sprawdzone).

### 2. Typografia

**Zasada.** We Francji przed `? ! ;` stoi wąska twarda spacja (U+202F), a przed `:` zwykła twarda (U+00A0). Źródła dopuszczają U+00A0 wszędzie ([Écrivain](https://ecrivain.org/references/typographie-francaise/), [correcteurdorthographe.com](https://correcteurdorthographe.com/ponctuation/)). W cudzysłowie « » też stoi twarda spacja; co do jej szerokości źródła się różnią. To źródła wtórne, nie leksykon Imprimerie nationale.

**Wniosek: U+00A0 we wszystkich miejscach.** Jeden znak, łatwy do sprawdzenia testem. Na kartce ma szerokość zwykłej spacji. Kwota ma go też przed znakiem euro („5~€”, tak samo pisze `Intl.NumberFormat("fr-FR")`).

**Co się z nim dzieje w kodzie:**

| Miejsce                                                                                                                   | Dziś                                                         | Skutek po francusku                                                                 |
| ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| `breakSentence`, `src/lib/sheet/speech.ts:99`                                                                             | dzieli po `\s+`, a `\s` obejmuje U+00A0; łączy zwykłą spacją | twarda spacja ginie; linia mogłaby też zacząć się od „:”                            |
| `instructionLines`, `speech.ts:72`                                                                                        | tnie po `[.?!]` i `\s+`                                      | „vois-tu~?” zostaje całe; rozcięłoby się tylko zdanie z „?~»”, więc bez cudzysłowów |
| `src/components/LevelChoice.tsx:62`, `CharacterChoiceControl.tsx:66`, `SudokuChoice.tsx:46`, `WorksheetGenerator.tsx:177` | dwukropek wpisany w kod: `{name}:`                           | „Niveau:” bez spacji na pasku każdej karty                                          |
| `bar.choiceName` i klucze `play.*` z dwukropkiem                                                                          | dwukropek jest w słowniku                                    | bez zmiany kodu                                                                     |
| `barButton`, `tests/e2e/english-cards.spec.ts:18-20`                                                                      | wyrażenie `^<nazwa>: \S`                                     | nie znajdzie „Niveau~: 3”                                                           |

Próba z testami: szkic francuski podstawiony w pamięci pod `en`, testy dymka, linii bez postaci, ramki sudoku, zegara, labiryntów i Kodowania. **Z twardymi spacjami 417 zielonych, 2 czerwone** („no word is lost”, labirynt liczbowy Poziom 5 i 6). **Ze zwykłymi 419 zielonych.** Dzielenie tylko po zwykłej spacji zachowuje twardą i nie zmienia miejsca łamania w obu zdaniach (sprawdzone na kopii funkcji).

**Playwright** sprowadza twardą spację na stronie do zwykłej. Szukanie po napisie działa, a wyrażenie regularne z U+00A0 nie znajduje niczego (sprawdzone na sztucznej stronie). Dlatego e2e nie może wkładać tekstu ze słownika do wyrażenia bez zamiany spacji.

**Zapis w kodzie.** Reguła ESLint `no-irregular-whitespace` przepuszcza U+00A0 w zwykłym napisie, a zgłasza w szablonie i w komentarzu (sprawdzone). Znaku nie widać w edytorze ani w diffie, więc czytelniejszy jest zapis `\u00a0`.

**Apostrof.** „l’arrivée”, „d’argent” z U+2019, jak w angielskim słowniku.

### 3. Długość poleceń

**Metoda.** Kopia skryptu z `portuguese-version/print-fit/measure.mts` ze szkicem francuskim, w folderze tymczasowym, niezacommitowana. Woła funkcje układu z aplikacji. To szacunek z liczby liter, a nie wydruk. Limity: 47 znaków w linii dymka, 52 w jednym z dwóch zdań, 54 albo 58 w linii bez postaci (`german-version/research.md`, punkt 4). Twarda spacja liczy się jak litera.

| Polecenie                   | Szkic                                                                              | Znaczenie                                                           | Znaki | Zapas (znaki) |
| --------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------- | ----- | ------------- |
| Od najmniejszego            | Numérote du plus petit au plus grand. Chiffres ou points.                          | Ponumeruj od najmniejszego do największego. Cyfry albo kropki.      | 57    | **1**         |
| Szlaczki, Poziom 3          | Repasse sur les pointillés, puis continue sans aide.                               | Poprowadź po kropkach, potem rysuj dalej bez pomocy.                | 52    | **2**         |
| Nonogram, średni i trudny   | Colorie selon les nombres. Que vois-tu apparaître~?                                | Koloruj według liczb. Co się pojawia?                               | 51    | 3             |
| Dyktando                    | Pars du point. Suis les flèches sur les lignes du quadrillage.                     | Zacznij od kropki. Idź za strzałkami po liniach kratki.             | 62    | 5 w dymku     |
| Labirynt liczbowy, Poziom 6 | Compte de 5 en 5~: 5, 10, 15… du départ à l’arrivée.                               | Licz co 5: 5, 10, 15… od startu do mety.                            | 52    | 6             |
| Kodowanie Zapisz            | Trouve le plus court chemin jusqu’à l’arrivée. Écris une flèche par pas.           | Znajdź najkrótszą drogę do mety. Zapisz jedną strzałkę na krok.     | 72    | 6 w dymku     |
| Kodowanie Wykonaj           | Suis les flèches. Entoure la case où tu arrives.                                   | Idź za strzałkami. Zakreśl pole, do którego dojdziesz.              | 48    | 6             |
| Kodowanie Zapisz, Poziom 4  | Écris le plus court chemin jusqu’à l’arrivée. Chaque fois un nombre et une flèche. | Zapisz najkrótszą drogę do mety. Za każdym razem liczba i strzałka. | 82    | 7 w dymku     |
| Sudoku                      | Complète les cases vides. Pas de répétition par ligne, colonne ou bloc.            | Uzupełnij puste pola. Bez powtórzeń w rzędzie, kolumnie i bloku.    | 71    | 7 w dymku     |
| Kto ma więcej               | Où y a-t-il le plus d’argent~? Écris <, > ou =.                                    | Gdzie jest najwięcej pieniędzy? Wpisz <, > lub =.                   | 47    | 7             |
| Zegar Odczytaj              | Quelle heure est-il~? Écris-la sous l’horloge.                                     | Która godzina? Wpisz ją pod zegarem.                                | 46    | 8             |
| Krzyżówka                   | Complète les calculs, en ligne et en colonne.                                      | Uzupełnij działania, w rzędzie i w kolumnie.                        | 45    | 9             |

Dosłowne wersje, które się nie mieszczą: krzyżówka, nonogram i „Od najmniejszego” (dwie linie zamiast jednej), sudoku i Kodowanie Zapisz (czcionka w dymku poniżej 5,5 mm; w Kodowaniu zdanie jest też szersze niż strona). Dyktando i Kodowanie Zapisz mają wymagane dwie linie.

### 4. Napisy na kartce

- **Start i meta w labiryncie.** „Départ” i „Arrivée” to zwykła para francuskich labiryntów (wiedza agenta). Obie przechodzą testy układu labiryntu i labiryntu liczbowego; najmniejszy zapas w labiryncie liczbowym to 1,9 mm.
- **Kółko startu w Kodowaniu.** Czcionka to dziś 0,22 pola (`src/lib/coding/sheet.ts:44`), pogrubiona (`src/components/CodingDrawings.tsx:41`, `:214`). Wspólna faza 2 planów S-74 i S-75 dobiera rozmiar z szacunku 0,52 wielkości czcionki na literę. „Départ” ma naprawdę 0,54 (Segoe UI Bold), a „Inicio” 0,43. Prawdziwa szerokość wobec miejsca w kółku, czcionka z fazy 2:

| Miejsce     | Czcionka z fazy 2 | Zapas „Départ”, Segoe UI | Zapas „Départ”, Arial | Czcionka, przy której się mieści | Zapas „Début” przy 100% |
| ----------- | ----------------- | ------------------------ | --------------------- | -------------------------------- | ----------------------- |
| Poziom 1    | 98%               | −0,9 mm                  | −0,35 mm              | 95%                              | 1,2 mm                  |
| Poziom 2    | 97%               | −0,8 mm                  | −0,3 mm               | 94%                              | 0,9 mm                  |
| Poziom 3    | 96%               | −0,6 mm                  | −0,2 mm               | 92%                              | 0,4 mm                  |
| Poziom 4    | 94%               | −0,5 mm                  | −0,2 mm               | 91%                              | 0,2 mm                  |
| plansza gry | 95%               | −0,3 jednostki           | −0,1 jednostki        | 92%                              | 0,15 jednostki          |

Ujemny zapas znaczy, że litery wchodzą na obwódkę (1 mm na kartce). Test z fazy 2 tego nie pokaże, bo liczy tym samym szacunkiem. Przy szacunku 0,55 „Départ” mieści się z zapasem 0,2–0,4 mm, a czcionka spada do 89–93%, czyli na Poziomie 4 poniżej progu 90% z tamtej fazy. „Début” („Początek”) mieści się bez zmian.

- **Podpis przed kształtami sudoku.** Miejsce ma 14 mm, a test liczy 0,55 na literę przy 5 mm (`src/lib/sudoku/shape-list.ts:18-21`, `shape-list.test.ts:13`), więc wchodzi 5 znaków razem ze spacją i dwukropkiem. „Utilise~:” ma 9 i naprawdę 16 mm. „Avec~:” ma 6: naprawdę 12,9–13,8 mm, ale test jest czerwony. **„Avec” bez dwukropka ma 4 znaki i 3 mm zapasu.**

### 5. Zegar i pory dnia

- Karta z 24 h losuje godziny 1–3, 6–10, 13–16, 19–20 i 23 (`src/lib/clock/levels.ts:141-173`). Faza 2 z S-74 i S-75 dodaje klucz `sheet.zegar.partOfDay.smallHours` na godziny 0–4.

| Godziny | Klucz        | Wariant A: pora dnia | Wariant B: jak przy godzinie |
| ------- | ------------ | -------------------- | ---------------------------- |
| 6–10    | `morning`    | le matin             | du matin                     |
| 13–16   | `afternoon`  | l’après-midi         | de l’après-midi              |
| 19–20   | `evening`    | le soir              | du soir                      |
| 23      | `night`      | la nuit              | **du soir**                  |
| 1–3     | `smallHours` | la nuit              | **du matin**                 |

- **Wariant A** nazywa porę, jak polskie „w nocy”. Program francuskiego przedszkola wymienia „matin, midi, après-midi, soir, nuit” ([Eduscol](https://eduscol.education.gouv.fr/sites/default/files/document/programme-cycle-1-consolide-127565.pdf), zdanie sprawdzone w pliku PDF).
- **Wariant B** to zwrot dorosłych: „deux heures du matin”. Littré daje „du matin” od północy do południa ([Littré](https://littre.fr-academic.com/33625/heure)). Przy 2:00 dziecko widziałoby to samo „du matin” co przy 8:00.
- Oba warianty spełniają warunek jednej odpowiedzi: słowo przy godzinie h i h + 12 jest różne. Oba mieszczą się na karcie; najdłuższe „de l’après-midi” ma 15 znaków, angielskie „in the afternoon” 16.
- „24 h” pisze się po francusku tak samo. Zegar cyfrowy zostaje „7:30” (decyzja F-04), choć we francuskim tekście pisze się „7~~h~~30”. Osoba sprawdzająca powinna o tym wiedzieć.

### 6. Zwrot i odmiana

- **Polecenia dla dziecka**: tryb rozkazujący na „tu” („Colorie”, „Entoure”, „Relie”). Tak wyglądają karty uczniów w znalezionych przykładach ([Académie de Normandie](https://prim27.ac-normandie.fr/IMG/pdf/repertoire_de_consignes.pdf)); urzędowej reguły nie znalazłem.
- **Teksty dla rodzica**: „vous”, a na przyciskach bezokolicznik („Imprimer”, „Générer”). To wiedza agenta: obca strona, która mówi rodzicowi „tu”, brzmi poufale. Granica tonów jest taka jak w portugalskim: `sheet.*` i `speech.*` do dziecka, reszta do rodzica.
- **Dziecko** to „l’enfant”, forma wspólna dla obu płci. Bez „tout seul / toute seule”; zamiast nich „sans aide”.
- **Elizja psuje szablony.** „de {name}” daje błędne „profil de Anna” zamiast „d’Anna”. To samo grozi przy „{title}” i „{category}” po „de”, „le”, „que”. Bezpiecznie: „Supprimer le profil «~~{name}~~»~?”, „Enregistré pour {name}”.
- Nazwa poziomu zgadza się z „niveau” (rodzaj męski): „facile”, „moyen”, „difficile”.
- „8 MB” to po francusku „8~Mo” (`ownImage.tooLarge`).

### 7. Waluta i znaki działań

- Domyślna waluta to euro (PRD, „Wersje językowe”). Nominały i obrazki są (`PIECES.eur`). Trzeba dopisać `DEFAULT_CURRENCY.fr` (`src/lib/money/currencies.ts:21`). `money.list.eur` to „{values}~€”.
- **Znaki działań.** Karta drukuje mnożenie jako „·” i dzielenie jako „:” (`src/lib/math-crossword/levels.ts`). Francuska szkoła używa „×” i „÷”; „÷” wymienia program z 2024 r. ([Caméléo](https://cameleo-studio.com/ce2/mathematiques/division/), źródło wtórne). Dotyczy Poziomów 5–7 i wszystkich języków, więc to osobna zmiana.

### 8. Głos

Obecna funkcja `pickVoice` uruchomiona z tagiem `fr-FR` i próbną listą nazw:

| Głosy na urządzeniu                                       | Wybór               |
| --------------------------------------------------------- | ------------------- |
| iPhone: Amélie (fr-CA) i Thomas (fr-FR)                   | Thomas              |
| iPhone: Amélie, Thomas i Marie (fr-FR)                    | Marie               |
| Windows: Paul, Hortense, Julie (fr-FR)                    | Hortense            |
| Caroline (fr-CA) z urządzenia, „Google français” sieciowy | Caroline            |
| tylko „Google français” (fr-FR), sieciowy                 | Google français     |
| tylko Amélie (fr-CA)                                      | Amélie              |
| Edge: Sylvie (fr-CA), Henri i Denise (fr-FR)              | Denise              |
| Edge: RemyMultilingual i VivienneMultilingual             | Vivienne            |
| żaden francuski                                           | brak, bez przycisku |

- **Głos z Kanady czyta tylko wtedy, gdy na urządzeniu nie ma głosu z Francji**, albo gdy ten jest sieciowy. To reguła wspólna: urządzenie przed siecią ze względu na prywatność. Różnica słyszalna, ale zdanie zrozumiałe.
- Nazwy z listy Readium ([fr.json](https://raw.githubusercontent.com/readium/speech/main/json/fr.json), odczyt 2026-12-26), niesprawdzone na urządzeniach:
  - kobiece, Francja: Denise, Eloise, Vivienne (Edge), Hortense i Julie (Windows), Audrey, Aurélie, Marie (Apple), „Google français” (Chrome);
  - męskie, Francja: Henri, Remy (Edge), Paul (Windows), Thomas (Apple);
  - kobiece, inne kraje: Sylvie, Caroline, Amélie, Chantal (CA), Charline, Aude (BE), Ariane (CH);
  - męskie, inne kraje: Antoine, Jean, Thierry, Claude, Nicolas (CA), Gerard (BE), Fabrice, Guillaume (CH).
- **Pułapki nazw**: „VivienneMultilingual” i „RemyMultilingual” nie pasują do `\bvivienne\b`. Lista Readium pisze „Hortence”, a poprawne imię to „Hortense”; wzorzec powinien przyjąć oba. `\b` nie widzi granicy przed „É” („Éloïse”). „Aurélie” z osobnym znakiem akcentu (NFD) nie pasuje do wzorca z „é”.

### 9. Nazwy kart i umiejętności

Pierwsza propozycja była zalecana w researchu; nazwy wybrane przez użytkowniczkę są w `plan.md`, „Otwarte pytania”, punkt 2. „Źródło” mówi, czy taka nazwa jest na francuskich stronach z kartami; reszta to propozycje agenta.

| Karta                  | Propozycje                                                                                                                         | Źródło                                                                                                                                                    |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cienie                 | Les ombres (Cienie)                                                                                                                | –                                                                                                                                                         |
| Dyktando graficzne     | Dessin fléché (Rysunek ze strzałkami) · Dictée graphique (Dyktando graficzne) · Dessin codé (Zakodowany rysunek)                   | nie znalazłem ustalonej nazwy                                                                                                                             |
| Kodowanie              | Déplacements codés (Zakodowane ruchy) · Code le chemin (Zakoduj drogę) · Programmation avec des flèches (Programowanie strzałkami) | [Déplacements codés sur quadrillage](https://www.lessoncraftstudio.com/fr/tools/deplacements-codes-sur-quadrillage)                                       |
| Krzyżówka matematyczna | Calculs croisés (Skrzyżowane działania) · Mots croisés mathématiques (Krzyżówka matematyczna)                                      | –                                                                                                                                                         |
| Kto ma więcej          | Le plus d’argent (Najwięcej pieniędzy) · Qui a le plus (Kto ma najwięcej)                                                          | –                                                                                                                                                         |
| Który nie pasuje       | Cherche l’intrus (Znajdź intruza) · L’intrus (Intruz)                                                                              | „intrus” na [Les Génies du Mercredi](https://lesgeniesdumercredi.fr/noel/labyrinthe-noel/)                                                                |
| Labirynt               | Labyrinthe (Labirynt)                                                                                                              | j.w.                                                                                                                                                      |
| Labirynt liczbowy      | Labyrinthe des nombres (Labirynt liczb)                                                                                            | –                                                                                                                                                         |
| Nonogram               | Nonogramme (Nonogram) · Logimage (Obrazek logiczny)                                                                                | [Domaine des Jeux](https://domaine-des-jeux.com/nonogrammes/), [Educmat](https://www.educmat.fr/categories/jeux_reflexion/fiches_jeux/logimage/index.php) |
| Od najmniejszego       | Du plus petit au plus grand (Od najmniejszego do największego)                                                                     | –                                                                                                                                                         |
| Sekwencje              | Suites logiques (Ciągi logiczne) · Algorithmes (Algorytmy, słowo nauczycieli)                                                      | [Cahiers Enfants](https://cahiersenfants.com/algorithme-maternelle-a-imprimer/)                                                                           |
| Skopiuj obrazek        | Reproduis le dessin (Odtwórz rysunek) · Dessin sur quadrillage (Rysunek na kratce)                                                 | „reproduction sur quadrillage” na [Le Cours Gratuit](https://lecoursgratuit.com/reproduction-sur-quadrillage-cp/)                                         |
| Sudoku, Symetria       | Sudoku, Symétrie                                                                                                                   | –                                                                                                                                                         |
| Szlaczki               | Graphisme (Ćwiczenia ręki przed pisaniem)                                                                                          | [Pass-education](https://www.pass-education.fr/fichier-graphisme-ps-ms-gs-maternelle/) i program przedszkola                                              |
| Zegar                  | Lire l’heure (Odczytywanie godziny) · L’horloge (Zegar)                                                                            | rubryka na [Fichefutée](https://fichefutee.com/packs/maternelle)                                                                                          |

- „Algorithme” znaczy we francuskim przedszkolu powtarzalny wzór. Rodzic może pomyśleć o programowaniu, więc „Suites logiques” jest jaśniejsze. Nowy program mówi „motifs organisés”.
- Zmierzone nazwy mieszczą się w kolumnie katalogu na 360 px; najdłuższe słowo zostawia co najmniej 33 px. „Lire l’heure” i „Logimage” są krótsze od zmierzonych, a samych nie zmierzyłem.
- Umiejętności (szkic): Temps et argent, Nombres, Logique, Dessin, Observation. Nie zmierzone.

### 10. Testy i narzędzia

- `TRANSLATIONS` (`tests/e2e/translations.ts`) i `PAGE_VOICE` (`tests/e2e/speech-mock.ts`) dostają wpis `fr`. Z listy polskich resztek słowo „profil” jest też francuskie. Polskie litery `ąćęłńóśźż` po francusku nie występują, więc tu nie ma kłopotu, który mają hiszpański i portugalski.
- Miniatura labiryntu jest rozpoznawana po słowie mety (`src/lib/cards.test.ts:33-36`). „Arrivée” jest inne niż w pozostałych językach, więc test działa.
- Tekstów jest 414: 355 w słowniku aplikacji i 59 w słowniku stron (policzone na 8b6abc38).
- Lista języków w przełączniku będzie miała sześć pozycji. Okno ma `max-h-[calc(100dvh-2rem)]` (`src/components/LanguageSwitch.tsx`); czy sześć wierszy mieści się na niskim telefonie, trzeba sprawdzić w przeglądarce.
- `scripts/translation-review.mjs` potrzebuje wpisu `fr` w `REVIEWS`. W arkuszu nie widać twardej spacji, więc osoba sprawdzająca nie oceni typografii z tabeli. Pilnuje jej test.

### 11. Treści zależne od kraju

- **Święta** ([daty](https://www.miraparent.com/outils/dates-des-fetes/), źródło wtórne): Dzień Matki to ostatnia niedziela maja albo pierwsza czerwca, Dzień Ojca trzecia niedziela czerwca, Dzień Babci pierwsza niedziela marca, Dzień Dziadka pierwsza niedziela października. Okna postaci: 12–27 maja, 9–24 czerwca, 7–23 stycznia (`src/lib/sheet/character.ts`). **Dzień Ojca mieści się w oknie zawsze, Dzień Matki w większości lat wypada po nim (31.05.2026, 30.05.2027, 28.05.2028), a Dzień Babci i Dziadka nigdy.**
- **Mentions légales.** Francuskie prawo wymaga danych wydawcy strony. Osoba prywatna prowadząca stronę niezarobkowo może według źródeł wtórnych podać tylko dane hostingu, jeśli hosting zna jej tożsamość ([omówienie adwokata](https://www.simonnetavocat.fr/mentions-legales-dun-site-internet-obligations-sanctions-et-modele/)). Ustawy nie czytałem. Nie wiem, czy dotyczy to strony prowadzonej z Polski. **Pytanie do prawnika.**
- **Formularz opinii**: francuskiego nie ma.

## Code References

- `src/lib/sheet/speech.ts:71-114` — podział na zdania i łamanie jednego zdania
- `src/components/LevelChoice.tsx:62`, `src/components/CharacterChoiceControl.tsx:66`, `src/components/SudokuChoice.tsx:46`, `src/components/WorksheetGenerator.tsx:177` — dwukropek w kodzie
- `src/lib/coding/sheet.ts:39-44`, `src/components/CodingDrawings.tsx:200-216` — kółko startu
- `src/lib/sudoku/shape-list.ts:18-21` — miejsce na podpis
- `src/lib/clock/levels.ts:141-173` — pory dnia i losowane godziny
- `src/lib/play/speech-voice.ts:33-85` — nazwy głosów i wybór
- `tests/e2e/english-cards.spec.ts:15-20` — wyrażenia z dwukropkiem

## Architecture Insights

- **Interpunkcja jest częścią tłumaczenia.** Znak dopisany w komponencie do przetłumaczonego słowa działa tylko w językach bez spacji przed dwukropkiem. Miejscem na niego jest słownik.
- **Szacunek z liczby liter nie wystarcza przy krótkich pogrubionych słowach.** W zdaniu litery się uśredniają, w słowie „Départ” nie.

## Historical Context

- `context/archive/2026-12-21-i18n-foundation/decisions.md` — adresy, waluta, jedna reguła zegara.
- `context/changes/spanish-version/plan.md`, faza 2 — wspólny rozmiar napisu w kółku i klucz na godziny 0–4. Na 8b6abc38 jeszcze nie ma jej w kodzie.
- `context/changes/portuguese-version/decisions.md` — dwa tony, ten sam podział modułów.
- `context/foundation/lessons.md` — wydruk mierzyć osobno w Safari, Chrome iOS i Brave iOS.

## Related Research

- `context/changes/german-version/research.md`
- `context/changes/spanish-version/research.md`
- `context/changes/portuguese-version/research.md`

## Open Questions

Decyzje użytkowniczki są w `plan.md`, sekcja „Otwarte pytania”. Czego ten research nie ustalił:

- poprawności językowej szkicu;
- szerokości liter na iPhonie i Androidzie, zwłaszcza w kółku startu;
- nazw głosów na prawdziwych urządzeniach;
- jak rodzice we Francji nazywają dyktando graficzne;
- obowiązku podania danych właściciela strony;
- stanu kodu po fazie 3 niemieckiego, hiszpańskiego i portugalskiego oraz po ich wspólnej fazie 2.
