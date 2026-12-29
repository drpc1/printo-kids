/**
 * The drawings of "Policz", "Który nie pasuje" and "Od najmniejszego": the images of the "Cienie" catalog plus the ones
 * drawn for these three cards. The flat vector drawings of "Cienie" stay in that card only; some of them have a new
 * image here (`replaces`), which takes their place in their family, and the rest are left out.
 */
import { SHADOW_FAMILIES } from "../shadows/families.ts";
import type { ShadowFamily, ShadowPicture } from "../shadows/picture-format.ts";
import { CARD_DRAWING_DATA } from "./pictures.data.ts";

const NEW_BY_REPLACED = new Map<string, (typeof CARD_DRAWING_DATA)[number]>(
  CARD_DRAWING_DATA.map((data) => [data.replaces, data]),
);

function cardPicture(picture: ShadowPicture): ShadowPicture[] {
  if (picture.raster !== undefined) return [picture];
  const data = NEW_BY_REPLACED.get(picture.id);
  if (data === undefined) return [];
  const image = `/drawings/${data.id}.png`;
  return [
    {
      id: data.id,
      label: picture.label,
      shapes: [],
      raster: { image, shadow: `/drawings/${data.id}-cien.png`, mask: data.mask },
    },
  ];
}

/** The families of the three cards, in the order of the "Cienie" catalog; a family with nothing left is gone. */
export const CARD_FAMILIES: readonly ShadowFamily[] = SHADOW_FAMILIES.flatMap((family) => {
  const pictures = family.pictures.flatMap(cardPicture);
  return pictures.length > 0 ? [{ ...family, pictures }] : [];
});

export const CARD_DRAWINGS: readonly ShadowPicture[] = CARD_FAMILIES.flatMap((family) => family.pictures);

const FAMILY_OF = new Map<string, ShadowFamily>(
  CARD_FAMILIES.flatMap((family) => family.pictures.map((picture) => [picture.id, family] as const)),
);
const PICTURE_OF = new Map<string, ShadowPicture>(CARD_DRAWINGS.map((picture) => [picture.id, picture] as const));

/** The drawing with this id, or undefined. */
export function cardDrawingById(id: string): ShadowPicture | undefined {
  return PICTURE_OF.get(id);
}

/** The family of the drawing with this id, or undefined. */
export function familyOfCardDrawing(id: string): ShadowFamily | undefined {
  return FAMILY_OF.get(id);
}
