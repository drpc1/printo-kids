import type { Translation } from "../../message.ts";
import type { sheet as source } from "../pl/sheet.ts";

// The printed texts in French, chosen and measured in phase 1 of S-76. Some of them use the whole limit of their card,
// so measure a changed text again (context/changes/french-version/decisions.md says how).
export const sheet = {
  "sheet.label.start": "Départ",
  "sheet.label.finish": "Arrivée",

  "sheet.symetria.instruction": "Dessine l’autre moitié, comme dans un miroir.",
  "sheet.sekwencje.instruction": "Que manque-t-il\u00a0? Complète les cases vides.",
  "sheet.sudoku.instruction": "Complète les cases vides. Pas de répétition par ligne, colonne ou bloc.",
  "sheet.sudoku.use": "Avec",
  "sheet.nonogram.instruction": "Colorie selon les nombres. Quelle image apparaît\u00a0?",
  "sheet.nonogram.latwy.instruction": "Colorie chaque ligne selon les repères.",
  "sheet.dyktando.instruction": "Pars du point. Suis les flèches sur les lignes du quadrillage.",
  "sheet.pieniadze.instruction": "Où y a-t-il le plus d’argent\u00a0? Écris <, > ou =.",
  "sheet.niepasuje.instruction": "Quel est l’intrus\u00a0? Entoure-le.",
  "sheet.kopiuj.instruction": "Reproduis le dessin sur le quadrillage vide.",
  "sheet.krzyzowka.instruction": "Complète les calculs, en ligne et en colonne.",
  "sheet.odnajmniejszego.instruction": "Numérote du plus petit au plus grand. Chiffres ou points.",
  "sheet.cienie.instruction": "Relie chaque image à son ombre.",

  "sheet.szlaczki.dots.instruction": "Repasse sur les pointillés avec ton crayon.",
  "sheet.szlaczki.dotsThenFree.instruction": "Repasse sur les pointillés, puis continue sans aide.",
  "sheet.szlaczki.line.instruction": "Continue la frise jusqu’au bout de la ligne.",

  "sheet.liczby.byOne.instruction": "Suis les nombres 1, 2, 3… du départ à l’arrivée.",
  "sheet.liczby.byTwo.instruction": "Compte de 2 en 2\u00a0: 2, 4, 6… du départ à l’arrivée.",
  "sheet.liczby.byFive.instruction": "Compte de 5 en 5\u00a0: 5, 10, 15… du départ à l’arrivée.",

  "sheet.zegar.odczytaj.instruction": "Quelle heure est-il\u00a0? Écris-la sous l’horloge.",
  "sheet.zegar.dorysuj.instruction": "Dessine la petite et la grande aiguille.",
  "sheet.zegar.polacz.instruction": "Relie chaque horloge à la bonne heure.",
  "sheet.zegar.partOfDay.morning": "le matin",
  "sheet.zegar.partOfDay.afternoon": "l’après-midi",
  "sheet.zegar.partOfDay.evening": "le soir",
  "sheet.zegar.partOfDay.night": "la nuit",
  "sheet.zegar.partOfDay.smallHours": "la nuit",

  "sheet.kodowanie.zapisz.instruction": "Trouve le chemin le plus court jusqu’à l’arrivée. Écris une flèche par pas.",
  "sheet.kodowanie.zapisz.instructionGrouped":
    "Trouve le chemin le plus court jusqu’à l’arrivée. Écris à chaque fois un nombre et une flèche.",
  "sheet.kodowanie.wykonaj.instruction": "Suis les flèches. Entoure l’image où tu arrives.",

  // Policz: by the answer mode on levels 1-2; the last one on levels 3-4.
  "sheet.policz.kropki.instruction": "Compte les images. Dessine autant de points.",
  "sheet.policz.zakresl.instruction": "Compte les images. Entoure le bon nombre.",
  "sheet.policz.wpisz.instruction": "Compte les images. Écris combien il y en a.",
  "sheet.policz.wymieszane.instruction": "Compte les images identiques. Écris leur nombre.",
  // "Sklepik": one instruction for every level.
  "sheet.sklepik.instruction": "Combien paies-tu\u00a0? Relie chaque prix à l’argent qu’il faut.",
} satisfies Translation<typeof source>;
