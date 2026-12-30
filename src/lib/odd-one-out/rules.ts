import { SUDOKU_SHAPES, type SudokuShapeId } from "../sudoku/shapes.ts";
import { iconById } from "./icons.ts";
import { pictureCategoryOf } from "../drawings/categories.ts";
import { MIN_PICTURE_SHADOW_DIFFERENCE, pictureShadowDifference } from "./pictures.ts";
import { rulesFor, type OddOneOutLevel, type OddOneOutLevelId, type OddRule } from "./levels.ts";

export type { OddRule } from "./levels.ts";

/** The crayons of the card: the `--symmetry-*` tokens that stay clear of the black outline in print (no gray, no black). */
export type OddCrayon = "red" | "blue" | "green" | "orange" | "purple" | "yellow" | "brown";

/**
 * The shapes a shape, size, count or color row draws: the nine of the sudoku card. Colors never depend on the shape here
 * (a crayon is its own feature), so every shape takes every crayon.
 */
export const ODD_SHAPES: readonly SudokuShapeId[] = SUDOKU_SHAPES;

/** Pairs a child may take for one shape: a diamond is a tilted square, so a row never holds both. */
export const CONFUSABLE_SHAPES: readonly (readonly [SudokuShapeId, SudokuShapeId])[] = [["square", "diamond"]];

export const ODD_CRAYONS: readonly OddCrayon[] = ["red", "blue", "green", "orange", "purple", "yellow", "brown"];

/** Smallest and largest group of one picture. */
export const MIN_COUNT = 1;
export const MAX_COUNT = 6;

export interface OddItem {
  /** Null for an icon. */
  shape: SudokuShapeId | null;
  /** Id of the icon (`icons.ts`), null for a shape. Shown by its drawing, like a picture. */
  icon: string | null;
  /**
   * Id of a picture of the shadows catalog (`pictures.ts`), only in a category row; null or missing for a shape or an
   * icon. Shown in color with colors on, as a black shadow without.
   */
  picture?: string | null;
  size: "big" | "small";
  /** Shapes in the group, 1 to 6. An icon is always 1. */
  count: number;
  /** Null without colors, and always null for an icon or a picture (a drawing has its own colors). */
  crayon: OddCrayon | null;
}

export interface OddRow {
  rule: OddRule;
  items: readonly OddItem[];
  /** Index of the picture that breaks the rule. */
  answer: number;
}

export interface OddOneOutCard {
  levelId: OddOneOutLevelId;
  colors: boolean;
  rows: readonly OddRow[];
  /** Names all rows; two cards with one key show the same thing. */
  key: string;
}

/** The value of one feature of a picture, as text. Pictures with the same text look the same in that feature. */
export function itemFeature(item: OddItem, feature: OddRule): string {
  switch (feature) {
    case "shape":
      if (item.picture != null) {
        return `picture:${item.picture}`;
      }
      return item.icon === null ? (item.shape ?? "none") : `icon:${item.icon}`;
    case "size":
      return item.size;
    case "count":
      return String(item.count);
    case "color":
      return item.crayon ?? "none";
    case "category":
      if (item.picture != null) {
        return `picture:${pictureCategoryOf(item.picture) ?? "unknown"}`;
      }
      return item.icon === null ? "shape" : (iconById(item.icon)?.category ?? "unknown");
  }
}

const FEATURES: readonly OddRule[] = ["shape", "size", "count", "color", "category"];

/** Indexes of the pictures whose value of `feature` shows in the row exactly once. */
export function loners(items: readonly OddItem[], feature: OddRule): number[] {
  const values = items.map((item) => itemFeature(item, feature));
  return values.flatMap((value, index) => (values.filter((other) => other === value).length === 1 ? [index] : []));
}

const itemKey = (item: OddItem): string =>
  [item.shape ?? "", item.icon ?? "", item.picture ?? "", item.size, item.count, item.crayon ?? ""].join(",");

/** A row as shown, in order. */
export function rowKey(row: OddRow): string {
  return `${row.rule}:${row.items.map(itemKey).join("|")}`;
}

/** A row without regard to the order of its pictures: the same pictures shuffled count as the same row. */
export function rowContentKey(row: OddRow): string {
  return `${row.rule}:${row.items.map(itemKey).sort().join("|")}`;
}

/** The drawing that shows an icon or a picture; undefined for a shape, an unknown icon or a picture outside the rule. */
export function itemDrawing(item: OddItem): string | undefined {
  if (item.picture != null) {
    return pictureCategoryOf(item.picture) === undefined ? undefined : item.picture;
  }
  return item.icon === null ? undefined : iconById(item.icon)?.drawing;
}

/** True when two of the pictures have shadows closer than the bar of the rule: black, they would read as one. */
function hasSimilarShadows(ids: readonly string[]): boolean {
  return ids.some((left, index) =>
    ids.slice(index + 1).some((right) => pictureShadowDifference(left, right) < MIN_PICTURE_SHADOW_DIFFERENCE),
  );
}

export type OddRowProblem =
  | "ambiguous-row"
  | "answer"
  | "item-kind"
  | "count-range"
  | "crayon-without-colors"
  | "crayon-missing"
  | "category-row"
  | "mixed-sources"
  | "similar-shadows"
  | "confusable-shapes";

export type OddCardProblem =
  | OddRowProblem
  | "settings"
  | "row-count"
  | "row-size"
  | "rule-not-in-level"
  | "missing-rule"
  | "adjacent-rule"
  | "duplicate-row";

/**
 * A row is clear when the feature of its rule has exactly one picture whose value shows once (the answer) and no other
 * feature has such a picture. Shape is not checked in a category row: every icon is a different picture.
 */
export function oddOneOutRowProblems(row: OddRow, colors: boolean): readonly OddRowProblem[] {
  const problems = new Set<OddRowProblem>();
  const { items } = row;

  const own = loners(items, row.rule);
  if (own.length !== 1) {
    problems.add("ambiguous-row");
  } else if (row.answer !== own[0]) {
    problems.add("answer");
  }
  for (const feature of FEATURES) {
    if (feature === row.rule || (feature === "shape" && row.rule === "category")) {
      continue;
    }
    if (loners(items, feature).length > 0) {
      problems.add("ambiguous-row");
    }
  }

  const shapesInRow = new Set(items.map((item) => item.shape));
  if (CONFUSABLE_SHAPES.some(([left, right]) => shapesInRow.has(left) && shapesInRow.has(right))) {
    problems.add("confusable-shapes");
  }

  for (const item of items) {
    if (item.count < MIN_COUNT || item.count > MAX_COUNT || !Number.isInteger(item.count)) {
      problems.add("count-range");
    }
    // An item is a shape, an icon or a picture of the catalog: exactly one. An icon and a picture are one item, not a group.
    const isIcon = item.icon !== null;
    const isPicture = item.picture != null;
    if ([item.shape !== null, isIcon, isPicture].filter(Boolean).length !== 1) {
      problems.add("item-kind");
    }
    if (isIcon && (item.count !== 1 || iconById(item.icon ?? "") === undefined)) {
      problems.add("item-kind");
    }
    if (isPicture && (item.count !== 1 || pictureCategoryOf(item.picture ?? "") === undefined)) {
      problems.add("item-kind");
    }
    if (!colors && item.crayon !== null) {
      problems.add("crayon-without-colors");
    }
    if (colors && item.icon === null && item.picture == null && item.crayon === null) {
      problems.add("crayon-missing");
    }
    if ((item.icon !== null || item.picture != null) && item.crayon !== null) {
      problems.add("item-kind");
    }
  }

  if (row.rule === "category") {
    // n - 1 different icons of one category and one icon of another.
    const categories = items.map((item) => itemFeature(item, "category"));
    const counts = [...new Set(categories)].map((name) => categories.filter((other) => other === name).length);
    const pictures = items.filter((item) => item.picture != null);
    const icons = items.filter((item) => item.icon !== null);
    const distinct = new Set(items.map((item) => item.icon ?? item.picture)).size === items.length;
    const shapes = pictures.length + icons.length !== items.length;
    if (pictures.length > 0 && icons.length > 0) {
      problems.add("mixed-sources");
    }
    const drawings = items.map(itemDrawing).filter((id) => id !== undefined);
    if (drawings.length === items.length && hasSimilarShadows(drawings)) {
      problems.add("similar-shadows");
    }
    if (shapes || !distinct || counts.length !== 2 || !counts.includes(1) || !counts.includes(items.length - 1)) {
      problems.add("category-row");
    }
  } else if (items.some((item) => item.icon !== null || item.picture != null)) {
    problems.add("item-kind");
  }

  return [...problems];
}

export function oddOneOutCardProblems(
  card: OddOneOutCard,
  level: OddOneOutLevel,
  colors: boolean,
): readonly OddCardProblem[] {
  const problems = new Set<OddCardProblem>();
  const allowed = rulesFor(level, colors);

  if (card.levelId !== level.id || card.colors !== colors) {
    problems.add("settings");
  }
  if (card.rows.length !== level.rowCount) {
    problems.add("row-count");
  }
  for (const row of card.rows) {
    if (row.items.length !== level.itemCount) {
      problems.add("row-size");
    }
    if (!allowed.includes(row.rule)) {
      problems.add("rule-not-in-level");
    }
    for (const problem of oddOneOutRowProblems(row, colors)) {
      problems.add(problem);
    }
  }
  // Every rule of the level shows at least once, and no two neighbours share a rule.
  if (allowed.some((rule) => !card.rows.some((row) => row.rule === rule))) {
    problems.add("missing-rule");
  }
  if (card.rows.some((row, index) => index > 0 && row.rule === card.rows[index - 1].rule)) {
    problems.add("adjacent-rule");
  }
  if (new Set(card.rows.map(rowContentKey)).size !== card.rows.length) {
    problems.add("duplicate-row");
  }

  return [...problems];
}
