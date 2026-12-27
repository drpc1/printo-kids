import { iconBounds } from "../odd-one-out/icon-bounds.ts";
import { iconById } from "../odd-one-out/icons.ts";
import type { CountLevel, CountLevelId, CountSize } from "./levels.ts";
import { keepsGap, type CountSpot } from "./placement.ts";

export type { CountSpot } from "./placement.ts";

/** The three numbers to circle, rising. */
export type CountChoices = readonly [number, number, number];

/** One kind of picture: a row, or one answer under the mixed field. All its pictures are the same icon and size. */
export interface CountGroup {
  iconId: string;
  /** The answer: how many pictures of this kind lie in the field. */
  count: number;
  /** One spot per picture, relative to the field of the row or to the shared field. */
  spots: readonly CountSpot[];
  /** Always set on row levels (whatever the answer mode), null on the mixed ones. */
  choices: CountChoices | null;
}

export interface CountCard {
  levelId: CountLevelId;
  /** In the order of the rows, or of the answers under the field. */
  groups: readonly CountGroup[];
}

/** Width and height of an icon whose longer side is `side`; null for an unknown icon. */
export function iconSize(iconId: string, side: number): CountSize | null {
  const icon = iconById(iconId);
  if (icon === undefined) return null;
  const bounds = iconBounds(icon);
  const width = bounds.x1 - bounds.x0;
  const height = bounds.y1 - bounds.y0;
  const scale = side / Math.max(width, height);
  return { width: width * scale, height: height * scale };
}

/** What makes two cards the same card: the icons, the numbers and where the pictures lie (to 0.1 mm). */
export function countCardKey(card: CountCard): string {
  const groups = card.groups.map((group) => {
    const spots = group.spots.map((spot) => `${spot.x.toFixed(1)},${spot.y.toFixed(1)}`).join(";");
    return `${group.iconId}=${group.count}@${spots}`;
  });
  return `${card.levelId}|${groups.join("|")}`;
}

type Box = CountSpot & CountSize;

function boxesOf(group: CountGroup, level: CountLevel): Box[] {
  const size = iconSize(group.iconId, level.iconMm);
  return size === null ? [] : group.spots.map((spot) => ({ ...spot, ...size }));
}

function outside(box: Box, field: CountSize): boolean {
  const slack = 1e-9;
  return (
    box.x < -slack ||
    box.y < -slack ||
    box.x + box.width > field.width + slack ||
    box.y + box.height > field.height + slack
  );
}

function crowded(boxes: readonly Box[], gap: number): boolean {
  return boxes.some((box, index) => boxes.slice(index + 1).some((other) => !keepsGap(box, other, gap)));
}

function choiceProblems(card: CountCard, level: CountLevel): string[] {
  if (level.mixed) {
    return card.groups.some((group) => group.choices !== null) ? ["choices-unexpected"] : [];
  }
  const problems: string[] = [];
  if (card.groups.some((group) => group.choices === null)) problems.push("choices-missing");
  const present = card.groups.flatMap((group) =>
    group.choices === null ? [] : [{ count: group.count, choices: group.choices }],
  );
  const consecutive = ({ choices: [first, second, third] }: { choices: CountChoices }) =>
    second === first + 1 && third === second + 1 && first >= 1 && third <= level.max;
  if (!present.every(consecutive)) problems.push("choices-invalid");
  const places = present.map(({ count, choices }) => choices.indexOf(count));
  if (places.includes(-1)) problems.push("choices-without-answer");
  else if (places.length > 1 && new Set(places).size === 1) problems.push("choices-same-place");
  return problems;
}

/** Codes of the rules the card breaks; empty for a legal card. */
export function countCardProblems(card: CountCard, level: CountLevel): string[] {
  const problems: string[] = [];
  const { groups } = card;
  if (card.levelId !== level.id) problems.push("settings-mismatch");
  if (groups.length !== level.kinds) problems.push("wrong-group-count");
  if (groups.some(({ count }) => !Number.isInteger(count) || count < level.min || count > level.max)) {
    problems.push("count-out-of-range");
  }
  if (new Set(groups.map((group) => group.count)).size !== groups.length) problems.push("duplicate-count");

  const icons = groups.map((group) => iconById(group.iconId));
  if (icons.includes(undefined)) problems.push("unknown-icon");
  if (new Set(groups.map((group) => group.iconId)).size !== groups.length) problems.push("duplicate-icon");
  const categories = icons.flatMap((icon) => (icon === undefined ? [] : [icon.category]));
  if (level.mixed && new Set(categories).size !== categories.length) problems.push("duplicate-category");

  if (groups.some((group) => group.spots.length !== group.count)) problems.push("wrong-spot-count");
  // Every row has its own field; the mixed levels share one, so pictures of different kinds must keep the gap too.
  const boxes = groups.map((group) => boxesOf(group, level));
  const fields = level.mixed ? [boxes.flat()] : boxes;
  if (fields.some((field) => field.some((box) => outside(box, level.field)))) problems.push("outside-field");
  if (fields.some((field) => crowded(field, level.gapMm))) problems.push("too-close");

  return [...problems, ...choiceProblems(card, level)];
}
