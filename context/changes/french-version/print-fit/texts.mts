// The French (France) texts of the cards as data (S-76, phase 1). `measure.mts` measures them and builds the report and
// the preview. To change a text, edit it here and run the measurement again. `pl` says in Polish what the text means,
// word for word, for a reader who does not know French; it is not the Polish text of the card.
// A no-break space stands before ? ! : ; and is written \u00a0, because an editor and a diff do not show it.

export interface Option {
  text: string;
  pl: string;
  note?: string;
}

/** `text` is the recommended or already chosen text (decisions.md). `options` are the other candidates. */
export interface DraftText extends Option {
  options?: readonly Option[];
}

export const LANGUAGE = { id: "fr", tag: "fr-FR", name: "francuski", polishName: "po francusku" } as const;

/** The key phase 2 of the Spanish and Portuguese plans adds for the hours 0–4. Until then the clock reads `night`. */
export const SMALL_HOURS_KEY = "sheet.zegar.partOfDay.smallHours";

export const TEXTS: Readonly<Record<string, DraftText>> = {
  // --- Names of the cards, chosen on 2026-12-26 -----------------------------------------------------------------------
  "card.cienie.title": { text: "Les ombres", pl: "Cienie" },
  "card.dyktando.title": { text: "Dessin fléché", pl: "Rysunek ze strzałkami" },
  "card.kodowanie.title": { text: "Déplacements codés", pl: "Zakodowane ruchy" },
  "card.krzyzowka.title": { text: "Calculs croisés", pl: "Skrzyżowane działania" },
  "card.pieniadze.title": { text: "Comparer des sommes d’argent", pl: "Porównywanie kwot" },
  "card.niepasuje.title": { text: "L’intrus", pl: "Intruz" },
  "card.labirynt.title": { text: "Labyrinthe", pl: "Labirynt" },
  "card.liczby.title": { text: "Labyrinthe des nombres", pl: "Labirynt liczb" },
  "card.nonogram.title": { text: "Nonogramme", pl: "Nonogram" },
  "card.odnajmniejszego.title": { text: "Ranger par taille", pl: "Układanie według wielkości" },
  "card.policz.title": { text: "Compter les images", pl: "Liczenie obrazków" },
  "card.sekwencje.title": { text: "Suites logiques", pl: "Ciągi logiczne" },
  "card.kopiuj.title": { text: "Dessin sur quadrillage", pl: "Rysunek na kratce" },
  "card.sudoku.title": { text: "Sudoku", pl: "Sudoku" },
  "card.symetria.title": { text: "Symétrie", pl: "Symetria" },
  "card.szlaczki.title": { text: "Graphisme et frises", pl: "Ćwiczenia ręki i szlaczki" },
  "card.zegar.title": { text: "Lire l’heure", pl: "Odczytywanie godziny" },

  // --- Skills: the chips of the catalog and the tags on the thumbnails ------------------------------------------------
  "skill.czas-pieniadze": { text: "Temps et argent", pl: "Czas i pieniądze" },
  "skill.liczby": { text: "Nombres", pl: "Liczby" },
  "skill.logika": { text: "Logique", pl: "Logika" },
  "skill.rysowanie": { text: "Dessin", pl: "Rysowanie" },
  "skill.spostrzegawczosc": { text: "Observation", pl: "Spostrzegawczość" },

  // --- Captions on the sheet, chosen on 2026-12-26 --------------------------------------------------------------------
  "sheet.label.start": { text: "Départ", pl: "Start" },
  "sheet.label.finish": { text: "Arrivée", pl: "Meta" },
  "sheet.sudoku.use": { text: "Avec", pl: "Z (tymi kształtami)" },
  "sheet.zegar.partOfDay.morning": { text: "le matin", pl: "rano (godziny 6–10)" },
  "sheet.zegar.partOfDay.afternoon": { text: "l’après-midi", pl: "po południu (13–16)" },
  "sheet.zegar.partOfDay.evening": { text: "le soir", pl: "wieczorem (19–20)" },
  "sheet.zegar.partOfDay.night": { text: "la nuit", pl: "w nocy (23)" },
  [SMALL_HOURS_KEY]: { text: "la nuit", pl: "w nocy (1–3)" },

  // --- Instructions on the sheet --------------------------------------------------------------------------------------
  "sheet.symetria.instruction": {
    text: "Dessine l’autre moitié, comme dans un miroir.",
    pl: "Narysuj drugą połowę, jak w lustrze.",
  },
  "sheet.sekwencje.instruction": {
    text: "Que manque-t-il\u00a0? Complète les cases vides.",
    pl: "Czego brakuje? Uzupełnij puste pola.",
  },
  "sheet.sudoku.instruction": {
    text: "Complète les cases vides. Pas de répétition par ligne, colonne ou bloc.",
    pl: "Uzupełnij puste pola. Bez powtórzeń w rzędzie, kolumnie i bloku.",
    options: [
      {
        text: "Complète les cases vides. Pas de doublon par ligne, colonne ou bloc.",
        pl: "Uzupełnij puste pola. Bez dubletów w rzędzie, kolumnie i bloku.",
        note: "„doublon” jest krótsze, ale trudniejsze dla dziecka",
      },
    ],
  },
  "sheet.nonogram.instruction": {
    text: "Colorie selon les nombres. Quelle image apparaît\u00a0?",
    pl: "Koloruj według liczb. Jaki obrazek się pojawia?",
    note: "pełne, zwykłe zdanie",
    options: [
      {
        text: "Colorie selon les nombres. Quelle image se cache\u00a0?",
        pl: "Koloruj według liczb. Jaki obrazek się ukrywa?",
        note: "najbliżej polskiego",
      },
      {
        text: "Colorie selon les nombres. Que vois-tu apparaître\u00a0?",
        pl: "Koloruj według liczb. Co widzisz, że się pojawia?",
      },
    ],
  },
  "sheet.nonogram.latwy.instruction": {
    text: "Colorie chaque ligne selon les repères.",
    pl: "Pokoloruj każdy rząd według znaczków.",
  },
  "sheet.dyktando.instruction": {
    text: "Pars du point. Suis les flèches sur les lignes du quadrillage.",
    pl: "Zacznij od kropki. Idź za strzałkami po liniach kratki.",
  },
  "sheet.pieniadze.instruction": {
    text: "Où y a-t-il le plus d’argent\u00a0? Écris <, > ou =.",
    pl: "Gdzie jest najwięcej pieniędzy? Napisz <, > albo =.",
  },
  "sheet.niepasuje.instruction": {
    text: "Quel est l’intrus\u00a0? Entoure-le.",
    pl: "Który jest intruzem? Zakreśl go.",
  },
  "sheet.kopiuj.instruction": {
    text: "Reproduis le dessin sur le quadrillage vide.",
    pl: "Odtwórz rysunek na pustej kratce.",
  },
  "sheet.krzyzowka.instruction": {
    text: "Complète les calculs, en ligne et en colonne.",
    pl: "Uzupełnij działania, w rzędzie i w kolumnie.",
    options: [
      {
        text: "Complète les calculs, vers la droite et vers le bas.",
        pl: "Uzupełnij działania, w prawo i w dół.",
        note: "prostsze słowa, bliżej polskiego, ale zostaje mniej miejsca",
      },
    ],
  },
  "sheet.odnajmniejszego.instruction": {
    text: "Numérote du plus petit au plus grand. Chiffres ou points.",
    pl: "Ponumeruj od najmniejszego do największego. Cyfry albo kropki.",
    options: [
      {
        text: "Commence par le plus petit. Mets un chiffre ou des points.",
        pl: "Zacznij od najmniejszego. Wstaw cyfrę albo kropki.",
        note: "pełne zdania, ale nie mówi wprost „ponumeruj”",
      },
    ],
  },
  "sheet.cienie.instruction": { text: "Relie chaque image à son ombre.", pl: "Połącz każdy obrazek z jego cieniem." },
  "sheet.szlaczki.dots.instruction": {
    text: "Repasse sur les pointillés avec ton crayon.",
    pl: "Poprowadź ołówek po kropkach.",
  },
  "sheet.szlaczki.dotsThenFree.instruction": {
    text: "Repasse sur les pointillés, puis continue sans aide.",
    pl: "Poprowadź po kropkach, potem rysuj dalej bez pomocy.",
    note: "te same słowa co na Poziomach 1–2",
    options: [
      {
        text: "Suis les pointillés, puis continue sans aide.",
        pl: "Idź po kropkach, potem rysuj dalej bez pomocy.",
        note: "zostaje więcej miejsca",
      },
    ],
  },
  "sheet.szlaczki.line.instruction": {
    text: "Continue la frise jusqu’au bout de la ligne.",
    pl: "Rysuj szlaczek dalej do końca linii.",
  },
  "sheet.liczby.byOne.instruction": {
    text: "Suis les nombres 1, 2, 3… du départ à l’arrivée.",
    pl: "Idź po liczbach 1, 2, 3… od startu do mety.",
  },
  "sheet.liczby.byTwo.instruction": {
    text: "Compte de 2 en 2\u00a0: 2, 4, 6… du départ à l’arrivée.",
    pl: "Licz co 2: 2, 4, 6… od startu do mety.",
  },
  "sheet.liczby.byFive.instruction": {
    text: "Compte de 5 en 5\u00a0: 5, 10, 15… du départ à l’arrivée.",
    pl: "Licz co 5: 5, 10, 15… od startu do mety.",
  },
  "sheet.zegar.odczytaj.instruction": {
    text: "Quelle heure est-il\u00a0? Écris-la sous l’horloge.",
    pl: "Która jest godzina? Napisz ją pod zegarem.",
  },
  "sheet.zegar.dorysuj.instruction": {
    text: "Dessine la petite et la grande aiguille.",
    pl: "Narysuj małą i dużą wskazówkę.",
  },
  "sheet.zegar.polacz.instruction": {
    text: "Relie chaque horloge à la bonne heure.",
    pl: "Połącz każdy zegar z właściwą godziną.",
  },
  "sheet.kodowanie.zapisz.instruction": {
    text: "Trouve le chemin le plus court jusqu’à l’arrivée. Écris une flèche par pas.",
    pl: "Znajdź najkrótszą drogę do mety. Napisz jedną strzałkę na krok.",
    options: [
      {
        text: "Trouve le chemin le plus court jusqu’à l’arrivée. Dessine une flèche par pas.",
        pl: "Znajdź najkrótszą drogę do mety. Narysuj jedną strzałkę na krok.",
        note: "strzałkę się rysuje, ale karta uczy zapisywania drogi",
      },
    ],
  },
  "sheet.kodowanie.zapisz.instructionGrouped": {
    text: "Trouve le chemin le plus court jusqu’à l’arrivée. Écris à chaque fois un nombre et une flèche.",
    pl: "Znajdź najkrótszą drogę do mety. Za każdym razem napisz liczbę i strzałkę.",
    note: "to samo pierwsze zdanie co na Poziomach 1–3",
    options: [
      {
        text: "Écris le plus court chemin jusqu’à l’arrivée. Chaque fois un nombre et une flèche.",
        pl: "Napisz najkrótszą drogę do mety. Za każdym razem liczba i strzałka.",
        note: "krócej, ale drugie zdanie nie ma czasownika",
      },
    ],
  },
  "sheet.kodowanie.wykonaj.instruction": {
    text: "Suis les flèches. Entoure l’image où tu arrives.",
    pl: "Idź za strzałkami. Zakreśl obrazek, do którego dojdziesz.",
    note: "mówi o tym, co dziecko zakreśla",
    options: [
      {
        text: "Suis les flèches. Entoure la case où tu arrives.",
        pl: "Idź za strzałkami. Zakreśl pole, do którego dojdziesz.",
      },
    ],
  },

  // --- Sentences only the speaker of the game says: no digits, signs or ellipsis --------------------------------------
  "speech.pieniadze.instruction": {
    text: "Où y a-t-il le plus d’argent\u00a0? Mets le signe\u00a0: plus grand, plus petit ou égal.",
    pl: "Gdzie jest najwięcej pieniędzy? Wstaw znak: większe, mniejsze albo równe.",
  },
  // --- Policz (S-79), added in phase 3; nobody has chosen these yet ---------------------------------------------------
  "sheet.policz.kropki.instruction": {
    text: "Compte les images. Dessine autant de points.",
    pl: "Policz obrazki. Narysuj tyle samo kropek.",
  },
  "sheet.policz.zakresl.instruction": {
    text: "Compte les images. Entoure le bon nombre.",
    pl: "Policz obrazki. Zakreśl właściwą liczbę.",
  },
  "sheet.policz.wpisz.instruction": {
    text: "Compte les images. Écris combien il y en a.",
    pl: "Policz obrazki. Napisz, ile ich jest.",
  },
  "sheet.policz.wymieszane.instruction": {
    text: "Compte les images identiques. Écris leur nombre.",
    pl: "Policz takie same obrazki. Napisz ich liczbę.",
  },

  "speech.niepasuje.instruction": {
    text: "Choisis l’intrus dans chaque ligne.",
    pl: "Wybierz intruza w każdym rzędzie.",
  },
  "speech.odnajmniejszego.instruction": {
    text: "Range les images de la plus petite à la plus grande. Déplace-les avec ton doigt.",
    pl: "Ułóż obrazki od najmniejszego do największego. Przesuń je palcem.",
  },
  "speech.liczby.byOne.instruction": {
    text: "Passe ton doigt sur les nombres, dans l’ordre, du départ à l’arrivée.",
    pl: "Prowadź palcem po liczbach, po kolei, od startu do mety.",
    options: [
      {
        text: "Passe ton doigt sur les nombres\u00a0: un, deux, trois et ainsi de suite, du départ à l’arrivée.",
        pl: "Prowadź palcem po liczbach: jeden, dwa, trzy i tak dalej, od startu do mety.",
        note: "podaje przykład, ale „et ainsi de suite” może brzmieć sztucznie",
      },
    ],
  },
  "speech.liczby.byTwo.instruction": {
    text: "Compte de deux en deux, du départ à l’arrivée.",
    pl: "Licz co dwa, od startu do mety.",
    options: [
      {
        text: "Compte de deux en deux\u00a0: deux, quatre, six et ainsi de suite, du départ à l’arrivée.",
        pl: "Licz co dwa: dwa, cztery, sześć i tak dalej, od startu do mety.",
      },
    ],
  },
  "speech.liczby.byFive.instruction": {
    text: "Compte de cinq en cinq, du départ à l’arrivée.",
    pl: "Licz co pięć, od startu do mety.",
    options: [
      {
        text: "Compte de cinq en cinq\u00a0: cinq, dix, quinze et ainsi de suite, du départ à l’arrivée.",
        pl: "Licz co pięć: pięć, dziesięć, piętnaście i tak dalej, od startu do mety.",
      },
    ],
  },
  "speech.kodowanie.wykonaj.instruction": {
    text: "Trace le chemin que montrent les flèches.",
    pl: "Narysuj drogę, którą pokazują strzałki.",
  },
};
