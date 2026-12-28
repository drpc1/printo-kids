import type { PlainMessageKey } from "../../i18n/t.ts";
import { countAnswerModeById, type CountAnswerMode, type CountLevel } from "./levels.ts";

/**
 * How the "Policz" card is drawn, in page units (mm on an A4 sheet). The page component, the thumbnail script, the
 * preview script and the tests read these and `levels.ts`, so none of them can drift from the printed card. The values
 * come from the accepted mockup (context/changes/count-card/mockup.mts); the trial print decides (phase 3).
 */
export const COUNT_SHEET = {
  /** A4 portrait. */
  pageWidth: 210,
  pageHeight: 297,
  /** Page margin: nothing of the task leaves the area inside it. */
  inset: 10,
  /** Height of the band for the character and the speech bubble; equals the character size of the shared band. */
  bandHeight: 26,
  /** Space between the band and the task; the task starts here with a character and without one. */
  bandGap: 8,
  /** Font size of the plain instruction when no character stands in the band. */
  plainInstructionSize: 6.5,
  /** The instruction of the mixed levels; the row levels take theirs from the answer mode. */
  mixedInstructionKey: "sheet.policz.wymieszane.instruction",
  /** Space between the field of a row and the left margin and the edges of its row. */
  rowFieldPad: { x: 2, y: 4 },
  /** Dashed line between two rows. */
  rowDivider: { stroke: 0.25, dash: 1.5 },
  /** Line width and corner radius of an answer box. */
  boxStroke: 0.5,
  boxRadius: 1.5,
  /** The box for the written number on a row level. */
  writeBox: { width: 32, height: 28 },
  /** "Zakreśl": three numbers in one frame, `spacing` apart, centre to centre. */
  choiceBox: { width: 62, height: 28, spacing: 19.5, fontSize: 13 },
  /** The mixed field: its frame, the space inside it and below it. */
  pile: { radius: 3, pad: 5, gapBelow: 6 },
  /** The strip under the mixed field: a picture of every kind (it shows what to count) and a box for its number. */
  answers: { height: 52, pictureMm: 19, iconBottom: 20, boxTop: 25, box: { width: 28, height: 26 } },
  /** How far below a text's centre its baseline lies, in font sizes; no `dominant-baseline` (GitHub 371). */
  baselineShift: 0.36,
} as const;

/** The sentence the speaker of the game view reads. On the mixed levels the child writes a number, as on the paper. */
export function countScreenInstructionKey(level: CountLevel, answerMode: CountAnswerMode): PlainMessageKey {
  return level.mixed ? COUNT_SHEET.mixedInstructionKey : countAnswerModeById(answerMode).screenInstructionKey;
}
