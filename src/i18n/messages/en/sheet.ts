import type { Translation } from "../../message.ts";
import type { sheet as source } from "../pl/sheet.ts";

// The printed texts in British English. A text that does not fit is not shortened quietly: the bubble breaks or shrinks
// it (`bubbleLines`), and the tests of the Polish file cover this one too.
export const sheet = {
  "sheet.label.start": "Start",
  "sheet.label.finish": "Finish",

  "sheet.symetria.instruction": "Draw the other half, as in a mirror.",
  "sheet.sekwencje.instruction": "What goes in the empty box? Fill it in.",
  "sheet.sudoku.instruction": "Fill in the empty squares. No repeats in any row, column or box.",
  "sheet.sudoku.use": "Use:",
  "sheet.nonogram.instruction": "Colour the squares by the numbers. What’s hidden?",
  "sheet.nonogram.latwy.instruction": "Colour each row to match the clues.",
  "sheet.dyktando.instruction": "Start at the dot. Follow the arrows along the grid lines.",
  "sheet.pieniadze.instruction": "Where is there more money? Write <, > or =.",
  "sheet.niepasuje.instruction": "Which is the odd one out? Circle it.",
  "sheet.kopiuj.instruction": "Copy the picture onto the empty grid.",
  "sheet.krzyzowka.instruction": "Fill in the crossword. Read the sums across and down.",
  "sheet.odnajmniejszego.instruction": "Number them from the smallest. Use numbers or dots.",
  "sheet.cienie.instruction": "Match each picture to its shadow.",

  "sheet.szlaczki.dots.instruction": "Trace the dots with a pencil.",
  "sheet.szlaczki.dotsThenFree.instruction": "Trace the dots, then carry on by yourself.",
  "sheet.szlaczki.line.instruction": "Continue the pattern to the end of the line.",

  "sheet.liczby.byOne.instruction": "Follow the numbers 1, 2, 3… from start to finish.",
  "sheet.liczby.byTwo.instruction": "Count in 2s: 2, 4, 6… from start to finish.",
  "sheet.liczby.byFive.instruction": "Count in 5s: 5, 10, 15… from start to finish.",

  "sheet.zegar.odczytaj.instruction": "What time is it? Write it under the clock.",
  "sheet.zegar.dorysuj.instruction": "Draw the short hand and the long hand.",
  "sheet.zegar.polacz.instruction": "Match each clock to its time.",
  "sheet.zegar.partOfDay.morning": "in the morning",
  "sheet.zegar.partOfDay.afternoon": "in the afternoon",
  "sheet.zegar.partOfDay.evening": "in the evening",
  "sheet.zegar.partOfDay.night": "at night",
  "sheet.zegar.partOfDay.smallHours": "at night",

  "sheet.kodowanie.zapisz.instruction": "Use arrows to show the shortest way to the finish. One arrow is one step.",
  "sheet.kodowanie.zapisz.instructionGrouped":
    "Write the shortest way to the finish. Write a number and an arrow for each step.",
  "sheet.kodowanie.wykonaj.instruction": "Follow the arrows. Circle where you end up.",

  // Policz: by the answer mode on levels 1-2; the last one on levels 3-4.
  "sheet.policz.kropki.instruction": "Count the pictures. Draw the same number of dots.",
  "sheet.policz.zakresl.instruction": "Count the pictures. Circle how many there are.",
  "sheet.policz.wpisz.instruction": "Count the pictures. Write how many there are.",
  "sheet.policz.wymieszane.instruction": "Count the matching pictures. Write how many there are.",
  // "Sklepik": one instruction for every level.
  "sheet.sklepik.instruction": "How much do you pay? Match each price to the right money.",
} satisfies Translation<typeof source>;
