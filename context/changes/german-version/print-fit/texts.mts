// The German texts of the cards as data (S-73, phase 2). `measure.mts` measures them and builds the report and the
// preview. To change a text, edit it here and run the measurement again. `pl` says in Polish what the text means, word
// for word, for a reader who does not know German; it is not the Polish text of the card.

export interface Option {
  text: string;
  pl: string;
  note?: string;
}

/** `text` is the chosen one (decisions.md). `options` are the candidates that lost. */
export interface DraftText extends Option {
  options?: readonly Option[];
}

export const LANGUAGE = { id: "de", tag: "de-DE", name: "niemiecki", polishName: "po niemiecku" } as const;

export const TEXTS: Readonly<Record<string, DraftText>> = {
  // --- Names of the cards ---------------------------------------------------------------------------------------------
  "card.cienie.title": { text: "Schatten", pl: "Cienie" },
  "card.dyktando.title": {
    text: "Zeichendiktat",
    pl: "Dyktando rysunkowe",
    note: "pod tą nazwą są takie karty na niemieckich stronach",
    options: [
      { text: "Kästchendiktat", pl: "Dyktando kratkowe", note: "bywa też nazwą ćwiczenia w czytaniu" },
      { text: "Zeichnen nach Pfeilen", pl: "Rysowanie według strzałek" },
    ],
  },
  "card.kodowanie.title": {
    text: "Wege programmieren",
    pl: "Programowanie dróg",
    note: "dwie linie na telefonie",
    options: [
      { text: "Programmieren", pl: "Programowanie", note: "obiecuje więcej, niż jest na karcie" },
      { text: "Coding", pl: "Kodowanie (słowo angielskie)" },
    ],
  },
  "card.krzyzowka.title": {
    text: "Rechenrätsel",
    pl: "Zagadka rachunkowa",
    options: [
      { text: "Mathe-Kreuzworträtsel", pl: "Krzyżówka matematyczna", note: "dosłownie, ale dwie linie na telefonie" },
      { text: "Kreuzzahlrätsel", pl: "Krzyżówka z liczb" },
    ],
  },
  "card.pieniadze.title": {
    text: "Geld vergleichen",
    pl: "Porównywanie pieniędzy",
    options: [
      { text: "Wo ist mehr Geld", pl: "Gdzie jest więcej pieniędzy", note: "te same słowa co w poleceniu karty" },
      { text: "Wer hat mehr", pl: "Kto ma więcej" },
    ],
  },
  "card.niepasuje.title": { text: "Was passt nicht", pl: "Co nie pasuje" },
  "card.labirynt.title": { text: "Labyrinth", pl: "Labirynt" },
  "card.liczby.title": {
    text: "Zahlenlabyrinth",
    pl: "Labirynt liczbowy",
    options: [
      { text: "Zahlenweg", pl: "Droga z liczb" },
      { text: "Zahlen-Irrgarten", pl: "Labirynt liczbowy (inne słowo na labirynt)" },
    ],
  },
  "card.nonogram.title": { text: "Nonogramm", pl: "Nonogram" },
  "card.odnajmniejszego.title": {
    text: "Der Größe nach ordnen",
    pl: "Układanie według wielkości",
    note: "tak nazywa się to ćwiczenie w kartach dla przedszkolaków; dwie linie na telefonie",
    options: [
      { text: "Der Größe nach", pl: "Według wielkości" },
      { text: "Vom Kleinsten zum Größten", pl: "Od najmniejszego do największego", note: "dwie linie na telefonie" },
      { text: "Größen ordnen", pl: "Porządkowanie wielkości" },
    ],
  },
  "card.sekwencje.title": {
    text: "Muster fortsetzen",
    pl: "Kontynuowanie wzoru",
    options: [
      { text: "Logische Reihen", pl: "Ciągi logiczne" },
      { text: "Sequenzen", pl: "Sekwencje", note: "słowo mało znane rodzicom" },
    ],
  },
  "card.kopiuj.title": { text: "Bild abzeichnen", pl: "Przerysowywanie obrazka" },
  "card.sudoku.title": { text: "Sudoku", pl: "Sudoku" },
  "card.symetria.title": { text: "Symmetrie", pl: "Symetria" },
  "card.szlaczki.title": {
    text: "Schwungübungen",
    pl: "Ćwiczenia zamaszystych linii",
    note: "zwykła niemiecka nazwa szlaczków w przedszkolu",
    options: [
      { text: "Linien nachfahren", pl: "Prowadzenie po liniach" },
      { text: "Muster nachspuren", pl: "Prowadzenie po wzorach" },
    ],
  },
  "card.zegar.title": { text: "Uhr", pl: "Zegar" },

  // --- Skills (tags on the thumbnails) --------------------------------------------------------------------------------
  "skill.czas-pieniadze": { text: "Zeit und Geld", pl: "Czas i pieniądze" },
  "skill.liczby": { text: "Zahlen", pl: "Liczby" },
  "skill.logika": { text: "Logik", pl: "Logika" },
  "skill.rysowanie": { text: "Zeichnen", pl: "Rysowanie" },
  "skill.spostrzegawczosc": { text: "Genau hinsehen", pl: "Uważne patrzenie" },

  // --- Captions on the sheet ------------------------------------------------------------------------------------------
  "sheet.label.start": { text: "Start", pl: "Start" },
  "sheet.label.finish": { text: "Ziel", pl: "Meta (cel)" },
  "sheet.sudoku.use": { text: "Nimm:", pl: "Weź:", note: "miejsce ma tylko 5 znaków" },
  "sheet.zegar.partOfDay.morning": {
    text: "morgens",
    pl: "rano",
    note: "na kartce stoi przy godzinach 6–10",
    options: [{ text: "vormittags", pl: "przed południem", note: "pasuje do 9–10, ale nie do 6" }],
  },
  "sheet.zegar.partOfDay.afternoon": { text: "nachmittags", pl: "po południu" },
  "sheet.zegar.partOfDay.evening": { text: "abends", pl: "wieczorem" },
  "sheet.zegar.partOfDay.night": { text: "nachts", pl: "w nocy" },
  "sheet.zegar.partOfDay.smallHours": { text: "nachts", pl: "w nocy" },

  // --- Instructions on the sheet --------------------------------------------------------------------------------------
  "sheet.symetria.instruction": {
    text: "Zeichne die andere Hälfte wie im Spiegel.",
    pl: "Narysuj drugą połowę jak w lustrze.",
  },
  "sheet.sekwencje.instruction": {
    text: "Was passt in das leere Feld? Ergänze es.",
    pl: "Co pasuje w puste pole? Uzupełnij je.",
  },
  "sheet.sudoku.instruction": {
    text: "Fülle die leeren Felder aus. In Zeile, Spalte und Block darf nichts doppelt sein.",
    pl: "Wypełnij puste pola. W rzędzie, kolumnie i bloku nic nie może być podwójne.",
    note: "druga linia mniejszą czcionką przy szerokich postaciach i własnym obrazku",
    options: [
      {
        text: "Fülle die leeren Felder aus. In Zeile, Spalte und Block ist nichts doppelt.",
        pl: "Wypełnij puste pola. W rzędzie, kolumnie i bloku nic nie jest podwójne.",
        note: "krócej, zawsze zwykła czcionka, ale mniej naturalnie",
      },
      {
        text: "Fülle die leeren Felder aus. Nichts wiederholt sich in Zeile, Spalte und Block.",
        pl: "Wypełnij puste pola. Nic się nie powtarza w rzędzie, kolumnie i bloku.",
        note: "bliżej polskiego, druga linia mniejszą czcionką przy własnym obrazku",
      },
      {
        text: "Fülle die leeren Felder aus. Nichts doppelt in Zeile, Spalte und Block.",
        pl: "Wypełnij puste pola. Nic podwójnie w rzędzie, kolumnie i bloku.",
        note: "najkrócej, ale bez czasownika",
      },
    ],
  },
  "sheet.nonogram.instruction": {
    text: "Male die Kästchen nach den Zahlen aus. Was entsteht?",
    pl: "Zamaluj kratki według liczb. Co powstanie?",
    options: [
      { text: "Male die Kästchen nach den Zahlen aus. Was ist es?", pl: "Zamaluj kratki według liczb. Co to jest?" },
      {
        text: "Male Kästchen nach den Zahlen aus. Was ist versteckt?",
        pl: "Zamaluj kratki według liczb. Co jest ukryte?",
        note: "najbliżej polskiego, ale zostaje jeden znak zapasu",
      },
    ],
  },
  "sheet.nonogram.latwy.instruction": {
    text: "Male jede Zeile nach den Zeichen aus.",
    pl: "Pokoloruj każdy rząd według znaczków.",
  },
  "sheet.dyktando.instruction": {
    text: "Beginne beim Punkt. Folge den Pfeilen auf den Gitterlinien.",
    pl: "Zacznij przy kropce. Idź za strzałkami po liniach kratki.",
  },
  "sheet.pieniadze.instruction": {
    text: "Wo ist mehr Geld? Schreibe <, > oder =.",
    pl: "Gdzie jest więcej pieniędzy? Napisz <, > albo =.",
  },
  "sheet.niepasuje.instruction": {
    text: "Was passt nicht dazu? Kreise es ein.",
    pl: "Co tu nie pasuje? Zakreśl to.",
  },
  "sheet.kopiuj.instruction": {
    text: "Zeichne das Bild im leeren Gitter ab.",
    pl: "Przerysuj obrazek w pustej kratce.",
  },
  "sheet.krzyzowka.instruction": {
    text: "Löse das Rätsel. Rechne nach rechts und nach unten.",
    pl: "Rozwiąż zagadkę. Licz w prawo i w dół.",
    options: [
      {
        text: "Ergänze die Zahlen. Rechne nach rechts und unten.",
        pl: "Uzupełnij liczby. Licz w prawo i w dół.",
        note: "mówi wprost, co wpisać",
      },
      {
        text: "Fülle das Rätsel aus. Rechne waagerecht und senkrecht.",
        pl: "Wypełnij zagadkę. Licz poziomo i pionowo.",
        note: "trudniejsze słowa",
      },
    ],
  },
  "sheet.odnajmniejszego.instruction": {
    text: "Nummeriere vom Kleinsten an. Nimm Zahlen oder Punkte.",
    pl: "Ponumeruj od najmniejszego. Weź liczby albo kropki.",
    options: [
      {
        text: "Beginne beim Kleinsten. Schreibe Zahlen oder Punkte.",
        pl: "Zacznij od najmniejszego. Napisz liczby albo kropki.",
        note: "prostsze słowa, ale nie mówi wprost „ponumeruj”",
      },
      {
        text: "Nummeriere: das Kleinste zuerst. Mit Zahlen oder Punkten.",
        pl: "Ponumeruj: najmniejsze najpierw. Liczbami albo kropkami.",
      },
    ],
  },
  "sheet.cienie.instruction": {
    text: "Verbinde jedes Bild mit seinem Schatten.",
    pl: "Połącz każdy obrazek z jego cieniem.",
  },
  "sheet.szlaczki.dots.instruction": {
    text: "Fahre mit dem Stift die Punkte nach.",
    pl: "Prowadź ołówek po kropkach.",
  },
  "sheet.szlaczki.dotsThenFree.instruction": {
    text: "Fahre die Punkte nach und male dann allein weiter.",
    pl: "Prowadź po kropkach, a potem rysuj dalej samodzielnie.",
  },
  "sheet.szlaczki.line.instruction": {
    text: "Male das Muster bis zum Ende der Linie weiter.",
    pl: "Rysuj wzór dalej aż do końca linii.",
  },
  "sheet.liczby.byOne.instruction": {
    text: "Folge den Zahlen 1, 2, 3… vom Start zum Ziel.",
    pl: "Idź za liczbami 1, 2, 3… od startu do mety.",
  },
  "sheet.liczby.byTwo.instruction": {
    text: "Zähle in Zweierschritten: 2, 4, 6… vom Start zum Ziel.",
    pl: "Licz dwójkami: 2, 4, 6… od startu do mety.",
    note: "przy własnym obrazku łamie się na dwie linie",
    options: [
      {
        text: "Zähle immer 2 weiter: 2, 4, 6… vom Start zum Ziel.",
        pl: "Licz zawsze o 2 dalej: 2, 4, 6… od startu do mety.",
        note: "prostsze słowa",
      },
    ],
  },
  "sheet.liczby.byFive.instruction": {
    text: "Zähle in Fünferschritten: 5, 10, 15… vom Start zum Ziel.",
    pl: "Licz piątkami: 5, 10, 15… od startu do mety.",
    note: "przy własnym obrazku łamie się na dwie linie",
    options: [
      {
        text: "Zähle immer 5 weiter: 5, 10, 15… vom Start zum Ziel.",
        pl: "Licz zawsze o 5 dalej: 5, 10, 15… od startu do mety.",
        note: "prostsze słowa",
      },
    ],
  },
  "sheet.zegar.odczytaj.instruction": {
    text: "Wie spät ist es? Schreibe es unter die Uhr.",
    pl: "Która godzina? Napisz to pod zegarem.",
  },
  "sheet.zegar.dorysuj.instruction": {
    text: "Zeichne den kurzen und den langen Zeiger ein.",
    pl: "Dorysuj krótką i długą wskazówkę.",
  },
  "sheet.zegar.polacz.instruction": {
    text: "Verbinde jede Uhr mit der passenden Uhrzeit.",
    pl: "Połącz każdy zegar z pasującą godziną.",
  },
  "sheet.kodowanie.zapisz.instruction": {
    text: "Zeige mit Pfeilen den kürzesten Weg zum Ziel. Ein Pfeil ist ein Schritt.",
    pl: "Pokaż strzałkami najkrótszą drogę do mety. Jedna strzałka to jeden krok.",
    options: [
      {
        text: "Schreibe den kürzesten Weg zum Ziel mit Pfeilen auf. Ein Pfeil ist ein Schritt.",
        pl: "Zapisz najkrótszą drogę do mety strzałkami. Jedna strzałka to jeden krok.",
        note: "najbliżej polskiego, ale pierwsza linia wykorzystuje cały limit",
      },
    ],
  },
  "sheet.kodowanie.zapisz.instructionGrouped": {
    text: "Schreibe den kürzesten Weg zum Ziel auf. Schreibe immer eine Zahl und einen Pfeil.",
    pl: "Zapisz najkrótszą drogę do mety. Pisz zawsze liczbę i strzałkę.",
  },
  "sheet.kodowanie.wykonaj.instruction": {
    text: "Folge den Pfeilen. Kreise ein, wo du ankommst.",
    pl: "Idź za strzałkami. Zakreśl, dokąd dojdziesz.",
  },

  // --- Sentences only the speaker of the game says: no digits, signs or ellipsis ----------------------------------------
  "speech.pieniadze.instruction": {
    text: "Wo ist mehr Geld? Setze das Zeichen ein: größer, kleiner oder gleich.",
    pl: "Gdzie jest więcej pieniędzy? Wstaw znak: większe, mniejsze albo równe.",
  },
  "speech.niepasuje.instruction": {
    text: "Wähle in jeder Reihe aus, was nicht dazu passt.",
    pl: "Wybierz w każdym rzędzie to, co nie pasuje.",
  },
  "speech.odnajmniejszego.instruction": {
    text: "Ordne die Bilder vom kleinsten zum größten. Ziehe sie mit dem Finger.",
    pl: "Ułóż obrazki od najmniejszego do największego. Przeciągnij je palcem.",
  },
  "speech.liczby.byOne.instruction": {
    text: "Fahre mit dem Finger die Zahlen entlang: eins, zwei, drei und so weiter, vom Start zum Ziel.",
    pl: "Prowadź palcem po liczbach: jeden, dwa, trzy i tak dalej, od startu do mety.",
  },
  "speech.liczby.byTwo.instruction": {
    text: "Zähle in Zweierschritten: zwei, vier, sechs und so weiter, vom Start zum Ziel.",
    pl: "Licz dwójkami: dwa, cztery, sześć i tak dalej, od startu do mety.",
  },
  "speech.liczby.byFive.instruction": {
    text: "Zähle in Fünferschritten: fünf, zehn, fünfzehn und so weiter, vom Start zum Ziel.",
    pl: "Licz piątkami: pięć, dziesięć, piętnaście i tak dalej, od startu do mety.",
  },
  "speech.kodowanie.wykonaj.instruction": {
    text: "Zeichne den Weg, den die Pfeile zeigen.",
    pl: "Narysuj drogę, którą pokazują strzałki.",
  },
};
