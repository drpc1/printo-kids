import type { Translation } from "../../message.ts";
import type { cardPage as source } from "../pl/card-page.ts";

export const cardPage = {
  "cardPage.generate": "Generate",
  "cardPage.print": "Print",
  "cardPage.failed": "The card could not be made.",
  "cardPage.showSolution": "Show solution",
  "cardPage.nonogramSimpleSheet": "Nonogram with colour clues",

  "reprint.title": "This card has been printed",
  "reprint.description": "The child would get the same task again. Make a new card?",
  "reprint.same": "Print the same one",
  "reprint.new": "New card",

  "dialog.close": "Close",

  "remember.saved": "Remembered for {name}",
  "remember.failed": "Could not remember the settings",

  "failure.invariant": "The card did not pass the check (code: {code}). This is an app error.",
  "failure.exhaustedLevel": "There are no more different cards at level ‘{level}’. Change the settings and try again.",
  "failure.exhaustedCategory":
    "There are no more different cards in the ‘{category}’ category at level ‘{level}’. Change the settings and try again.",

  "bar.choiceName": "{label}: {value}",
  "bar.choiceLabel": "{label}:",
  "bar.level": "Level",
  "bar.chooseLevel": "Choose a level",
  "bar.shape": "Shape",
  "bar.chooseShape": "Choose a shape",
  "bar.nonogramLevel": "‘Nonogram’ card level",
  "bar.copyDrawingLevel": "‘Copy the picture’ card level",
  "bar.category": "Category",
  "bar.chooseCategory": "Choose a category",
  "bar.mode": "Mode",
  "bar.chooseMode": "Choose a mode",
  "bar.size": "Size",
  "bar.chooseSize": "Choose a size",
  "bar.currency": "Currency",
  "bar.colors": "Colours",
  "bar.lines": "Lines",
  "bar.h24": "24 h",
  "bar.symbols": "Symbols",
  "bar.shapes": "Shapes",
  "bar.digits": "Numbers",
  "bar.character": "Character",
  "bar.chooseCharacter": "Choose a character",
  "bar.thisCardOnly": "Only for this card",
  "bar.setFavorite": "Set as favourite for {name}",
  "bar.saveProfileFailed": "Could not save the profile",

  "bar.answer": "Answer",
  "bar.chooseAnswer": "Choose an answer",
} satisfies Translation<typeof source>;
