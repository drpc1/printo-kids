import type { Translation } from "../../message.ts";
import type { catalog as source } from "../pl/catalog.ts";

export const catalog = {
  "page.cardTitle": "PrintoKids - {title}",

  "catalog.skillFilter": "What shall we practise today?",
  "catalog.allSkills": "All",
  "catalog.onScreenTag": "Interactive",
  "catalog.onScreenSwitch": "Interactive cards",
  "catalog.cardWithBadge": "{title}, {badge}",

  "skill.czas-pieniadze": "Time and money",
  "skill.liczby": "Numbers",
  "skill.logika": "Logic",
  "skill.rysowanie": "Drawing",
  "skill.spostrzegawczosc": "Spotting details",

  "card.cienie.title": "Shadows",
  "card.dyktando.title": "Graphic dictation",
  "card.kodowanie.title": "Coding",
  "card.krzyzowka.title": "Maths crossword",
  "card.pieniadze.title": "Which has more",
  "card.niepasuje.title": "Odd one out",
  "card.labirynt.title": "Maze",
  "card.liczby.title": "Number maze",
  "card.nonogram.title": "Nonogram",
  "card.odnajmniejszego.title": "Smallest to largest",
  "card.policz.title": "Counting",
  "card.sklepik.title": "Little Shop",
  "card.sekwencje.title": "Sequences",
  "card.kopiuj.title": "Copy the picture",
  "card.sudoku.title": "Sudoku",
  "card.symetria.title": "Symmetry",
  "card.szlaczki.title": "Pre-writing patterns",
  "card.zegar.title": "Clock",
} satisfies Translation<typeof source>;
