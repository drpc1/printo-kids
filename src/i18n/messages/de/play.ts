import type { Translation } from "../../message.ts";
import type { play as source } from "../pl/play.ts";

export const play = {
  "play.open": "Am Bildschirm lösen",
  "play.title": "Am Bildschirm: {title}",
  "play.readInstruction": "Aufgabe vorlesen",
  "play.exit": "Beenden",
  "play.leave.title": "Das Spiel läuft noch. Beenden?",
  "play.leave.description": "Das Spielfeld wird nicht gespeichert.",
  "play.leave.stay": "Weiterspielen",
  "play.newCard": "Neues Arbeitsblatt",
  "play.newBoard": "Neues Spielfeld",
  "play.check": "Prüfen",
  "play.eraser": "Radiergummi",

  "play.card": "Arbeitsblatt",
  "play.board": "Spielfeld",
  "play.wholeBoard": "Ganzes Spielfeld",

  "play.keypad": "Zifferntastatur",
  "play.keypad.erase": "Löschen",
  "play.keypad.done": "Fertig",

  "play.empty": "leer",
  "play.row": "Reihe {row}",
  "play.gridCell": "Zeile {row}, Spalte {column}",
  "play.numberCell": "{value}, Zeile {row}, Spalte {column}",
  "play.sudokuCell": "Zeile {row}, Spalte {column}: {value}",
  "play.sudokuCellGiven": "Zeile {row}, Spalte {column}: {value}, vorgegeben",
  "play.sequenceField": "Reihe {row}, Feld {field}: {value}",
  "play.field": "Feld {number}",
  "play.fieldWithValue": "Feld {number}: {value}",
  "play.picture": "Bild {number}",
  "play.pictureInRow": "Bild {row}.{position}",
  "play.shadow": "Schatten {number}",
  "play.dial": "Zifferblatt {number}",
  "play.digitalClock": "Digitaluhr {number}",
  "play.clockHours": "Zifferblatt {number}, Stunde: {value}",
  "play.clockMinutes": "Zifferblatt {number}, Minuten: {value}",

  "play.sign.less": "Kleiner als",
  "play.sign.equal": "Gleich",
  "play.sign.greater": "Größer als",

  "play.arrow.right": "Pfeil nach rechts",
  "play.arrow.left": "Pfeil nach links",
  "play.arrow.up": "Pfeil nach oben",
  "play.arrow.down": "Pfeil nach unten",

  "shape.circle": "Kreis",
  "shape.square": "Quadrat",
  "shape.triangle": "Dreieck",
  "shape.star": "Stern",
  "shape.heart": "Herz",
  "shape.cross": "Kreuz",
  "shape.arrow": "Pfeil",
  "shape.diamond": "Raute",
  "shape.moon": "Mond",
  "shape.drop": "Tropfen",

  "speech.pieniadze.instruction": "Wo ist mehr Geld? Setze das Zeichen ein: größer, kleiner oder gleich.",
  "speech.niepasuje.instruction": "Wähle in jeder Reihe aus, was nicht dazu passt.",
  "speech.odnajmniejszego.instruction": "Ordne die Bilder vom kleinsten zum größten. Ziehe sie mit dem Finger.",
  "speech.liczby.byOne.instruction":
    "Fahre mit dem Finger die Zahlen entlang: eins, zwei, drei und so weiter, vom Start zum Ziel.",
  "speech.liczby.byTwo.instruction": "Zähle in Zweierschritten: zwei, vier, sechs und so weiter, vom Start zum Ziel.",
  "speech.liczby.byFive.instruction":
    "Zähle in Fünferschritten: fünf, zehn, fünfzehn und so weiter, vom Start zum Ziel.",
  "speech.kodowanie.wykonaj.instruction": "Zeichne den Weg, den die Pfeile zeigen.",
} satisfies Translation<typeof source>;
