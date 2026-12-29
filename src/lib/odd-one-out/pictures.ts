/**
 * What the category rule of "Który nie pasuje" asks of a card drawing: its family and how much its
 * shadow differs from another one. The categories themselves are in `drawings/categories.ts`.
 */
import { cardDrawingById, familyOfCardDrawing } from "../drawings/catalog.ts";
import { MIN_SHADOW_DIFFERENCE, shadowDifference, shadowMask } from "../shadows/raster.ts";

/** Smallest difference of two shadows in one row, as a share of the outline (the shadows card uses the same bar). */
export const MIN_PICTURE_SHADOW_DIFFERENCE = MIN_SHADOW_DIFFERENCE;

/** The family of a picture of the category rule (as in the shadows catalog). */
export function pictureFamilyId(pictureId: string): string | undefined {
  return familyOfCardDrawing(pictureId)?.id;
}

const MASKS = new Map<string, boolean[]>();

function maskOf(pictureId: string): boolean[] {
  let mask = MASKS.get(pictureId);
  if (mask === undefined) {
    const picture = cardDrawingById(pictureId);
    if (picture === undefined) {
      throw new Error(`Unknown shadows picture ${pictureId}`);
    }
    mask = shadowMask(picture);
    MASKS.set(pictureId, mask);
  }
  return mask;
}

/** How much two pictures differ as shadows (0 identical, 1 nothing in common). */
export function pictureShadowDifference(leftId: string, rightId: string): number {
  return shadowDifference(maskOf(leftId), maskOf(rightId));
}
