import type { ShadowFamily, ShadowPicture } from "./picture-format.ts";
import { OWOCE, PTAKI, UBRANIA, WARZYWA, ZABAWKI, ZWIERZETA } from "./pictures/rozne.ts";
import { POSE_FAMILIES } from "./pictures/pozy.ts";
import { SHEET_POSE_FAMILIES } from "./pictures/pozy-z-arkuszy.ts";
import { AUTA, DOMKI, DRZEWA, KLUCZE, KUBKI, KWIATY, RYBY } from "./pictures/warianty.ts";

/**
 * The catalog of the shadows card: seven families of variants of one thing (the hard level takes six of one) and six
 * families of different things of a similar shape (the medium level takes five of one); the easy level takes four
 * pictures from four different families of either kind.
 */
export const SHADOW_FAMILIES: readonly ShadowFamily[] = [
  { id: "kubki", label: "naczynia", kind: "warianty", pictures: KUBKI },
  { id: "domki", label: "domy", kind: "warianty", pictures: DOMKI },
  { id: "ryby", label: "ryby", kind: "warianty", pictures: RYBY },
  { id: "auta", label: "pojazdy", kind: "warianty", pictures: AUTA },
  { id: "drzewa", label: "drzewa", kind: "warianty", pictures: DRZEWA },
  { id: "klucze", label: "klucze", kind: "warianty", pictures: KLUCZE },
  { id: "kwiaty", label: "kwiaty", kind: "warianty", pictures: KWIATY },
  { id: "owoce", label: "owoce", kind: "rozne", pictures: OWOCE },
  { id: "warzywa", label: "warzywa", kind: "rozne", pictures: WARZYWA },
  { id: "zwierzeta", label: "zwierzęta", kind: "rozne", pictures: ZWIERZETA },
  { id: "ptaki", label: "ptaki", kind: "rozne", pictures: PTAKI },
  { id: "ubrania", label: "ubrania", kind: "rozne", pictures: UBRANIA },
  { id: "zabawki", label: "zabawki", kind: "rozne", pictures: ZABAWKI },
];

/** The families of poses (level 4); kept apart so levels 1–3 never draw them. */
export const SHADOW_POSE_FAMILIES: readonly ShadowFamily[] = [...POSE_FAMILIES, ...SHEET_POSE_FAMILIES];

/** Every picture of levels 1–3, in family order. */
export const SHADOW_PICTURES: readonly ShadowPicture[] = SHADOW_FAMILIES.flatMap((family) => family.pictures);

/** Every pose of level 4. */
export const SHADOW_POSE_PICTURES: readonly ShadowPicture[] = SHADOW_POSE_FAMILIES.flatMap((family) => family.pictures);

/** The image and shadow files of the raster poses (level 4), so the page can load them before a card is drawn. */
export const SHADOW_RASTER_PATHS: readonly string[] = SHADOW_POSE_PICTURES.flatMap((picture) =>
  picture.raster === undefined ? [] : [picture.raster.image, picture.raster.shadow],
);

/** The picture or pose with this id, or undefined. */
export function shadowPictureById(id: string): ShadowPicture | undefined {
  return (
    SHADOW_PICTURES.find((picture) => picture.id === id) ?? SHADOW_POSE_PICTURES.find((picture) => picture.id === id)
  );
}

/** The family of the picture or pose with this id, or undefined. */
export function familyOfPicture(id: string): ShadowFamily | undefined {
  return [...SHADOW_FAMILIES, ...SHADOW_POSE_FAMILIES].find((family) =>
    family.pictures.some((picture) => picture.id === id),
  );
}
