import type { Translation } from "../../message.ts";
import type { sheet as source } from "../pl/sheet.ts";

// The printed texts in German, chosen and measured in phase 2 of S-73. Some of them use the whole limit of their card,
// so measure a changed text again (context/changes/german-version/decisions.md says how).
export const sheet = {
  "sheet.label.start": "Start",
  "sheet.label.finish": "Ziel",

  "sheet.symetria.instruction": "Zeichne die andere Hälfte wie im Spiegel.",
  "sheet.sekwencje.instruction": "Was passt in das leere Feld? Ergänze es.",
  "sheet.sudoku.instruction": "Fülle die leeren Felder aus. In Zeile, Spalte und Block darf nichts doppelt sein.",
  "sheet.sudoku.use": "Nimm:",
  "sheet.nonogram.instruction": "Male die Kästchen nach den Zahlen aus. Was entsteht?",
  "sheet.nonogram.latwy.instruction": "Male jede Zeile nach den Zeichen aus.",
  "sheet.dyktando.instruction": "Beginne beim Punkt. Folge den Pfeilen auf den Gitterlinien.",
  "sheet.pieniadze.instruction": "Wo ist mehr Geld? Schreibe <, > oder =.",
  "sheet.niepasuje.instruction": "Was passt nicht dazu? Kreise es ein.",
  "sheet.kopiuj.instruction": "Zeichne das Bild im leeren Gitter ab.",
  "sheet.krzyzowka.instruction": "Löse das Rätsel. Rechne nach rechts und nach unten.",
  "sheet.odnajmniejszego.instruction": "Nummeriere vom Kleinsten an. Nimm Zahlen oder Punkte.",
  "sheet.cienie.instruction": "Verbinde jedes Bild mit seinem Schatten.",

  "sheet.szlaczki.dots.instruction": "Fahre mit dem Stift die Punkte nach.",
  "sheet.szlaczki.dotsThenFree.instruction": "Fahre die Punkte nach und male dann allein weiter.",
  "sheet.szlaczki.line.instruction": "Male das Muster bis zum Ende der Linie weiter.",

  "sheet.liczby.byOne.instruction": "Folge den Zahlen 1, 2, 3… vom Start zum Ziel.",
  "sheet.liczby.byTwo.instruction": "Zähle in Zweierschritten: 2, 4, 6… vom Start zum Ziel.",
  "sheet.liczby.byFive.instruction": "Zähle in Fünferschritten: 5, 10, 15… vom Start zum Ziel.",

  "sheet.zegar.odczytaj.instruction": "Wie spät ist es? Schreibe es unter die Uhr.",
  "sheet.zegar.dorysuj.instruction": "Zeichne den kurzen und den langen Zeiger ein.",
  "sheet.zegar.polacz.instruction": "Verbinde jede Uhr mit der passenden Uhrzeit.",
  "sheet.zegar.partOfDay.morning": "morgens",
  "sheet.zegar.partOfDay.afternoon": "nachmittags",
  "sheet.zegar.partOfDay.evening": "abends",
  "sheet.zegar.partOfDay.night": "nachts",
  "sheet.zegar.partOfDay.smallHours": "nachts",

  "sheet.kodowanie.zapisz.instruction": "Zeige mit Pfeilen den kürzesten Weg zum Ziel. Ein Pfeil ist ein Schritt.",
  "sheet.kodowanie.zapisz.instructionGrouped":
    "Schreibe den kürzesten Weg zum Ziel auf. Schreibe immer eine Zahl und einen Pfeil.",
  "sheet.kodowanie.wykonaj.instruction": "Folge den Pfeilen. Kreise ein, wo du ankommst.",

  // Policz: by the answer mode on levels 1-2; the last one on levels 3-4.
  "sheet.policz.kropki.instruction": "Zähle die Bilder. Male genauso viele Punkte.",
  "sheet.policz.zakresl.instruction": "Zähle die Bilder. Kreise die richtige Zahl ein.",
  "sheet.policz.wpisz.instruction": "Zähle die Bilder. Schreibe die Anzahl auf.",
  "sheet.policz.wymieszane.instruction": "Zähle die gleichen Bilder. Schreibe die Anzahl auf.",
  // "Sklepik": one instruction for every level.
  "sheet.sklepik.instruction": "Wie viel bezahlst du? Verbinde den Preis mit dem passenden Geld.",
} satisfies Translation<typeof source>;
