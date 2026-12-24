import type { Dictionary } from "../../message.ts";

// The profile corner of the catalog and the card pages: the list of profiles, the forms, the read-only summary of what
// a profile remembers, the badges on the catalog thumbnails and the errors of the own picture.
export const profile = {
  // The corner button without a chosen profile, and the accessible name of the list window.
  "profile.corner": "Profil",
  "profile.add": "Dodaj profil",
  "profile.none": "Bez profilu",
  "profile.edit": "Edytuj",
  "profile.editName": "Edytuj {name}",
  "profile.delete": "Usuń",
  "profile.deleteName": "Usuń {name}",
  "profile.deleteQuestion": "Usunąć profil {name}?",
  "profile.cancel": "Anuluj",
  "profile.create": "Utwórz",
  // The accessible name of the create form and the label of its field.
  "profile.nameTitle": "Imię",
  "profile.nameLabel": "Imię:",
  "profile.nameEmpty": "Wpisz imię",
  "profile.nameTooLong": "Imię może mieć najwyżej 40 znaków",
  "profile.nameDuplicate": "Takie imię już jest",
  "profile.favoriteTitle": "Ulubiona postać",
  "profile.favoriteLabel": "Ulubiona postać:",

  "summary.intro": "Ustawienia każdej karty zapamiętują się same, a ulubiona postać zmienia się tylko jawnie.",
  "summary.usedList": "Karty z ustawieniami profilu",
  "summary.defaultsList": "Karty z ustawieniami domyślnymi",
  "summary.defaultsCount": "Domyślne ({count})",
  // What the profile remembers for one card, joined with " · ".
  "summary.default": "domyślne",
  "summary.colors": "kolory",
  "summary.noLines": "bez linii",
  "summary.digits": "cyfry",
  "summary.shapes": "kształty",
  // The badge of a numbered level on a catalog thumbnail; a named level shows its own name.
  "summary.numberedBadge": "poz. {level}",

  "ownImage.change": "Zmień",
  "ownImage.tooLarge": "Plik jest większy niż 8 MB.",
  "ownImage.wrongType": "Wybierz plik JPEG, PNG albo WebP.",
  "ownImage.unreadable": "Nie da się otworzyć tego pliku.",
  "ownImage.notKept": "Nie udało się zachować obrazka.",
} as const satisfies Dictionary;
