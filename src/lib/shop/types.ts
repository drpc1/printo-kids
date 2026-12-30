// The shapes of a "Sklepik" card, apart from its rules so the layout can name them without an import cycle.
import type { MoneyCurrencyId } from "../money/currencies.ts";
import type { ShopLevelId } from "./levels.ts";

export interface ShopSettings {
  level: ShopLevelId;
  currency: MoneyCurrencyId;
  colors: boolean;
}

export interface ShopItem {
  goodId: string;
  pictureId: string;
  price: number;
}

export interface ShopCard {
  levelId: ShopLevelId;
  currency: MoneyCurrencyId;
  /** The goods of the left column, top to bottom. */
  goods: ShopItem[];
  /** `piles[i]` is worth the price of `goods[i]`; a pile is a list of coin and note values. */
  piles: number[][];
  /** For every row of the right column, the index (into `goods`) of the good whose pile stands there. */
  pileOrder: number[];
}
