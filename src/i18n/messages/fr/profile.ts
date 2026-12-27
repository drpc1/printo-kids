import type { Translation } from "../../message.ts";
import type { profile as source } from "../pl/profile.ts";

export const profile = {
  "profile.corner": "Profil",
  "profile.add": "Ajouter un profil",
  "profile.none": "Sans profil",
  "profile.edit": "Modifier",
  "profile.editName": "Modifier {name}",
  "profile.delete": "Supprimer",
  "profile.deleteName": "Supprimer {name}",
  "profile.deleteQuestion": "Supprimer le profil «\u00a0{name}\u00a0»\u00a0?",
  "profile.cancel": "Annuler",
  "profile.create": "Créer",
  "profile.nameTitle": "Prénom",
  "profile.nameLabel": "Prénom\u00a0:",
  "profile.nameEmpty": "Saisissez un prénom",
  "profile.nameTooLong": "Le prénom peut avoir 40 caractères au maximum",
  "profile.nameDuplicate": "Ce prénom existe déjà",
  "profile.favoriteTitle": "Personnage favori",
  "profile.favoriteLabel": "Personnage favori\u00a0:",

  "summary.intro":
    "Les réglages de chaque fiche s’enregistrent tout seuls\u00a0; le personnage favori ne change que si vous le choisissez.",
  "summary.usedList": "Fiches avec les réglages du profil",
  "summary.defaultsList": "Fiches avec les réglages par défaut",
  "summary.defaultsCount": "Par défaut ({count})",
  "summary.default": "par défaut",
  "summary.colors": "couleurs",
  "summary.noLines": "sans lignes",
  "summary.digits": "chiffres",
  "summary.shapes": "formes",
  "summary.numberedBadge": "niv. {level}",

  "ownImage.change": "Changer",
  "ownImage.tooLarge": "Le fichier dépasse 8 Mo.",
  "ownImage.wrongType": "Choisissez un fichier JPEG, PNG ou WebP.",
  "ownImage.unreadable": "Impossible d’ouvrir ce fichier.",
  "ownImage.notKept": "L’image n’a pas pu être enregistrée.",
} satisfies Translation<typeof source>;
