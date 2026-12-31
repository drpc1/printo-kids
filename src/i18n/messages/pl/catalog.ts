import type { Dictionary } from "../../message.ts";

// The catalog on the home page and what every card page says about its card in the browser too: titles, skills, the
// on-screen mark and `<title>`. Keys of cards and skills use their ids (`src/lib/cards.ts`). Texts only the server reads
// (descriptions, "Jak to działa") are in the page dictionary (`../pl-pages.ts`).
export const catalog = {
  "page.cardTitle": "PrintoKids - {title}",

  "catalog.skillFilter": "Co dziś ćwiczymy?",
  "catalog.allSkills": "Wszystkie",
  "catalog.onScreenTag": "Interaktywna",
  "catalog.onScreenSwitch": "Interaktywne karty",
  // Accessible name of a thumbnail with the profile's badge: "Sudoku, 6×6 · średni".
  "catalog.cardWithBadge": "{title}, {badge}",

  "skill.czas-pieniadze": "Czas i pieniądze",
  "skill.liczby": "Liczby",
  "skill.logika": "Logika",
  "skill.rysowanie": "Rysowanie",
  "skill.spostrzegawczosc": "Spostrzegawczość",

  "card.cienie.title": "Cienie",
  "card.dyktando.title": "Dyktando graficzne",
  "card.kodowanie.title": "Kodowanie",
  "card.krzyzowka.title": "Krzyżówka matematyczna",
  "card.pieniadze.title": "Kto ma więcej",
  "card.niepasuje.title": "Który nie pasuje",
  "card.labirynt.title": "Labirynt",
  "card.liczby.title": "Labirynt liczbowy",
  "card.nonogram.title": "Nonogram",
  "card.odnajmniejszego.title": "Od najmniejszego",
  "card.policz.title": "Policz",
  "card.sklepik.title": "Sklepik",
  "card.sekwencje.title": "Sekwencje",
  "card.kopiuj.title": "Skopiuj obrazek",
  "card.sudoku.title": "Sudoku",
  "card.symetria.title": "Symetria",
  "card.szlaczki.title": "Szlaczki",
  "card.zegar.title": "Zegar",
} as const satisfies Dictionary;
