import type { Dictionary } from "../../message.ts";

// Printed on the A4 sheet: the instruction of every card, level and mode, and the captions in its drawing. The speaker of
// the game view may read an instruction too; a sentence that is only spoken has the prefix `speech.` instead.
// Keys use the ids of cards, levels and modes. One line of the speech bubble is one sentence (`instructionLines`), so a
// full stop decides where a text breaks. Whether a text fits, in every language, the bubble of every character and the
// margins is checked by src/lib/sheet/speech.test.ts and src/lib/plain-instruction-cards.test.ts.
export const sheet = {
  // Captions of the start and the finish: Labirynt, Labirynt liczbowy, and the start circle of Kodowanie.
  "sheet.label.start": "Start",
  "sheet.label.finish": "Meta",

  "sheet.symetria.instruction": "Dorysuj drugą połowę tak, jak w lustrze.",
  "sheet.sekwencje.instruction": "Co pasuje w puste pole? Uzupełnij.",
  "sheet.sudoku.instruction": "Uzupełnij puste pola. Nic się nie powtarza w rzędzie, kolumnie i bloku.",
  // In front of the shapes in the frame under the grid.
  "sheet.sudoku.use": "Użyj:",
  "sheet.nonogram.instruction": "Zamaluj kratki według liczb. Co się ukryło?",
  "sheet.nonogram.latwy.instruction": "Pokoloruj każdy rząd według znaczków.",
  "sheet.dyktando.instruction": "Rysuj po liniach kratki według strzałek. Zacznij od kropki.",
  "sheet.pieniadze.instruction": "Gdzie jest więcej pieniędzy? Wskaż <, > lub =.",
  "sheet.niepasuje.instruction": "Który nie pasuje? Zakreśl go.",
  "sheet.kopiuj.instruction": "Przerysuj obrazek na pustą kratkę.",
  "sheet.krzyzowka.instruction": "Uzupełnij krzyżówkę. Działania czytaj w prawo i w dół.",
  "sheet.odnajmniejszego.instruction": "Ponumeruj od najmniejszego. Cyfrą albo kropkami.",
  "sheet.cienie.instruction": "Połącz każdy obrazek z jego cieniem.",

  // Szlaczki: levels 1-2, level 3, level 4.
  "sheet.szlaczki.dots.instruction": "Prowadź ołówek po kropkach.",
  "sheet.szlaczki.dotsThenFree.instruction": "Poprowadź po kropkach, potem rysuj dalej sam.",
  "sheet.szlaczki.line.instruction": "Dokończ szlaczek do końca linii.",

  // Labirynt liczbowy: levels 1-4, level 5, level 6.
  "sheet.liczby.byOne.instruction": "Idź po liczbach 1, 2, 3… od startu do mety.",
  "sheet.liczby.byTwo.instruction": "Licz co 2: 2, 4, 6… od startu do mety.",
  "sheet.liczby.byFive.instruction": "Licz co 5: 5, 10, 15… od startu do mety.",

  "sheet.zegar.odczytaj.instruction": "Która godzina? Wpisz pod zegarem.",
  "sheet.zegar.dorysuj.instruction": "Dorysuj wskazówki: krótką i długą.",
  "sheet.zegar.polacz.instruction": "Połącz zegar z tą samą godziną.",
  // Under a dial with "24 h".
  "sheet.zegar.partOfDay.morning": "rano",
  "sheet.zegar.partOfDay.afternoon": "po południu",
  "sheet.zegar.partOfDay.evening": "wieczorem",
  "sheet.zegar.partOfDay.night": "w nocy",
  // Past midnight; a language may have its own word.
  "sheet.zegar.partOfDay.smallHours": "w nocy",

  // Kodowanie: Zapisz on levels 1-3, Zapisz on level 4 ("3 →"), Wykonaj.
  "sheet.kodowanie.zapisz.instruction": "Zapisz strzałkami najkrótszą drogę do mety. Jedna strzałka to jeden krok.",
  "sheet.kodowanie.zapisz.instructionGrouped": "Zapisz najkrótszą drogę do mety. Liczba kratek i strzałka.",
  "sheet.kodowanie.wykonaj.instruction": "Idź za strzałkami. Zakreśl, dokąd dojdziesz.",

  // Policz: by the answer mode on levels 1-2; the last one on levels 3-4.
  "sheet.policz.kropki.instruction": "Narysuj tyle kropek, ile jest obrazków.",
  "sheet.policz.zakresl.instruction": "Zakreśl, ile jest obrazków.",
  "sheet.policz.wpisz.instruction": "Wpisz, ile jest obrazków.",
  "sheet.policz.wymieszane.instruction": "Wpisz, ile jest obrazków każdego rodzaju.",
  // "Sklepik": one instruction for every level.
  "sheet.sklepik.instruction": "Ile zapłacisz? Połącz cenę z potrzebnymi pieniędzmi.",
} as const satisfies Dictionary;
