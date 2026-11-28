import type { ShadowFamily, ShadowPicture } from "./picture-format.ts";
import { OWOCE, UBRANIA, WARZYWA, ZABAWKI, ZWIERZETA } from "./pictures/rozne.ts";
import { POSE_FAMILIES } from "./pictures/pozy.ts";
import { SHEET_POSE_FAMILIES } from "./pictures/pozy-z-arkuszy.ts";
import { SHEET_FAMILIES } from "./pictures/rodziny-z-arkuszy.ts";
import { DOMKI, KUBKI, KWIATY } from "./pictures/warianty.ts";

/**
 * The catalog of the shadows card. Every family has the level that draws it (Poziom 2, 3 or 4), chosen by how alike its
 * shadows are (`familyDifficulty`, bands in levels.ts), not by what it shows; Poziom 1 takes one picture from each of
 * four different families of any level. Some families are vector drawings, the rest images cut from the author's sheets.
 */
export const SHADOW_FAMILIES: readonly ShadowFamily[] = [
  { id: "kubki", label: "naczynia", level: "pozy", pictures: KUBKI },
  { id: "domki", label: "domy", level: "trudny", pictures: DOMKI },
  { id: "kwiaty", label: "kwiaty", level: "sredni", pictures: KWIATY },
  { id: "owoce", label: "owoce", level: "trudny", pictures: OWOCE },
  { id: "warzywa", label: "warzywa", level: "trudny", pictures: WARZYWA },
  { id: "zwierzeta", label: "zwierzęta", level: "sredni", pictures: ZWIERZETA },
  { id: "ubrania", label: "ubrania", level: "sredni", pictures: UBRANIA },
  { id: "zabawki", label: "zabawki", level: "sredni", pictures: ZABAWKI },
  ...SHEET_FAMILIES,
  ...POSE_FAMILIES,
  ...SHEET_POSE_FAMILIES,
];

/** Every picture of the catalog, in family order. */
export const SHADOW_PICTURES: readonly ShadowPicture[] = SHADOW_FAMILIES.flatMap((family) => family.pictures);

const FAMILY_OF = new Map<string, ShadowFamily>(
  SHADOW_FAMILIES.flatMap((family) => family.pictures.map((picture) => [picture.id, family] as const)),
);
const PICTURE_OF = new Map<string, ShadowPicture>(SHADOW_PICTURES.map((picture) => [picture.id, picture] as const));

/** The picture with this id, or undefined. */
export function shadowPictureById(id: string): ShadowPicture | undefined {
  return PICTURE_OF.get(id);
}

/** The family of the picture with this id, or undefined. */
export function familyOfPicture(id: string): ShadowFamily | undefined {
  return FAMILY_OF.get(id);
}
