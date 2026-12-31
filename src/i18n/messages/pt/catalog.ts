import type { Translation } from "../../message.ts";
import type { catalog as source } from "../pl/catalog.ts";

export const catalog = {
  "page.cardTitle": "PrintoKids - {title}",

  "catalog.skillFilter": "O que praticamos hoje?",
  "catalog.allSkills": "Todas",
  "catalog.onScreenTag": "Interativa",
  "catalog.onScreenSwitch": "Fichas interativas",
  "catalog.cardWithBadge": "{title}, {badge}",

  "skill.czas-pieniadze": "Tempo e dinheiro",
  "skill.liczby": "Números",
  "skill.logika": "Lógica",
  "skill.rysowanie": "Desenho",
  "skill.spostrzegawczosc": "Observação",

  "card.cienie.title": "Sombras",
  "card.dyktando.title": "Ditado gráfico",
  "card.kodowanie.title": "Programação com setas",
  "card.krzyzowka.title": "Contas cruzadas",
  "card.pieniadze.title": "Quem tem mais",
  "card.niepasuje.title": "O intruso",
  "card.labirynt.title": "Labirinto",
  "card.liczby.title": "Labirinto de números",
  "card.nonogram.title": "Nonograma",
  "card.odnajmniejszego.title": "Por ordem de tamanho",
  "card.policz.title": "Conta as imagens",
  "card.sklepik.title": "A lojinha",
  "card.sekwencje.title": "Sequências",
  "card.kopiuj.title": "Copia o desenho",
  "card.sudoku.title": "Sudoku",
  "card.symetria.title": "Simetria",
  "card.szlaczki.title": "Grafismos",
  "card.zegar.title": "Relógio",
} satisfies Translation<typeof source>;
