import type { Translation } from "../../message.ts";
import type { catalog as source } from "../pl/catalog.ts";

// The names of the cards were chosen in phase 1 of S-76 (context/changes/french-version/decisions.md).
export const catalog = {
  "page.cardTitle": "PrintoKids - {title}",

  "catalog.skillFilter": "Que voulez-vous travailler aujourd’hui\u00a0?",
  "catalog.allSkills": "Toutes",
  "catalog.onScreenTag": "Interactive",
  "catalog.onScreenSwitch": "Fiches interactives",
  "catalog.cardWithBadge": "{title}, {badge}",

  "skill.czas-pieniadze": "Temps et argent",
  "skill.liczby": "Nombres",
  "skill.logika": "Logique",
  "skill.rysowanie": "Dessin",
  "skill.spostrzegawczosc": "Observation",

  "card.cienie.title": "Les ombres",
  "card.dyktando.title": "Dessin fléché",
  "card.kodowanie.title": "Déplacements codés",
  "card.krzyzowka.title": "Calculs croisés",
  "card.pieniadze.title": "Comparer des sommes d’argent",
  "card.niepasuje.title": "L’intrus",
  "card.labirynt.title": "Labyrinthe",
  "card.liczby.title": "Labyrinthe des nombres",
  "card.nonogram.title": "Nonogramme",
  "card.odnajmniejszego.title": "Ranger par taille",
  "card.policz.title": "Compter les images",
  "card.sklepik.title": "La petite boutique",
  "card.sekwencje.title": "Suites logiques",
  "card.kopiuj.title": "Dessin sur quadrillage",
  "card.sudoku.title": "Sudoku",
  "card.symetria.title": "Symétrie",
  "card.szlaczki.title": "Graphisme et frises",
  "card.zegar.title": "Lire l’heure",
} satisfies Translation<typeof source>;
