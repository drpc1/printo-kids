import type { Translation } from "../../message.ts";
import type { cardPage as source } from "../pl/card-page.ts";

export const cardPage = {
  "cardPage.generate": "Générer",
  "cardPage.print": "Imprimer",
  "cardPage.failed": "La fiche n’a pas pu être créée.",
  "cardPage.showSolution": "Afficher la solution",
  "cardPage.nonogramSimpleSheet": "Nonogramme avec repères",

  "reprint.title": "Cette fiche a déjà été imprimée",
  "reprint.description": "L’enfant aura le même exercice une deuxième fois. Créer une nouvelle fiche\u00a0?",
  "reprint.same": "Imprimer la même",
  "reprint.new": "Nouvelle fiche",

  "dialog.close": "Fermer",

  "remember.saved": "Enregistré pour {name}",
  "remember.failed": "Les réglages n’ont pas pu être enregistrés",

  "failure.invariant":
    "La fiche n’a pas passé la vérification (code\u00a0: {code}). C’est une erreur de l’application.",
  // {level} may be "Niveau 3" or "facile", so the word "niveau" does not stand in front of it.
  "failure.exhaustedLevel":
    "Il n’y a plus de fiches différentes pour «\u00a0{level}\u00a0». Changez les réglages et réessayez.",
  "failure.exhaustedCategory":
    "Il n’y a plus de fiches différentes dans la catégorie «\u00a0{category}\u00a0» pour «\u00a0{level}\u00a0». Changez les réglages et réessayez.",

  "bar.choiceName": "{label}\u00a0: {value}",
  "bar.choiceLabel": "{label}\u00a0:",
  "bar.level": "Niveau",
  "bar.chooseLevel": "Choisir un niveau",
  "bar.shape": "Forme",
  "bar.chooseShape": "Choisir une forme",
  "bar.nonogramLevel": "Niveau de la fiche «\u00a0Nonogramme\u00a0»",
  "bar.copyDrawingLevel": "Niveau de la fiche «\u00a0Dessin sur quadrillage\u00a0»",
  "bar.category": "Catégorie",
  "bar.chooseCategory": "Choisir une catégorie",
  "bar.mode": "Mode",
  "bar.chooseMode": "Choisir un mode",
  "bar.size": "Taille",
  "bar.chooseSize": "Choisir une taille",
  "bar.currency": "Monnaie",
  "bar.colors": "Couleurs",
  "bar.lines": "Lignes",
  "bar.h24": "24 h",
  "bar.symbols": "Symboles",
  "bar.shapes": "Formes",
  "bar.digits": "Chiffres",
  "bar.character": "Personnage",
  "bar.chooseCharacter": "Choisir un personnage",
  "bar.thisCardOnly": "Pour cette fiche seulement",
  "bar.setFavorite": "Définir comme favori pour {name}",
  "bar.saveProfileFailed": "Le profil n’a pas pu être enregistré",

  "bar.answer": "Réponse",
  "bar.chooseAnswer": "Choisir le type de réponse",
} satisfies Translation<typeof source>;
