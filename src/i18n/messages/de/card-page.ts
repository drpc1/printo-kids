import type { Translation } from "../../message.ts";
import type { cardPage as source } from "../pl/card-page.ts";

export const cardPage = {
  "cardPage.generate": "Erstellen",
  "cardPage.print": "Drucken",
  "cardPage.failed": "Das Arbeitsblatt konnte nicht erstellt werden.",
  "cardPage.showSolution": "Lösung zeigen",
  "cardPage.nonogramSimpleSheet": "Nonogramm mit Zeichen",

  "reprint.title": "Dieses Arbeitsblatt wurde schon gedruckt",
  "reprint.description": "Das Kind bekommt dieselbe Aufgabe noch einmal. Ein neues Arbeitsblatt erstellen?",
  "reprint.same": "Dasselbe drucken",
  "reprint.new": "Neues Arbeitsblatt",

  "dialog.close": "Schließen",

  "remember.saved": "Gemerkt für „{name}“",
  "remember.failed": "Die Einstellungen konnten nicht gespeichert werden",

  "failure.invariant": "Das Arbeitsblatt hat die Prüfung nicht bestanden (Code: {code}). Das ist ein Fehler der App.",
  // {level} may be "Stufe 3" or "leicht", so the word "Stufe" does not stand in front of it.
  "failure.exhaustedLevel":
    "Für „{level}“ gibt es keine weiteren Arbeitsblätter. Ändere die Einstellungen und versuche es noch einmal.",
  "failure.exhaustedCategory":
    "In der Kategorie „{category}“ gibt es für „{level}“ keine weiteren Arbeitsblätter. Ändere die Einstellungen und versuche es noch einmal.",

  "bar.choiceName": "{label}: {value}",
  "bar.choiceLabel": "{label}:",
  "bar.level": "Stufe",
  "bar.chooseLevel": "Stufe wählen",
  "bar.shape": "Form",
  "bar.chooseShape": "Form wählen",
  "bar.nonogramLevel": "Stufe für „Nonogramm“",
  "bar.copyDrawingLevel": "Stufe für „Bild abzeichnen“",
  "bar.category": "Kategorie",
  "bar.chooseCategory": "Kategorie wählen",
  "bar.mode": "Modus",
  "bar.chooseMode": "Modus wählen",
  "bar.size": "Größe",
  "bar.chooseSize": "Größe wählen",
  "bar.currency": "Währung",
  "bar.colors": "Farben",
  "bar.lines": "Linien",
  "bar.h24": "24 h",
  "bar.symbols": "Symbole",
  "bar.shapes": "Formen",
  "bar.digits": "Zahlen",
  "bar.character": "Figur",
  "bar.chooseCharacter": "Figur wählen",
  "bar.thisCardOnly": "Nur für dieses Arbeitsblatt",
  "bar.setFavorite": "Als Lieblingsfigur für „{name}“ festlegen",
  "bar.saveProfileFailed": "Das Profil konnte nicht gespeichert werden",

  "bar.answer": "Antwort",
  "bar.chooseAnswer": "Antwort wählen",
} satisfies Translation<typeof source>;
