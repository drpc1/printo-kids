/**
 * The drawings the "Policz" card counts: the categories of the shadows catalog (`shadows/categories.ts`) without the
 * drawings left out of this card, and the drawings of different categories that show the same thing.
 */
import { pictureCategoryOf, picturesOfCategory, type PictureCategory } from "../shadows/categories.ts";

/**
 * Flat drawings of things the card already has in a richer drawing: the cat, the dog, the rabbit, the turtle, the
 * strawberry, the cherries, the banana, the hat, the kettle and the castle.
 */
const FLAT_DOUBLES = ["kot", "pies", "krolik", "zolw", "truskawka", "wisnie", "banan", "kapelusz", "czajnik", "zamek"];

/** Drawings whose black shadow is hard to name. */
const UNCLEAR_SHADOWS = [
  "zwierzatka-3",
  "zwierzatka-5",
  "zwierzatka-9",
  "chrzaszcze-9",
  "morskie-kawaii-4",
  "morskie-kawaii-9",
  "arbuz",
  "owoce-lata-5",
  "chatka",
  "stodola",
  "igloo",
  "domek-plaski",
  "szklanka",
  "czajniki-6",
  "konewki-9",
];

/** Left out of this card only; the other cards still draw them. */
export const COUNT_EXCLUDED_PICTURES: readonly string[] = [...UNCLEAR_SHADOWS, ...FLAT_DOUBLES];

/**
 * Drawings that show one thing although their categories differ: the turtles, and the sparrow that stands among the
 * animals beside the birds. A card takes at most one of a group. Comparing shadows does not find these pairs, so a new
 * drawing of the catalog has to be added here by eye.
 */
export const COUNT_SAME_THING: readonly (readonly string[])[] = [
  ["morskie-kawaii-3", "morskie-wydluzone-4"],
  ["zwierzatka-6", ...Array.from({ length: 9 }, (_, index) => `ptaki-${index + 1}`)],
];

const EXCLUDED = new Set(COUNT_EXCLUDED_PICTURES);

/** The category of a drawing of this card; undefined for an unknown or left-out drawing. */
export function countPictureCategory(pictureId: string): PictureCategory | undefined {
  return EXCLUDED.has(pictureId) ? undefined : pictureCategoryOf(pictureId);
}

/** The ids of the drawings of a category the card may count. */
export function countPicturesOfCategory(category: PictureCategory): readonly string[] {
  return picturesOfCategory(category).flatMap(({ id }) => (EXCLUDED.has(id) ? [] : [id]));
}

/** True for two different drawings of one thing. */
export function showSameThing(first: string, second: string): boolean {
  return first !== second && COUNT_SAME_THING.some((group) => group.includes(first) && group.includes(second));
}
