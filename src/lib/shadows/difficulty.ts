import type { ShadowFamily } from "./picture-format.ts";
import { shadowDifference, shadowMask } from "./raster.ts";

/** The size of the card the measure is taken on (levels 3 and 4 draw six pictures of a family). */
export const MEASURED_CARD_SIZE = 6;

/**
 * How alike the shadows of a family are: the mean, over every card of MEASURED_CARD_SIZE pictures of the family, of
 * the smallest difference between two of its shadows (`shadowDifference`). A card is as hard as its closest pair, so a
 * low value means a hard family. Exact (no sampling), so a test can pin a family to a level (PRD "Karta „Cienie””).
 */
export function familyDifficulty(family: ShadowFamily): number {
  const masks = family.pictures.map((picture) => shadowMask(picture));
  const count = masks.length;
  const pair: number[][] = masks.map(() => []);
  for (let i = 0; i < count; i++) {
    for (let j = i + 1; j < count; j++) {
      pair[i][j] = shadowDifference(masks[i], masks[j]);
    }
  }
  const size = Math.min(MEASURED_CARD_SIZE, count);
  let total = 0;
  let cards = 0;
  const chosen: number[] = [];
  const walk = (from: number): void => {
    if (chosen.length === size) {
      let closest = Number.POSITIVE_INFINITY;
      for (let a = 0; a < size; a++) {
        for (let b = a + 1; b < size; b++) closest = Math.min(closest, pair[chosen[a]][chosen[b]]);
      }
      total += closest;
      cards++;
      return;
    }
    for (let k = from; k <= count - (size - chosen.length); k++) {
      chosen.push(k);
      walk(k + 1);
      chosen.pop();
    }
  };
  walk(0);
  return total / cards;
}
