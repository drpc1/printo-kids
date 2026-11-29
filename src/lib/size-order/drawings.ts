import { familyOfPicture, SHADOW_PICTURES, shadowPictureById } from "../shadows/families.ts";
import { PICTURE_BOX, type ShadowPicture } from "../shadows/picture-format.ts";
import { MASK_SIZE, shadowMask } from "../shadows/raster.ts";
/** A box in the drawing box; the same shape as `Bounds` of layout.ts, kept here so the modules do not import each other. */
export interface DrawingBounds {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** The drawings of the "Cienie" catalog the card can stand in a row: every picture of it, vector or image. */
export const DRAWING_IDS: readonly string[] = SHADOW_PICTURES.map((picture) => picture.id);

export function drawingById(id: string): ShadowPicture | undefined {
  return shadowPictureById(id);
}

/** The family of a drawing; two drawings of one family look alike, so one card shows at most one of each family. */
export function drawingFamilyId(id: string): string | undefined {
  return familyOfPicture(id)?.id;
}

const BOUNDS = new Map<string, DrawingBounds | null>();

/**
 * The box around the black shadow of a drawing, in the 100×100 drawing box. It comes from the 64×64 mask the shadows
 * card compares with, so the same number serves vector drawings and images; null for an unknown id or an empty mask.
 */
export function drawingBounds(id: string): DrawingBounds | null {
  const cached = BOUNDS.get(id);
  if (cached !== undefined) return cached;
  const picture = shadowPictureById(id);
  let bounds: DrawingBounds | null = null;
  if (picture !== undefined) {
    const cell = PICTURE_BOX / MASK_SIZE;
    const found: DrawingBounds = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
    shadowMask(picture).forEach((on, index) => {
      if (!on) return;
      const x = index % MASK_SIZE;
      const y = Math.floor(index / MASK_SIZE);
      found.x0 = Math.min(found.x0, x * cell);
      found.x1 = Math.max(found.x1, (x + 1) * cell);
      found.y0 = Math.min(found.y0, y * cell);
      found.y1 = Math.max(found.y1, (y + 1) * cell);
    });
    bounds = found.x1 > found.x0 ? found : null;
  }
  BOUNDS.set(id, bounds);
  return bounds;
}
