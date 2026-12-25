import type { Translation } from "../../message.ts";
import type { play as source } from "../pl/play.ts";

export const play = {
  "play.open": "Solve on screen",
  "play.title": "{title} on screen",
  "play.readInstruction": "Read the instruction",
  "play.exit": "Leave",
  "play.leave.title": "Game in progress. Leave?",
  "play.leave.description": "The board will not be saved.",
  "play.leave.stay": "Stay",
  "play.newCard": "New card",
  "play.newBoard": "New board",
  "play.check": "Check",
  "play.eraser": "Rubber",

  "play.card": "Card",
  "play.board": "Board",
  "play.wholeBoard": "Whole board",

  "play.keypad": "Number keypad",
  "play.keypad.erase": "Delete",
  "play.keypad.done": "Done",

  "play.empty": "empty",
  "play.row": "Row {row}",
  "play.gridCell": "Row {row}, column {column}",
  "play.numberCell": "{value}, row {row}, column {column}",
  "play.sudokuCell": "Row {row}, column {column}: {value}",
  "play.sudokuCellGiven": "Row {row}, column {column}: {value}, given",
  "play.sequenceField": "Row {row}, box {field}: {value}",
  "play.field": "Box {number}",
  "play.fieldWithValue": "Box {number}: {value}",
  "play.picture": "Picture {number}",
  "play.pictureInRow": "Picture {row}.{position}",
  "play.shadow": "Shadow {number}",
  "play.dial": "Clock face {number}",
  "play.digitalClock": "Digital clock {number}",

  "play.sign.less": "Less than",
  "play.sign.equal": "Equal to",
  "play.sign.greater": "Greater than",

  "play.arrow.right": "Right arrow",
  "play.arrow.left": "Left arrow",
  "play.arrow.up": "Up arrow",
  "play.arrow.down": "Down arrow",

  "shape.circle": "circle",
  "shape.square": "square",
  "shape.triangle": "triangle",
  "shape.star": "star",
  "shape.heart": "heart",
  "shape.cross": "cross",
  "shape.arrow": "arrow",
  "shape.diamond": "diamond",
  "shape.moon": "moon",
  "shape.drop": "drop",

  "speech.pieniadze.instruction": "Where is there more money? Put in a sign: greater than, less than or equal to.",
  "speech.niepasuje.instruction": "Choose the odd one out in each row.",
  "speech.odnajmniejszego.instruction": "Put the pictures in order from the smallest. Drag them with your finger.",
  "speech.liczby.byOne.instruction":
    "Move your finger along the numbers: one, two, three and so on, from start to finish.",
  "speech.liczby.byTwo.instruction": "Count in twos: two, four, six and so on, from start to finish.",
  "speech.liczby.byFive.instruction": "Count in fives: five, ten, fifteen and so on, from start to finish.",
  "speech.kodowanie.wykonaj.instruction": "Trace the route that the arrows show.",
} satisfies Translation<typeof source>;
