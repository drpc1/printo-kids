import { ICON_CATEGORIES, ICONS, iconsOfCategory, type Icon } from "../odd-one-out/icons.ts";
import { pick, shuffle } from "../sequence/random.ts";
import { countCardKey, iconSize, type CountCard, type CountChoices, type CountGroup } from "./card.ts";
import type { CountLevel, CountSize } from "./levels.ts";
import { placeSpots } from "./placement.ts";

export type { CountCard, CountGroup } from "./card.ts";

export const MAX_ATTEMPTS = 50;

/** One icon per kind, never twice; on the mixed levels each from another category, so no two look alike. */
function drawIcons(random: () => number, level: CountLevel): Icon[] {
  if (!level.mixed) return shuffle(random, [...ICONS]).slice(0, level.kinds);
  return shuffle(random, [...ICON_CATEGORIES])
    .slice(0, level.kinds)
    .map((category) => {
      const icons = iconsOfCategory(category);
      return icons[pick(random, icons.length)];
    });
}

function sizeOf(icon: Icon, level: CountLevel): CountSize {
  const size = iconSize(icon.id, level.iconMm);
  if (size === null) throw new Error(`count: unknown icon ${icon.id}`);
  return size;
}

/** Three consecutive numbers from 1 to the level's largest, the answer among them at a random place. */
function drawChoices(random: () => number, level: CountLevel, count: number): CountChoices {
  const lowest = Math.max(1, count - 2);
  const highest = Math.min(count, level.max - 2);
  const first = lowest + pick(random, highest - lowest + 1);
  return [first, first + 1, first + 2];
}

/** The choices of all rows, drawn again while the answer stands at the same place in every row. */
function drawAllChoices(random: () => number, level: CountLevel, counts: readonly number[]): CountChoices[] {
  for (;;) {
    const all = counts.map((count) => drawChoices(random, level, count));
    if (new Set(all.map((choices, index) => choices.indexOf(counts[index]))).size > 1) return all;
  }
}

function drawCard(random: () => number, level: CountLevel): CountCard {
  const range = Array.from({ length: level.max - level.min + 1 }, (_, index) => level.min + index);
  const counts = shuffle(random, range).slice(0, level.kinds);
  const icons = drawIcons(random, level);
  const sizes = icons.map((icon, index) => Array<CountSize>(counts[index]).fill(sizeOf(icon, level)));

  let groups: CountGroup[];
  if (level.mixed) {
    const spots = placeSpots(random, sizes.flat(), level.field, level.gapMm);
    let taken = 0;
    groups = icons.map((icon, index) => {
      const own = spots.slice(taken, taken + counts[index]);
      taken += counts[index];
      return { iconId: icon.id, count: counts[index], spots: own, choices: null };
    });
  } else {
    const choices = drawAllChoices(random, level, counts);
    groups = icons.map((icon, index) => ({
      iconId: icon.id,
      count: counts[index],
      spots: placeSpots(random, sizes[index], level.field, level.gapMm),
      choices: choices[index],
    }));
  }
  return { levelId: level.id, groups };
}

/**
 * Draws a card: a different number of pictures for every kind, the icons, and their places. The answer follows from
 * the construction, so there is nothing to search; null only when the card equals the previous one `MAX_ATTEMPTS`
 * times.
 */
export function generateCountCard(
  random: () => number,
  level: CountLevel,
  previousKey: string | null = null,
): CountCard | null {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    const card = drawCard(random, level);
    if (countCardKey(card) !== previousKey) return card;
  }
  return null;
}
