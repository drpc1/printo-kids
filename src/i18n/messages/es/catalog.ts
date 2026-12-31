import type { Translation } from "../../message.ts";
import type { catalog as source } from "../pl/catalog.ts";

// No card title starts with "¿": the catalog sorts by title, so such a title would stand first.
export const catalog = {
  "page.cardTitle": "PrintoKids - {title}",

  "catalog.skillFilter": "¿Qué practicamos hoy?",
  "catalog.allSkills": "Todas",
  "catalog.onScreenTag": "Interactiva",
  "catalog.onScreenSwitch": "Fichas interactivas",
  "catalog.cardWithBadge": "{title}, {badge}",

  "skill.czas-pieniadze": "Tiempo y dinero",
  "skill.liczby": "Números",
  "skill.logika": "Lógica",
  "skill.rysowanie": "Dibujo",
  "skill.spostrzegawczosc": "Observación",

  "card.cienie.title": "Sombras",
  "card.dyktando.title": "Dictado gráfico",
  "card.kodowanie.title": "Sigue las flechas",
  "card.krzyzowka.title": "Crucigrama matemático",
  "card.pieniadze.title": "Dónde hay más dinero",
  "card.niepasuje.title": "Busca el intruso",
  "card.labirynt.title": "Laberinto",
  "card.liczby.title": "Laberinto numérico",
  "card.nonogram.title": "Nonograma",
  "card.odnajmniejszego.title": "De menor a mayor",
  "card.policz.title": "Contar",
  "card.sklepik.title": "La tiendecita",
  "card.sekwencje.title": "Secuencias",
  "card.kopiuj.title": "Copia el dibujo",
  "card.sudoku.title": "Sudoku",
  "card.symetria.title": "Simetría",
  "card.szlaczki.title": "Grafomotricidad",
  "card.zegar.title": "El reloj",
} satisfies Translation<typeof source>;
