import { ICONS } from "../odd-one-out/icons.ts";
import { ODD_CRAYONS } from "../odd-one-out/rules.ts";
import { pick, shuffle } from "../sequence/random.ts";
import { SPEECH_BAND } from "../sheet/speech.ts";
import { SUDOKU_SHAPES } from "../sudoku/shapes.ts";
import { DRAWING_IDS, drawingFamilyId } from "./drawings.ts";
import { isOrdered, sizeOrderCardKey, type SizeOrderCard, type SizeOrderPicture } from "./card.ts";
import { rowTallestMm, sizeOrderGeometry, smallestGapShare } from "./layout.ts";
import type { SizeOrderLevel } from "./levels.ts";
import { SIZE_ORDER_SHEET } from "./sheet.ts";

export type { SizeOrderCard, SizeRow } from "./card.ts";

export const MAX_ATTEMPTS = 50;

const EVERYDAY_PICTURES: readonly SizeOrderPicture[] = ICONS.map((icon) => ({ kind: "drawing", id: icon.drawing }));
const SHAPE_PICTURES: readonly SizeOrderPicture[] = SUDOKU_SHAPES.map((id) => ({ kind: "shape", id }));
const DRAWING_PICTURES: readonly SizeOrderPicture[] = DRAWING_IDS.map((id) => ({ kind: "drawing", id }));

/** Whether a row of this picture keeps a visible step on paper: a wide drawing shrinks its row (`minStepMm`). */
function fitsLevel(picture: SizeOrderPicture, level: SizeOrderLevel): boolean {
  const geometry = sizeOrderGeometry(level, SPEECH_BAND.characterSize);
  const tallest = rowTallestMm(picture, geometry);
  return tallest !== null && tallest * smallestGapShare(level) >= SIZE_ORDER_SHEET.minStepMm;
}

/** Heights of one row in an order that is neither rising nor falling. */
function mixedHeights(random: () => number, level: SizeOrderLevel): number[] {
  for (;;) {
    const candidate = shuffle(random, [...level.heights]);
    if (!isOrdered(candidate)) return candidate;
  }
}

/**
 * Draws a card: one picture per row from three sources (the everyday objects of "Który nie pasuje", sudoku shapes, all
 * card drawings) with at least one of each, the rest drawn from the sources in equal shares (the drawings are far more
 * numerous, so by count they would swamp the card). No picture twice and no two drawings of one family; the sizes in a
 * mixed order and one crayon per row, the next row in another crayon. The answer follows from the construction, so there is nothing to
 * search; null only when the card equals the previous one `MAX_ATTEMPTS` times.
 */
export function generateSizeOrderCard(
  random: () => number,
  level: SizeOrderLevel,
  previousKey: string | null = null,
): SizeOrderCard | null {
  const sources = [EVERYDAY_PICTURES, SHAPE_PICTURES, DRAWING_PICTURES].map((pool) =>
    pool.filter((picture) => fitsLevel(picture, level)),
  );
  const familyOf = (picture: SizeOrderPicture): string | null =>
    picture.kind === "drawing" ? (drawingFamilyId(picture.id) ?? picture.id) : null;
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    const pools = sources.map((pool) => shuffle(random, [...pool]));
    const chosen: SizeOrderPicture[] = [];
    const allowed = (candidate: SizeOrderPicture): boolean => {
      const family = familyOf(candidate);
      return (
        !chosen.includes(candidate) && (family === null || chosen.every((picture) => familyOf(picture) !== family))
      );
    };
    // One of each source first; the everyday objects are card drawings too, so the last one has to look past them.
    for (const pool of pools) {
      const first = pool.find(allowed);
      if (first !== undefined) chosen.push(first);
    }
    while (chosen.length < level.rowCount) {
      const start = pick(random, pools.length);
      // The drawn source first; when it has nothing left that fits, the next one.
      const next = pools
        .map((_, offset) => pools[(start + offset) % pools.length].find(allowed))
        .find((candidate) => candidate !== undefined);
      if (next === undefined) break;
      chosen.push(next);
    }
    const pictures = shuffle(random, chosen);
    const crayons = shuffle(random, [...ODD_CRAYONS]);
    const card: SizeOrderCard = {
      levelId: level.id,
      rows: pictures.map((picture, index) => ({
        picture,
        heights: mixedHeights(random, level),
        crayon: crayons[index],
      })),
    };
    if (sizeOrderCardKey(card) !== previousKey) return card;
  }
  return null;
}
