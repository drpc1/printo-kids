import type { MoneyCurrencyId } from "../money/currencies.ts";
import { shopCardKey, shopCardProblems, type ShopCard, type ShopItem } from "./card.ts";
import { GOODS, type Good } from "./goods.ts";
import { pileFits } from "./layout.ts";
import { shopNominals, type ShopLevel } from "./levels.ts";

/** Draws again at most this many times before giving up. */
export const MAX_ATTEMPTS = 200;

const sumOf = (pile: readonly number[]): number => pile.reduce((total, value) => total + value, 0);

const pileCache = new Map<string, number[][]>();

/** Every pile the level allows in the currency: value, pieces, shape on Level 1 and room in the frame. */
export function legalPiles(level: ShopLevel, currency: MoneyCurrencyId): readonly (readonly number[])[] {
  const key = `${level.id}:${currency}`;
  const cached = pileCache.get(key);
  if (cached !== undefined) return cached;
  const nominals = shopNominals(level, currency);
  const found: number[][] = [];
  const add = (from: number, pile: number[]): void => {
    const shape = !level.noAdding || pile.length === 1 || pile.every((value) => value === 1);
    if (pile.length >= level.minPieces && sumOf(pile) >= level.minPrice && shape && pileFits(pile, currency, level)) {
      found.push(pile);
    }
    if (pile.length === level.maxPieces) return;
    nominals.slice(from).forEach((value, index) => {
      if (sumOf(pile) + value <= level.maxPrice) add(from + index, [...pile, value]);
    });
  };
  add(0, []);
  pileCache.set(key, found);
  return found;
}

function pick<T>(items: readonly T[], random: () => number): T {
  return items[Math.min(items.length - 1, Math.floor(random() * items.length))];
}

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.floor(random() * (i + 1)));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** An order of the piles in which no pile stands in the row of its good (count ≥ 2). */
function derangement(count: number, random: () => number): number[] {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const order = shuffle([...Array(count).keys()], random);
    if (order.every((good, row) => good !== row)) return order;
  }
  // A shift by one row: reached only with a random source that does not vary.
  return [...Array(count).keys()].map((row) => (row + 1) % count);
}

/** Goods in a random order, each with a price of its own and one pile worth it, until the level has its pairs. */
function drawRows(
  level: ShopLevel,
  currency: MoneyCurrencyId,
  random: () => number,
): { goods: ShopItem[]; piles: number[][] } {
  const piles = legalPiles(level, currency);
  const sums = [...new Set(piles.map(sumOf))];
  const pricesOf = (good: Good): number[] =>
    sums.filter((price) => price >= good.prices[currency][0] && price <= good.prices[currency][1]);
  const drawn: { good: Good; item: ShopItem; pile: number[] }[] = [];
  for (const good of shuffle(GOODS, random)) {
    if (drawn.length === level.pairCount) break;
    if (level.noAdding && !good.small) continue;
    if (drawn.some((row) => row.good.familyId === good.familyId || row.good.id === good.id)) continue;
    const prices = pricesOf(good).filter((price) => drawn.every((row) => row.item.price !== price));
    if (prices.length === 0) continue;
    const price = pick(prices, random);
    const pile = [
      ...pick(
        piles.filter((candidate) => sumOf(candidate) === price),
        random,
      ),
    ];
    drawn.push({ good, item: { goodId: good.id, pictureId: pick(good.pictureIds, random), price }, pile });
  }
  return { goods: drawn.map((row) => row.item), piles: drawn.map((row) => row.pile) };
}

/** A valid card of the level whose key differs from `previousKey`, or null after MAX_ATTEMPTS draws. */
export function generateShopCard(
  random: () => number,
  previousKey: string | null,
  level: ShopLevel,
  currency: MoneyCurrencyId,
): ShopCard | null {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const { goods, piles } = drawRows(level, currency, random);
    const card: ShopCard = {
      levelId: level.id,
      currency,
      goods,
      piles,
      pileOrder: derangement(goods.length, random),
    };
    if (shopCardKey(card) !== previousKey && shopCardProblems(card, level).length === 0) {
      return card;
    }
  }
  return null;
}
