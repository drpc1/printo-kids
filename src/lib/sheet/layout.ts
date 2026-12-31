import { estimatedTextWidth } from "./speech.ts";

/**
 * A caption centred on its column with less room than this to the page margin stands flush with the edge of the maze
 * instead (decision 2026-12-24, S-72). Not 0: the estimate is a little short of the real width of "Meta".
 */
const LABEL_RESERVE = 3;

export interface SheetPage {
  width: number;
  height: number;
}

export interface SheetRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** A caption: `x` is its middle, or its first or last letter when it stands flush with the left or right wall. */
export interface SheetAnchor {
  x: number;
  y: number;
  text: string;
  textAnchor: "start" | "middle" | "end";
}

export interface SheetLayoutInput {
  pageWidth: number;
  pageHeight: number;
  inset: number;
  columns: number;
  rows: number;
  entranceColumn: number;
  exitColumn: number;
  markSize: number;
  characterSelected: boolean;
  levelShowsCharacter: boolean;
  /** Label font size in page units. The label box spans meta.y ± labelHeight / 2; the letters end a little inside it. */
  labelHeight: number;
  /** The captions of the start and the finish in the language of the page. */
  startText: string;
  finishText: string;
}

export interface SheetLayout {
  page: SheetPage;
  maze: SheetRect;
  meta: SheetAnchor;
  start: SheetAnchor | null;
  mark: SheetRect | null;
}

/** A caption under or over the middle of its column, or flush with the outer wall when the margin is too close. */
export function placeLabel(
  text: string,
  center: number,
  y: number,
  size: number,
  left: number,
  right: number,
): SheetAnchor {
  const half = estimatedTextWidth(text, size) / 2;
  if (center - half - left < LABEL_RESERVE) {
    return { x: left, y, text, textAnchor: "start" };
  }
  if (right - center - half < LABEL_RESERVE) {
    return { x: right, y, text, textAnchor: "end" };
  }
  return { x: center, y, text, textAnchor: "middle" };
}

export function layoutSheet(input: SheetLayoutInput): SheetLayout {
  const {
    pageWidth,
    pageHeight,
    inset,
    columns,
    rows,
    entranceColumn,
    exitColumn,
    markSize,
    characterSelected,
    levelShowsCharacter,
    labelHeight,
    startText,
    finishText,
  } = input;
  const cellSize = (pageWidth - inset * 2) / columns;
  const innerHeight = pageHeight - inset * 2;
  const gridHeight = rows * cellSize;
  const labelBand = (innerHeight - gridHeight) / 2;
  const centeredOriginY = inset + labelBand;
  const centeredMetaY = centeredOriginY + gridHeight + labelBand / 2;
  // On a level that shows a character the whole block moves down by the same shift, so the white
  // band above the character mark equals the white band below "Meta". The shift ignores whether a
  // character is picked, so the grid stays put when the parent switches to "Start".
  // It assumes a band of at least about 11 above the grid, as on today's level grids: a taller grid would push the
  // walls into the bottom inset, and the "stays inside the page margins" test would fail for it.
  const shift = levelShowsCharacter
    ? (pageHeight - centeredMetaY - labelHeight / 2 - centeredOriginY + markSize) / 2
    : 0;
  const originX = inset;
  const originY = centeredOriginY + shift;
  const labelX = originX + (entranceColumn + 0.5) * cellSize;
  const metaX = originX + (exitColumn + 0.5) * cellSize;
  const startY = inset + labelBand / 2 + shift;
  const metaY = centeredMetaY + shift;
  const page = { width: pageWidth, height: pageHeight };
  const maze = { x: originX, y: originY, width: pageWidth - inset * 2, height: gridHeight };
  const mazeRight = pageWidth - inset;
  const meta = placeLabel(finishText, metaX, metaY, labelHeight, originX, mazeRight);

  if (characterSelected && levelShowsCharacter) {
    return {
      page,
      maze,
      meta,
      start: null,
      mark: {
        // A corner entrance can center the mark left of the maze (column 0 of a 27-column grid
        // lands at -40/27 mm). Keep the left edge on the maze so that value cannot return.
        x: Math.max(labelX - markSize / 2, maze.x),
        y: originY - markSize,
        width: markSize,
        height: markSize,
      },
    };
  }

  return {
    page,
    maze,
    meta,
    start: placeLabel(startText, labelX, startY, labelHeight, originX, mazeRight),
    mark: null,
  };
}
