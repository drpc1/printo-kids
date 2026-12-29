import { CARD_DRAWINGS, cardDrawingById, familyOfCardDrawing } from "../drawings/catalog.ts";
import type { ShadowPicture } from "../shadows/picture-format.ts";

/** The drawings the card can stand in a row: every card drawing. */
export const DRAWING_IDS: readonly string[] = CARD_DRAWINGS.map((picture) => picture.id);

export function drawingById(id: string): ShadowPicture | undefined {
  return cardDrawingById(id);
}

/** The family of a drawing; two drawings of one family look alike, so one card shows at most one of each family. */
export function drawingFamilyId(id: string): string | undefined {
  return familyOfCardDrawing(id)?.id;
}
