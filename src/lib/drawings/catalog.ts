/**
 * The drawings of "Policz", "Który nie pasuje" and "Od najmniejszego": the images of the "Cienie" catalog plus the ones
 * drawn for these three cards and for the everyday objects of "Który nie pasuje" (`odd-one-out/icons.ts`). The flat
 * vector drawings of "Cienie" stay in that card only; some of them have a new image here (`replaces`), which takes their
 * place in their family, and the rest are left out.
 */
import { SHADOW_FAMILIES } from "../shadows/families.ts";
import type { ShadowFamily, ShadowPicture } from "../shadows/picture-format.ts";
import { ICON_DRAWING_DATA } from "./icon-pictures.data.ts";
import { CARD_DRAWING_DATA } from "./pictures.data.ts";

const NEW_BY_REPLACED = new Map<string, (typeof CARD_DRAWING_DATA)[number]>(
  CARD_DRAWING_DATA.map((data) => [data.replaces, data]),
);

function drawnPicture({ id, mask }: { id: string; mask: string }, label: string): ShadowPicture {
  return { id, label, shapes: [], raster: { image: `/drawings/${id}.png`, shadow: `/drawings/${id}-cien.png`, mask } };
}

function cardPicture(picture: ShadowPicture): ShadowPicture[] {
  if (picture.raster !== undefined) return [picture];
  const data = NEW_BY_REPLACED.get(picture.id);
  if (data === undefined) return [];
  return [drawnPicture(data, picture.label)];
}

/** A family of the "Cienie" catalog without its level, which only that card reads. */
export type CardFamily = Omit<ShadowFamily, "level">;

/**
 * The families of the three cards, in the order of the "Cienie" catalog (a family with nothing left is gone), then the
 * drawings of the everyday objects, each a family of its own: they look like nothing else in the catalog. Those are in
 * no category of `categories.ts`, so "Policz" does not count them.
 */
export const CARD_FAMILIES: readonly CardFamily[] = [
  ...SHADOW_FAMILIES.flatMap(({ id, label, pictures }) => {
    const kept = pictures.flatMap(cardPicture);
    return kept.length > 0 ? [{ id, label, pictures: kept }] : [];
  }),
  ...ICON_DRAWING_DATA.map((data) => ({
    id: data.id,
    label: data.replaces,
    pictures: [drawnPicture(data, data.replaces)],
  })),
];

export const CARD_DRAWINGS: readonly ShadowPicture[] = CARD_FAMILIES.flatMap((family) => family.pictures);

const FAMILY_OF = new Map<string, CardFamily>(
  CARD_FAMILIES.flatMap((family) => family.pictures.map((picture) => [picture.id, family] as const)),
);
const PICTURE_OF = new Map<string, ShadowPicture>(CARD_DRAWINGS.map((picture) => [picture.id, picture] as const));

/** The drawing with this id, or undefined. */
export function cardDrawingById(id: string): ShadowPicture | undefined {
  return PICTURE_OF.get(id);
}

/** The family of the drawing with this id, or undefined. */
export function familyOfCardDrawing(id: string): CardFamily | undefined {
  return FAMILY_OF.get(id);
}
