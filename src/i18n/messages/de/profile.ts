import type { Translation } from "../../message.ts";
import type { profile as source } from "../pl/profile.ts";

export const profile = {
  "profile.corner": "Profil",
  "profile.add": "Profil hinzufügen",
  "profile.none": "Ohne Profil",
  "profile.edit": "Bearbeiten",
  "profile.editName": "Bearbeiten: {name}",
  "profile.delete": "Löschen",
  "profile.deleteName": "Löschen: {name}",
  "profile.deleteQuestion": "Profil „{name}“ löschen?",
  "profile.cancel": "Abbrechen",
  "profile.create": "Anlegen",
  "profile.nameTitle": "Name",
  "profile.nameLabel": "Name:",
  "profile.nameEmpty": "Gib einen Namen ein",
  "profile.nameTooLong": "Der Name darf höchstens 40 Zeichen lang sein",
  "profile.nameDuplicate": "Diesen Namen gibt es schon",
  "profile.favoriteTitle": "Lieblingsfigur",
  "profile.favoriteLabel": "Lieblingsfigur:",

  "summary.intro":
    "Die Einstellungen jedes Arbeitsblatts werden automatisch gemerkt. Die Lieblingsfigur ändert sich nur, wenn du sie selbst änderst.",
  "summary.usedList": "Arbeitsblätter mit Einstellungen des Profils",
  "summary.defaultsList": "Arbeitsblätter mit Standardeinstellungen",
  "summary.defaultsCount": "Standard ({count})",
  "summary.default": "Standard",
  "summary.colors": "Farben",
  "summary.noLines": "ohne Linien",
  "summary.digits": "Zahlen",
  "summary.shapes": "Formen",
  "summary.numberedBadge": "Stufe {level}",

  "ownImage.change": "Ändern",
  "ownImage.tooLarge": "Die Datei ist größer als 8 MB.",
  "ownImage.wrongType": "Wähle eine JPEG-, PNG- oder WebP-Datei.",
  "ownImage.unreadable": "Diese Datei lässt sich nicht öffnen.",
  "ownImage.notKept": "Das Bild konnte nicht gespeichert werden.",
} satisfies Translation<typeof source>;
