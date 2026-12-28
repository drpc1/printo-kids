import { familyOfPicture, SHADOW_PICTURES, shadowPictureById } from "../shadows/families.ts";
import type { ShadowPicture } from "../shadows/picture-format.ts";

/** The drawings of the "Cienie" catalog the card can stand in a row: every picture of it, vector or image. */
export const DRAWING_IDS: readonly string[] = SHADOW_PICTURES.map((picture) => picture.id);

export function drawingById(id: string): ShadowPicture | undefined {
  return shadowPictureById(id);
}

/** The family of a drawing; two drawings of one family look alike, so one card shows at most one of each family. */
export function drawingFamilyId(id: string): string | undefined {
  return familyOfPicture(id)?.id;
}
