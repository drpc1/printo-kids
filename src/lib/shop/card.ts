import { PIECES } from "../money/currencies.ts";
import { MIN_PICTURE_SHADOW_DIFFERENCE } from "../odd-one-out/pictures.ts";
import { goodOfPicture } from "./goods.ts";
import { pileFits } from "./layout.ts";
import { shopNominals, type ShopLevel } from "./levels.ts";
import { shopShadowDifference } from "./pictures.ts";
import type { ShopCard } from "./types.ts";

export type { ShopCard, ShopItem, ShopSettings } from "./types.ts";

export type ShopProblem =
  // 1: the level
  | "settings-mismatch"
  | "wrong-pair-count"
  | "price-out-of-level"
  | "wrong-nominal"
  | "wrong-piece-count"
  // 2: every price has one pile
  | "pile-not-price"
  | "duplicate-price"
  // 3: the goods
  | "unknown-good"
  | "price-out-of-good"
  | "good-not-small"
  // 4: the pictures
  | "same-family"
  | "same-good"
  | "shadows-too-similar"
  // 5: Level 1
  | "adding-needed"
  | "no-single-piece"
  | "too-few-piles-of-ones"
  // 6: the order of the piles
  | "pile-order-invalid"
  | "pile-in-own-row"
  // 7: the frames
  | "pile-too-big";

/** Names what the card shows (not its colors), so two cards with one key look the same. */
export function shopCardKey(card: ShopCard): string {
  const rows = card.goods.map((item, i) => `${item.pictureId}=${item.price}=${card.piles[i]?.join("+")}`);
  return `${card.levelId}:${card.currency}:${rows.join(",")}:${card.pileOrder.join(",")}`;
}

/** For every good (left row), the row of the right column where its pile stands. */
export function answerOf(card: ShopCard): number[] {
  return card.goods.map((_, index) => card.pileOrder.indexOf(index));
}

const repeats = (values: readonly unknown[]): boolean => new Set(values).size !== values.length;
const sumOf = (pile: readonly number[]): number => pile.reduce((total, value) => total + value, 0);
const onlyOnes = (pile: readonly number[]): boolean => pile.every((value) => value === 1);

/**
 * The rules of a "Sklepik" card at the level on the bar (PRD Business Logic "Karta „Sklepik”"). An empty list means the
 * card may be shown. The rules do not trust the generator: they read the goods, the values and the frames themselves.
 */
export function shopCardProblems(card: ShopCard, level: ShopLevel): readonly ShopProblem[] {
  const problems = new Set<ShopProblem>();
  const { currency, goods, piles, pileOrder } = card;
  const nominals = shopNominals(level, currency);

  if (card.levelId !== level.id) problems.add("settings-mismatch");
  if ([goods.length, piles.length, pileOrder.length].some((count) => count !== level.pairCount)) {
    problems.add("wrong-pair-count");
  }

  for (const { goodId, pictureId, price } of goods) {
    if (price < level.minPrice || price > level.maxPrice) problems.add("price-out-of-level");
    const good = goodOfPicture(pictureId);
    if (good?.id !== goodId) {
      problems.add("unknown-good");
      continue;
    }
    const [low, high] = good.prices[currency];
    if (price < low || price > high) problems.add("price-out-of-good");
    if (level.noAdding && !good.small) problems.add("good-not-small");
  }

  piles.forEach((pile, index) => {
    if (pile.length < level.minPieces || pile.length > level.maxPieces) problems.add("wrong-piece-count");
    if (sumOf(pile) !== goods[index]?.price) problems.add("pile-not-price");
    if (level.noAdding && pile.length > 1 && !onlyOnes(pile)) problems.add("adding-needed");
    if (pile.some((value) => !nominals.includes(value))) problems.add("wrong-nominal");
    // A value the currency does not have has no shape to measure; "wrong-nominal" already names it.
    const known = pile.every((value) => PIECES[currency].some((piece) => piece.value === value));
    if (known && !pileFits(pile, currency, level)) problems.add("pile-too-big");
  });

  if (repeats(goods.map(({ price }) => price))) problems.add("duplicate-price");
  if (repeats(goods.map(({ goodId }) => goodId))) problems.add("same-good");
  if (repeats(goods.map(({ pictureId }) => goodOfPicture(pictureId)?.familyId ?? pictureId))) {
    problems.add("same-family");
  }
  const known = goods.filter(({ pictureId }) => goodOfPicture(pictureId) !== undefined);
  const similar = known.some((a, i) =>
    known.some((b, j) => j > i && shopShadowDifference(a.pictureId, b.pictureId) < MIN_PICTURE_SHADOW_DIFFERENCE),
  );
  if (similar) problems.add("shadows-too-similar");

  if (level.noAdding) {
    if (!piles.some((pile) => pile.length === 1 && pile[0] > 1)) problems.add("no-single-piece");
    if (piles.filter((pile) => pile.length > 1 && onlyOnes(pile)).length < 2) problems.add("too-few-piles-of-ones");
  }

  const sorted = [...pileOrder].sort((a, b) => a - b);
  if (sorted.length !== goods.length || sorted.some((value, index) => value !== index)) {
    problems.add("pile-order-invalid");
  } else if (pileOrder.some((good, row) => good === row)) {
    problems.add("pile-in-own-row");
  }
  return [...problems];
}
