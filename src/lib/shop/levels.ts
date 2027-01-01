import type { LevelTextSource } from "../level-text.ts";
import { PIECES, type MoneyCurrencyId } from "../money/currencies.ts";

export type ShopLevelId = "poziom1" | "poziom2" | "poziom3" | "poziom4";

export interface ShopLevel extends LevelTextSource {
  id: ShopLevelId;
  pairCount: number;
  minPrice: number;
  maxPrice: number;
  /** Values the level pays with; a currency uses those it has (`shopNominals`). */
  nominals: readonly number[];
  minPieces: number;
  maxPieces: number;
  /** How many times the coins and notes are bigger than on "Kto ma więcej". */
  pieceScale: number;
  /** Level 1 asks for no adding: a pile is ones or a single piece, and it sells small things only. */
  noAdding: boolean;
}

export const SHOP_LEVELS: readonly ShopLevel[] = [
  {
    id: "poziom1",
    name: 1,
    descriptionKey: "levels.sklepik.poziom1",
    pairCount: 4,
    minPrice: 1,
    maxPrice: 5,
    nominals: [1, 2, 5],
    minPieces: 1,
    maxPieces: 5,
    pieceScale: 1.5,
    noAdding: true,
  },
  {
    id: "poziom2",
    name: 2,
    descriptionKey: "levels.sklepik.poziom2",
    pairCount: 4,
    minPrice: 2,
    maxPrice: 10,
    nominals: [1, 2, 5],
    minPieces: 2,
    maxPieces: 5,
    pieceScale: 1.5,
    noAdding: false,
  },
  {
    id: "poziom3",
    name: 3,
    descriptionKey: "levels.sklepik.poziom3",
    pairCount: 5,
    minPrice: 8,
    maxPrice: 20,
    nominals: [1, 2, 5, 10],
    minPieces: 2,
    maxPieces: 6,
    pieceScale: 1.2,
    noAdding: false,
  },
  {
    id: "poziom4",
    name: 4,
    descriptionKey: "levels.sklepik.poziom4",
    pairCount: 5,
    minPrice: 15,
    maxPrice: 50,
    nominals: [1, 2, 5, 10, 20],
    minPieces: 2,
    maxPieces: 6,
    pieceScale: 1.2,
    noAdding: false,
  },
];

export const DEFAULT_SHOP_LEVEL: ShopLevelId = "poziom1";

export const SHOP_LEVEL_IDS: readonly ShopLevelId[] = SHOP_LEVELS.map((level) => level.id);

export function shopLevelById(id: ShopLevelId): ShopLevel {
  const level = SHOP_LEVELS.find((candidate) => candidate.id === id);
  if (level === undefined) {
    throw new Error(`Unknown shop level ${id}`);
  }
  return level;
}

/** The values of the level that the currency has (the dollar has no 2). */
export function shopNominals(level: ShopLevel, currency: MoneyCurrencyId): number[] {
  return level.nominals.filter((value) => PIECES[currency].some((piece) => piece.value === value));
}
