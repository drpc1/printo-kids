import type { Translation } from "../../message.ts";
import type { catalog as source } from "../pl/catalog.ts";

export const catalog = {
  "page.cardTitle": "PrintoKids - {title}",

  "catalog.skillFilter": "Was üben wir heute?",
  "catalog.allSkills": "Alle",
  "catalog.onScreenTag": "Interaktiv",
  "catalog.onScreenSwitch": "Interaktive Arbeitsblätter",
  "catalog.cardWithBadge": "{title}, {badge}",

  "skill.czas-pieniadze": "Zeit und Geld",
  "skill.liczby": "Zahlen",
  "skill.logika": "Logik",
  "skill.rysowanie": "Zeichnen",
  "skill.spostrzegawczosc": "Genau hinsehen",

  "card.cienie.title": "Schatten",
  "card.dyktando.title": "Zeichendiktat",
  "card.kodowanie.title": "Wege programmieren",
  "card.krzyzowka.title": "Rechenrätsel",
  "card.pieniadze.title": "Geld vergleichen",
  "card.niepasuje.title": "Was passt nicht",
  "card.labirynt.title": "Labyrinth",
  "card.liczby.title": "Zahlenlabyrinth",
  "card.nonogram.title": "Nonogramm",
  "card.odnajmniejszego.title": "Der Größe nach ordnen",
  "card.policz.title": "Zählen",
  "card.sklepik.title": "Kaufladen",
  "card.sekwencje.title": "Muster fortsetzen",
  "card.kopiuj.title": "Bild abzeichnen",
  "card.sudoku.title": "Sudoku",
  "card.symetria.title": "Symmetrie",
  "card.szlaczki.title": "Schwungübungen",
  "card.zegar.title": "Uhr",
} satisfies Translation<typeof source>;
