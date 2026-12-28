import type { PictureField } from "../shadows/layout.ts";
import { PICTURE_BOX } from "../shadows/picture-format.ts";
import { pictureBounds, pictureSize, type CountCard, type CountGroup } from "./card.ts";
import { countLevelById, type CountAnswerMode, type CountLevel, type CountSize } from "./levels.ts";
import { COUNT_SHEET } from "./sheet.ts";

/** Slack for floating point error at the edge of the margin. */
const EPSILON = 1e-6;

export interface CountRect extends CountSize {
  x: number;
  y: number;
}

export interface CountPicture extends CountRect {
  pictureId: string;
  /** Index of the kind in the card. */
  group: number;
}

export interface CountFrame extends CountRect {
  radius: number;
}

export interface CountNumber {
  value: number;
  /** Centre of the number and its baseline. */
  x: number;
  y: number;
  group: number;
}

export interface CountSheetLayout {
  page: { width: number; height: number };
  /** The instruction: the speech band with a character, the plain line without one. */
  band: { y: number; height: number };
  /** The pictures to count. They do not depend on the answer mode. */
  pictures: CountPicture[];
  /** Mixed levels only: one picture of every kind under the field, showing what to count; not counted itself. */
  keys: CountPicture[];
  /** Heights of the dashed lines between the rows. */
  dividers: number[];
  /** The frame of the mixed field; null on the row levels. */
  pile: CountFrame | null;
  /** The answer boxes, one per kind, in the order of the card. */
  answers: CountFrame[];
  /** The numbers to circle ("Zakreśl"). */
  numbers: CountNumber[];
}

/**
 * The square to draw a drawing in, so that its outline lands exactly on the picture: the layout places outlines, while
 * the drawing is drawn from its whole box.
 */
export function pictureField(picture: CountPicture): PictureField {
  const bounds = pictureBounds(picture.pictureId);
  if (bounds === null) throw new Error(`count layout: unknown picture ${picture.pictureId}`);
  const scale = picture.width / (bounds.x1 - bounds.x0);
  return { x: picture.x - bounds.x0 * scale, y: picture.y - bounds.y0 * scale, size: PICTURE_BOX * scale };
}

function pictureAt(pictureId: string, side: number, group: number, at: (size: CountSize) => { x: number; y: number }) {
  const size = pictureSize(pictureId, side);
  if (size === null) throw new Error(`count layout: unknown picture ${pictureId}`);
  return { pictureId, group, ...size, ...at(size) };
}

function picturesOf(group: CountGroup, index: number, level: CountLevel, left: number, top: number): CountPicture[] {
  return group.spots.map((spot) =>
    pictureAt(group.pictureId, level.pictureMm, index, () => ({ x: left + spot.x, y: top + spot.y })),
  );
}

type Task = Pick<CountSheetLayout, "pictures" | "keys" | "dividers" | "pile" | "answers" | "numbers">;

function rowsTask(card: CountCard, level: CountLevel, answerMode: CountAnswerMode, top: number): Task {
  const sheet = COUNT_SHEET;
  const right = sheet.pageWidth - sheet.inset;
  const rowHeight = (sheet.pageHeight - sheet.inset - top) / level.kinds;
  const task: Task = { pictures: [], keys: [], dividers: [], pile: null, answers: [], numbers: [] };
  card.groups.forEach((group, index) => {
    const rowTop = top + index * rowHeight;
    const middle = rowTop + rowHeight / 2;
    if (index > 0) task.dividers.push(rowTop);
    task.pictures.push(
      ...picturesOf(group, index, level, sheet.inset + sheet.rowFieldPad.x, rowTop + sheet.rowFieldPad.y),
    );
    const size = answerMode === "kropki" ? level.dots : answerMode === "zakresl" ? sheet.choiceBox : sheet.writeBox;
    if (size === null) throw new Error(`count layout: level ${level.id} has no box for dots`);
    const { width, height } = size;
    const box = { x: right - width, y: middle - height / 2, width, height, radius: sheet.boxRadius };
    task.answers.push(box);
    if (answerMode !== "zakresl") return;
    if (group.choices === null) throw new Error(`count layout: row ${index} has no numbers to circle`);
    const { spacing, fontSize } = sheet.choiceBox;
    group.choices.forEach((value, place) => {
      task.numbers.push({
        value,
        group: index,
        x: box.x + box.width / 2 + (place - 1) * spacing,
        y: middle + fontSize * sheet.baselineShift,
      });
    });
  });
  return task;
}

function mixedTask(card: CountCard, level: CountLevel, top: number): Task {
  const sheet = COUNT_SHEET;
  const { pile, answers } = sheet;
  const width = sheet.pageWidth - 2 * sheet.inset;
  const stripTop = sheet.pageHeight - sheet.inset - answers.height;
  const frame = { x: sheet.inset, y: top, width, height: stripTop - pile.gapBelow - top, radius: pile.radius };
  const slot = width / card.groups.length;
  const centre = (index: number) => frame.x + slot * (index + 0.5);
  return {
    pictures: card.groups.flatMap((group, index) =>
      picturesOf(group, index, level, frame.x + pile.pad, frame.y + pile.pad),
    ),
    keys: card.groups.map((group, index) =>
      pictureAt(group.pictureId, answers.pictureMm, index, (size) => ({
        x: centre(index) - size.width / 2,
        y: stripTop + answers.iconBottom - size.height,
      })),
    ),
    dividers: [],
    pile: frame,
    answers: card.groups.map((_, index) => ({
      x: centre(index) - answers.box.width / 2,
      y: stripTop + answers.boxTop,
      ...answers.box,
      radius: sheet.boxRadius,
    })),
    numbers: [],
  };
}

/**
 * Places the whole card. The task starts at the same height with a character and without one, so the pictures never
 * move; the answer mode (ignored on the mixed levels) changes only the answer boxes and the numbers. Throws when
 * something would cross the 10 mm margin.
 */
export function layoutCountSheet(card: CountCard, answerMode: CountAnswerMode): CountSheetLayout {
  const sheet = COUNT_SHEET;
  const level = countLevelById(card.levelId);
  const top = sheet.inset + sheet.bandHeight + sheet.bandGap;
  const task = level.mixed ? mixedTask(card, level, top) : rowsTask(card, level, answerMode, top);

  const rects: CountRect[] = [...task.pictures, ...task.keys, ...task.answers, ...(task.pile ? [task.pile] : [])];
  const crosses = rects.some(
    (rect) =>
      rect.x < sheet.inset - EPSILON ||
      rect.y < top - EPSILON ||
      rect.x + rect.width > sheet.pageWidth - sheet.inset + EPSILON ||
      rect.y + rect.height > sheet.pageHeight - sheet.inset + EPSILON,
  );
  if (crosses) throw new Error("count layout: the card crosses the margin");

  return {
    page: { width: sheet.pageWidth, height: sheet.pageHeight },
    band: { y: sheet.inset, height: sheet.bandHeight },
    ...task,
  };
}
