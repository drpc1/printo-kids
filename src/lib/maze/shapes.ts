// The shapes of the maze card (US-59): one list of ready shapes, not a cell kind and an outline chosen apart.
import type { PlainMessageKey } from "../../i18n/t.ts";
import { levelById, type LevelId } from "./levels.ts";

export type MazeShapeId = "kwadraty" | "plaster" | "kolo" | "serce" | "szesciany" | "duzyszescian";

/** The shapes drawn on a cell grid (cell-grid.ts). The squares keep their own code in generate.ts. */
export type GridShapeId = Exclude<MazeShapeId, "kwadraty">;

export interface MazeShape {
  id: MazeShapeId;
  labelKey: PlainMessageKey;
  /** Half a sentence about what the shape looks like. */
  descriptionKey: PlainMessageKey;
  /** Not offered on Poziom 1: with alleys that wide the route would be only a few cells long. */
  fromSecondLevel: boolean;
}

export const DEFAULT_MAZE_SHAPE_ID = "kwadraty";

export const MAZE_SHAPES: readonly MazeShape[] = [
  {
    id: "kwadraty",
    labelKey: "mazeShape.kwadraty.label",
    descriptionKey: "mazeShape.kwadraty.description",
    fromSecondLevel: false,
  },
  {
    id: "plaster",
    labelKey: "mazeShape.plaster.label",
    descriptionKey: "mazeShape.plaster.description",
    fromSecondLevel: false,
  },
  {
    id: "kolo",
    labelKey: "mazeShape.kolo.label",
    descriptionKey: "mazeShape.kolo.description",
    fromSecondLevel: true,
  },
  {
    id: "serce",
    labelKey: "mazeShape.serce.label",
    descriptionKey: "mazeShape.serce.description",
    fromSecondLevel: true,
  },
  {
    id: "szesciany",
    labelKey: "mazeShape.szesciany.label",
    descriptionKey: "mazeShape.szesciany.description",
    fromSecondLevel: true,
  },
  {
    id: "duzyszescian",
    labelKey: "mazeShape.duzyszescian.label",
    descriptionKey: "mazeShape.duzyszescian.description",
    fromSecondLevel: true,
  },
];

/** The shapes the parent can choose on this level, in the order of the list. */
export function mazeShapesOf(levelId: LevelId): readonly MazeShape[] {
  const firstLevel = levelById(levelId).name === 1;
  return MAZE_SHAPES.filter((shape) => !(firstLevel && shape.fromSecondLevel));
}

/**
 * The shape the card is drawn in. A remembered shape the level does not offer stays in the settings, so it comes back
 * with the next level; until then the card and the bar use the squares.
 */
export function effectiveMazeShape(levelId: LevelId, shape: MazeShapeId): MazeShapeId {
  return mazeShapesOf(levelId).some((offered) => offered.id === shape) ? shape : DEFAULT_MAZE_SHAPE_ID;
}
