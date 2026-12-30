import { pick, shuffle } from "../sequence/random.ts";
import { ICON_CATEGORIES, iconsOfCategory } from "./icons.ts";
import { PICTURE_CATEGORIES, picturesOfCategory } from "../drawings/categories.ts";
import { MIN_PICTURE_SHADOW_DIFFERENCE, pictureShadowDifference } from "./pictures.ts";
import { rulesFor, type OddOneOutLevel, type OddRule } from "./levels.ts";
import {
  loners,
  MAX_COUNT,
  MIN_COUNT,
  ODD_CRAYONS,
  ODD_SHAPES,
  oddOneOutCardProblems,
  oddOneOutRowProblems,
  rowContentKey,
  rowKey,
  type OddCrayon,
  type OddItem,
  type OddOneOutCard,
  type OddRow,
} from "./rules.ts";

export type { OddItem, OddOneOutCard, OddRow } from "./rules.ts";

export const MAX_ATTEMPTS = 50;
const MAX_ROW_ATTEMPTS = 50;
const MAX_DISTINCT_ROW_ATTEMPTS = 20;

type Size = OddItem["size"];
const SIZES: readonly Size[] = ["big", "small"];

/** `n` values in random order, each of them at least twice (pairs; an odd `n` gets one group of three). */
function inPairs<T>(random: () => number, values: readonly T[], n: number): T[] {
  const chosen = shuffle(random, [...values]).slice(0, Math.floor(n / 2));
  return shuffle(
    random,
    Array.from({ length: n }, (_, index) => chosen[Math.min(Math.floor(index / 2), chosen.length - 1)]),
  );
}

function plainItem(): OddItem {
  return { shape: "circle", icon: null, size: "big", count: 1, crayon: null };
}

/** One thing of a category: its id in its source, and the drawing that shows it. */
interface Entry {
  id: string;
  drawing: string;
}

const pictureEntries = (category: (typeof PICTURE_CATEGORIES)[number]): Entry[] =>
  picturesOfCategory(category.id).map(({ id }) => ({ id, drawing: id }));

/**
 * `count` entries in random order whose shadows all differ from each other and from `chosen` by the bar of the rule,
 * or null when there are not that many.
 */
function distinctEntries(
  random: () => number,
  entries: readonly Entry[],
  count: number,
  chosen: readonly Entry[],
): Entry[] | null {
  const taken: Entry[] = [];
  for (const entry of shuffle(random, [...entries])) {
    const apart = [...chosen, ...taken].every(
      (other) => pictureShadowDifference(entry.drawing, other.drawing) >= MIN_PICTURE_SHADOW_DIFFERENCE,
    );
    if (apart) {
      taken.push(entry);
      if (taken.length === count) {
        return taken;
      }
    }
  }
  return null;
}

/** A category row: n - 1 things of one category, one of another. */
function categoryRow(random: () => number, level: OddOneOutLevel, odd: number): OddItem[] | null {
  // The row is all icons or all pictures, never both: the two sources have different categories, and a cat among the
  // icons belongs elsewhere than a cat among the pictures.
  const source = random() < 0.5 ? "picture" : "icon";
  const [major, minor] =
    source === "picture"
      ? shuffle(random, [...PICTURE_CATEGORIES]).map(pictureEntries)
      : shuffle(random, [...ICON_CATEGORIES]).map(iconsOfCategory);
  const many = distinctEntries(random, major, level.itemCount - 1, []);
  const one = many === null ? null : distinctEntries(random, minor, 1, many);
  if (many === null || one === null) {
    return null;
  }
  let next = 0;
  // A drawing has its own colors (black without colors), so size is the only feature that can vary in pairs.
  const sizes = level.distractors > 0 ? inPairs(random, SIZES, level.itemCount) : null;
  return Array.from({ length: level.itemCount }, (_, index) => {
    const { id } = index === odd ? one[0] : many[next++];
    const look = { shape: null, size: sizes === null ? "big" : sizes[index], count: 1, crayon: null } as const;
    return source === "picture" ? { ...look, icon: null, picture: id } : { ...look, icon: id };
  });
}

function shapeRow(random: () => number, level: OddOneOutLevel, rule: OddRule, colors: boolean, odd: number): OddItem[] {
  const n = level.itemCount;
  const [common, other] = shuffle(random, [...ODD_SHAPES]);
  const crayon: OddCrayon | null = colors ? ODD_CRAYONS[pick(random, ODD_CRAYONS.length)] : null;
  let items: OddItem[] = Array.from({ length: n }, () => ({ ...plainItem(), shape: common, crayon }));

  if (rule === "shape") {
    items[odd] = { ...items[odd], shape: other };
  } else if (rule === "size") {
    const majority: Size = random() < 0.7 ? "big" : "small";
    const minority: Size = majority === "big" ? "small" : "big";
    items = items.map((item, index) => ({ ...item, size: index === odd ? minority : majority }));
  } else if (rule === "count") {
    const group = level.counts[pick(random, level.counts.length)];
    const neighbours = [group - 1, group + 1].filter((value) => value >= MIN_COUNT && value <= MAX_COUNT);
    const differing = neighbours[pick(random, neighbours.length)];
    items = items.map((item, index) => ({ ...item, count: index === odd ? differing : group }));
  } else if (rule === "color") {
    const [majority, minority] = shuffle(random, [...ODD_CRAYONS]);
    items = items.map((item, index) => ({ ...item, crayon: index === odd ? minority : majority }));
  }

  // Distractors: other features that vary in pairs. The count is never one. Color goes first, as it is the easiest to
  // see past. Fewer than the level allows is fine when fewer features are free.
  const free = shuffle(
    random,
    (["color", "shape", "size"] as const).filter((feature) => feature !== rule && (feature !== "color" || colors)),
  ).sort((left, right) => Number(right === "color") - Number(left === "color"));
  for (const feature of free.slice(0, level.distractors)) {
    if (feature === "color") {
      const spread = inPairs(random, ODD_CRAYONS, n);
      items = items.map((item, index) => ({ ...item, crayon: spread[index] }));
    } else if (feature === "shape") {
      const spread = inPairs(random, ODD_SHAPES, n);
      items = items.map((item, index) => ({ ...item, shape: spread[index] }));
    } else {
      const spread = inPairs(random, SIZES, n);
      items = items.map((item, index) => ({ ...item, size: spread[index] }));
    }
  }
  return items;
}

/** One row for `rule` that passes the row rules, or null when the attempts run out. */
function drawRow(random: () => number, level: OddOneOutLevel, rule: OddRule, colors: boolean): OddRow | null {
  for (let attempt = 0; attempt < MAX_ROW_ATTEMPTS; attempt += 1) {
    const odd = pick(random, level.itemCount);
    const items = rule === "category" ? categoryRow(random, level, odd) : shapeRow(random, level, rule, colors, odd);
    if (items === null) {
      continue;
    }
    const row: OddRow = { rule, items, answer: odd };
    if (loners(items, rule)[0] === odd && oddOneOutRowProblems(row, colors).length === 0) {
      return row;
    }
  }
  return null;
}

/** Every rule of the level at least once, the rest at random, and no rule twice in a row. */
function drawRules(random: () => number, level: OddOneOutLevel, colors: boolean): OddRule[] | null {
  const rules = rulesFor(level, colors);
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const list = shuffle(random, [
      ...rules,
      ...Array.from({ length: level.rowCount - rules.length }, () => rules[pick(random, rules.length)]),
    ]);
    if (list.every((rule, index) => index === 0 || rule !== list[index - 1])) {
      return list;
    }
  }
  return null;
}

function drawOddOneOutCard(random: () => number, level: OddOneOutLevel, colors: boolean): OddOneOutCard | null {
  const rules = drawRules(random, level, colors);
  if (rules === null) {
    return null;
  }
  const rows: OddRow[] = [];
  const seen = new Set<string>();
  for (const rule of rules) {
    let row: OddRow | null = null;
    for (let attempt = 0; attempt < MAX_DISTINCT_ROW_ATTEMPTS && row === null; attempt += 1) {
      const drawn = drawRow(random, level, rule, colors);
      if (drawn !== null && !seen.has(rowContentKey(drawn))) {
        row = drawn;
      }
    }
    if (row === null) {
      return null;
    }
    seen.add(rowContentKey(row));
    rows.push(row);
  }
  return { levelId: level.id, colors, rows, key: rows.map(rowKey).join(";") };
}

/**
 * Draws a card for the level, or null when no card that keeps every rule (see `oddOneOutCardProblems`) turned up within
 * the attempts. A card never repeats `previousKey`.
 */
export function generateOddOneOutCard(
  random: () => number,
  previousKey: string | null,
  level: OddOneOutLevel,
  colors: boolean,
): OddOneOutCard | null {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    const card = drawOddOneOutCard(random, level, colors);
    if (card !== null && card.key !== previousKey && oddOneOutCardProblems(card, level, colors).length === 0) {
      return card;
    }
  }
  return null;
}
