import type { Dictionary } from "../../message.ts";

// The game view of a card ("Rozwiąż na ekranie") and its speaker. The view shows no text to the child: most of these are
// accessible names, and the dialog on leaving is for the parent. `speech.<card>.instruction` is only spoken: the sentence
// of a card whose game differs from the paper; the speaker reads the printed `sheet.…` instruction of every other card.
// A spoken sentence has no digits, signs or ellipsis, since a voice reads them badly (screen-instructions.test.ts).
export const play = {
  // The button on the card page that opens the view.
  "play.open": "Rozwiąż na ekranie",
  // Accessible name of the view; {title} is the card's title.
  "play.title": "{title} na ekranie",
  "play.readInstruction": "Przeczytaj polecenie",
  // The small speaker beside a word of the board; {word} is that word, e.g. "rano".
  "play.readWord": "Przeczytaj: {word}",
  // The arrow in the corner and the button of the dialog.
  "play.exit": "Wyjdź",
  "play.leave.title": "Gra trwa. Wyjść?",
  "play.leave.description": "Plansza nie zostanie zapisana.",
  "play.leave.stay": "Zostań",
  "play.newCard": "Nowa karta",
  "play.newBoard": "Nowa plansza",
  "play.check": "Sprawdź",
  "play.eraser": "Gumka",

  "play.card": "Karta",
  "play.board": "Plansza",
  "play.wholeBoard": "Cała plansza",

  "play.keypad": "Klawiatura cyfr",
  "play.keypad.erase": "Cofnij",
  "play.keypad.done": "Gotowe",
  // The same key where it leads on to the next field.
  "play.keypad.next": "Dalej",

  // Accessible names of the fields. {value} is what stands there: a shape, a number or "puste".
  "play.empty": "puste",
  "play.row": "Rząd {row}",
  "play.gridCell": "Rząd {row}, kolumna {column}",
  "play.numberCell": "{value}, rząd {row}, kolumna {column}",
  "play.sudokuCell": "Wiersz {row}, kolumna {column}: {value}",
  "play.sudokuCellGiven": "Wiersz {row}, kolumna {column}: {value}, podane",
  "play.sequenceField": "Rząd {row}, pole {field}: {value}",
  "play.field": "Pole {number}",
  "play.fieldWithValue": "Pole {number}: {value}",
  "play.picture": "Obrazek {number}",
  "play.pictureInRow": "Obrazek {row}.{position}",
  "play.shadow": "Cień {number}",
  "play.good": "Towar {number}",
  "play.pile": "Kupka pieniędzy {number}",
  "play.dial": "Tarcza {number}",
  "play.previousDial": "Poprzednia tarcza",
  "play.nextDial": "Następna tarcza",
  "play.digitalClock": "Zegar cyfrowy {number}",
  "play.clockHours": "Tarcza {number}, godzina: {value}",
  "play.clockMinutes": "Tarcza {number}, minuty: {value}",
  // "Policz": a row or, on the mixed levels, a kind of picture; {value} is the child's answer or "puste".
  "play.count.row": "Rząd {number}: {value}",
  "play.count.kind": "Rodzaj {number}: {value}",
  "play.count.previousRow": "Poprzedni rząd",
  "play.count.nextRow": "Następny rząd",
  "play.count.dots": "Pole na kropki",

  "play.sign.less": "Mniejsze niż",
  "play.sign.equal": "Równe",
  "play.sign.greater": "Większe niż",

  "play.arrow.right": "Strzałka w prawo",
  "play.arrow.left": "Strzałka w lewo",
  "play.arrow.up": "Strzałka w górę",
  "play.arrow.down": "Strzałka w dół",

  // Shapes of the sudoku and sequence cards.
  "shape.circle": "koło",
  "shape.square": "kwadrat",
  "shape.triangle": "trójkąt",
  "shape.star": "gwiazdka",
  "shape.heart": "serce",
  "shape.cross": "krzyżyk",
  "shape.arrow": "strzałka",
  "shape.diamond": "romb",
  "shape.moon": "księżyc",
  "shape.drop": "kropla",

  "speech.pieniadze.instruction": "Gdzie jest więcej pieniędzy? Wstaw znak: większe, mniejsze albo równe.",
  "speech.niepasuje.instruction": "Wybierz element, który nie pasuje do innych w rzędzie.",
  "speech.odnajmniejszego.instruction": "Ułóż obrazki od najmniejszego. Przeciągnij je palcem.",
  // Labirynt liczbowy: levels 1-4, level 5, level 6.
  "speech.liczby.byOne.instruction": "Prowadź palcem po liczbach: jeden, dwa, trzy i dalej, od startu do mety.",
  "speech.liczby.byTwo.instruction": "Licz co dwa: dwa, cztery, sześć i dalej, od startu do mety.",
  "speech.liczby.byFive.instruction": "Licz co pięć: pięć, dziesięć, piętnaście i dalej, od startu do mety.",
  "speech.kodowanie.wykonaj.instruction": "Poprowadź drogę zgodnie ze strzałkami.",
  "speech.policz.kropki.instruction": "Postaw tyle kropek, ile jest obrazków.",
  "speech.policz.zakresl.instruction": "Wybierz, ile jest obrazków.",
} as const satisfies Dictionary;
