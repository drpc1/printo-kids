// Where a maze that is not made of squares (US-59) stands on the A4 sheet, and the lines the sheet draws, in page
// millimetres. The grid itself knows nothing about the page (cell-grid.ts).
import { placeLabel, type SheetAnchor, type SheetPage, type SheetRect } from "../sheet/layout.ts";
import { estimatedTextWidth } from "../sheet/speech.ts";
import { cellGrid, type CellGrid, type CubeFace, type GridPoint, type SideLine } from "./cell-grid.ts";
import { levelById, type LevelId } from "./levels.ts";
import type { ShapedMaze } from "./shaped.ts";
import type { GridShapeId } from "./shapes.ts";
import { MAZE_SHEET } from "./sheet.ts";

const WALL_WIDTH = 0.65;
/** On the small cubes a thin wall gets lost among the edges of the shades. */
const CUBES_WALL_WIDTH = 1.3;
/** The alleys of Poziom 6 are too narrow for the thick wall. */
const CUBES_WALL_WIDTH_LAST_LEVEL = 0.9;
/** White space between a wall and the box of a caption. */
const LABEL_GAP = 2;
/** White space around "Meta" in the middle of the circle. */
const CENTRE_LABEL_GAP = 1;

export interface ShapedSheetInput {
  card: Readonly<ShapedMaze>;
  characterSelected: boolean;
  /** The captions of the start and the finish in the language of the page. */
  startText: string;
  finishText: string;
}

export interface ShapedLabel extends SheetAnchor {
  /** Font size. The box of the caption spans y ± size / 2. */
  size: number;
}

export interface ShapedSheetLayout {
  page: SheetPage;
  /** Where the zero point of the grid lies on the page, and how many page millimetres one of its millimetres takes. */
  grid: GridPoint & { scale: number };
  wallWidth: number;
  mark: SheetRect | null;
  start: ShapedLabel | null;
  meta: ShapedLabel;
}

/**
 * The block of the character, the maze and "Meta" stands in the middle of the page: the white band above it equals the
 * band below it. The place of the character counts also when none is picked, so the maze does not move with the choice.
 */
export function layoutShapedSheet({
  card,
  characterSelected,
  startText,
  finishText,
}: ShapedSheetInput): ShapedSheetLayout {
  const { pageWidth, pageHeight, inset, markSize, labelSize } = MAZE_SHEET;
  const grid = cellGrid(card.level, card.shape);
  const { outline } = grid;
  const wallWidth = wallWidthOf(card.level, card.shape);
  const half = wallWidth / 2;
  // A grid as wide as the field shrinks by the thickness of a wall, so the ink too stays out of the page margin.
  const scale = Math.min(1, (pageWidth - 2 * inset - wallWidth) / (outline.right - outline.left));

  // Heights measured from the zero point of the grid, in page millimetres.
  const startTop = scale * Math.min(...openingHeights(grid, grid.start.sides)) - half;
  const mazeTop = scale * outline.top - half;
  const mazeBottom = scale * outline.bottom + half;
  const finishSides = grid.finishes.find((finish) => finish.cell === card.exit)?.sides ?? [];
  const finishInside = finishSides.length === 0;
  const metaMiddle = finishInside
    ? scale * grid.cells[card.exit].centre.y
    : scale * Math.max(...openingHeights(grid, finishSides)) + half + LABEL_GAP + labelSize / 2;
  // The lobes of the heart can reach higher than the character in its notch.
  const blockTop = Math.min(startTop - markSize, mazeTop);
  const blockBottom = Math.max(metaMiddle + labelSize / 2, mazeBottom);

  const x = pageWidth / 2 - (scale * (outline.left + outline.right)) / 2;
  const y = (pageHeight - blockTop - blockBottom) / 2;
  const startX = x + scale * grid.cells[card.entrance].centre.x;
  const finishX = x + scale * grid.cells[card.exit].centre.x;
  const caption = (text: string, centre: number, middle: number): ShapedLabel => ({
    ...placeLabel(text, centre, middle, labelSize, inset, pageWidth - inset),
    size: labelSize,
  });

  return {
    page: { width: pageWidth, height: pageHeight },
    grid: { x, y, scale },
    wallWidth,
    mark: characterSelected
      ? { x: startX - markSize / 2, y: y + startTop - markSize, width: markSize, height: markSize }
      : null,
    start: characterSelected ? null : caption(startText, startX, y + startTop - LABEL_GAP - labelSize / 2),
    meta: finishInside
      ? {
          x: finishX,
          y: y + metaMiddle,
          text: finishText,
          textAnchor: "middle",
          size: centreLabelSize(finishText, scale * centreRadius(grid, card.exit) - half - CENTRE_LABEL_GAP),
        }
      : caption(finishText, finishX, y + metaMiddle),
  };
}

/** The closed sides of the card. */
export function wallLines(card: Readonly<ShapedMaze>, layout: ShapedSheetLayout): SideLine[] {
  const open = new Set(card.open);
  return cellGrid(card.level, card.shape)
    .sides.filter((_, side) => !open.has(side))
    .map(({ line }) => {
      const from = onPage(line.from, layout);
      const to = onPage(line.to, layout);
      return line.kind === "arc"
        ? { kind: "arc", from, to, radius: line.radius * layout.grid.scale }
        : { kind: "line", from, to };
    });
}

/** The corners of the cells on one face of the cubes; none in a shape without cubes. */
export function faceCells(card: Readonly<ShapedMaze>, layout: ShapedSheetLayout, face: CubeFace): GridPoint[][] {
  const grid = cellGrid(card.level, card.shape);
  return grid.cells
    .filter((cell) => cell.face === face)
    .map(({ centre, sides }) =>
      // In a rhombus the middles of two sides and the centre give the corner between those sides.
      sides.map((side, index) => {
        const a = grid.sides[side].middle;
        const b = grid.sides[sides[(index + 1) % sides.length]].middle;
        return onPage({ x: a.x + b.x - centre.x, y: a.y + b.y - centre.y }, layout);
      }),
    );
}

function wallWidthOf(levelId: LevelId, shape: GridShapeId): number {
  if (shape !== "szesciany") {
    return WALL_WIDTH;
  }
  return levelById(levelId).name === 6 ? CUBES_WALL_WIDTH_LAST_LEVEL : CUBES_WALL_WIDTH;
}

/** The middle counts too: the arc over the start of the circle is higher there than at its ends. */
function openingHeights(grid: CellGrid, sides: readonly number[]): number[] {
  return sides.flatMap((side) => {
    const { line, middle } = grid.sides[side];
    return [line.from.y, middle.y, line.to.y];
  });
}

function centreRadius(grid: CellGrid, cell: number): number {
  const { centre, sides } = grid.cells[cell];
  const { middle } = grid.sides[sides[0]];
  return Math.hypot(middle.x - centre.x, middle.y - centre.y);
}

/** The usual size, or the largest 0.1 mm step at which the box of the caption fits in the circle. */
function centreLabelSize(text: string, radius: number): number {
  const halfDiagonal = Math.hypot(estimatedTextWidth(text, 1), 1) / 2;
  return Math.min(MAZE_SHEET.labelSize, Math.floor((radius / halfDiagonal) * 10) / 10);
}

function onPage(point: GridPoint, { grid }: ShapedSheetLayout): GridPoint {
  return { x: grid.x + grid.scale * point.x, y: grid.y + grid.scale * point.y };
}
