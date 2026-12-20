/**
 * The pictures of the category rule that come from the catalog of the shadows card ("Cienie"): families of the catalog
 * grouped into categories that do not overlap, so the odd picture of a row is never in doubt (no fish among animals).
 * Families that fit no category stay out of the rule.
 */
import { familyOfPicture, SHADOW_FAMILIES, shadowPictureById } from "../shadows/families.ts";
import type { ShadowPicture } from "../shadows/picture-format.ts";
import { MIN_SHADOW_DIFFERENCE, shadowDifference, shadowMask } from "../shadows/raster.ts";

export type PictureCategory =
  "zwierzeta" | "ptaki-owady" | "morze" | "pojazdy" | "ubrania" | "jedzenie" | "rosliny" | "budowle" | "naczynia";

export interface PictureCategoryInfo {
  id: PictureCategory;
  name: string;
  /** Ids of the families (`SHADOW_FAMILIES`) whose pictures belong to the category. */
  familyIds: readonly string[];
}

export const PICTURE_CATEGORIES: readonly PictureCategoryInfo[] = [
  { id: "zwierzeta", name: "Zwierzęta", familyIds: ["zwierzeta", "psy", "koty", "zwierzatka", "dinozaury"] },
  { id: "ptaki-owady", name: "Ptaki i owady", familyIds: ["ptaki", "motyle", "chrzaszcze"] },
  {
    id: "morze",
    name: "Morze",
    familyIds: ["ryby-tropikalne", "morskie-kawaii", "plaszczki", "morskie-wydluzone", "kraby"],
  },
  { id: "pojazdy", name: "Pojazdy", familyIds: ["auta", "autka", "pojazdy-specjalne", "lokomotywy", "lodki"] },
  { id: "ubrania", name: "Ubrania", familyIds: ["ubrania", "korony", "kapelusze"] },
  { id: "jedzenie", name: "Jedzenie", familyIds: ["owoce", "warzywa", "owoce-lata"] },
  { id: "rosliny", name: "Rośliny", familyIds: ["kwiaty", "drzewa", "kaktusy"] },
  { id: "budowle", name: "Domy i budowle", familyIds: ["domki", "wieze"] },
  { id: "naczynia", name: "Naczynia", familyIds: ["kubki", "czajniki", "konewki"] },
];

/** Smallest difference of two shadows in one row, as a share of the outline (the shadows card uses the same bar). */
export const MIN_PICTURE_SHADOW_DIFFERENCE = MIN_SHADOW_DIFFERENCE;

const BY_ID = new Map<PictureCategory, PictureCategoryInfo>(PICTURE_CATEGORIES.map((info) => [info.id, info]));

const POOLS = new Map<PictureCategory, readonly ShadowPicture[]>(
  PICTURE_CATEGORIES.map((info) => [
    info.id,
    info.familyIds.flatMap((familyId) => {
      const family = SHADOW_FAMILIES.find((candidate) => candidate.id === familyId);
      if (family === undefined) {
        throw new Error(`Picture category ${info.id}: unknown family ${familyId}`);
      }
      return family.pictures;
    }),
  ]),
);

const CATEGORY_OF = new Map<string, PictureCategory>(
  [...POOLS].flatMap(([category, pictures]) => pictures.map((picture) => [picture.id, category] as const)),
);

export function pictureCategoryInfo(id: PictureCategory): PictureCategoryInfo {
  const info = BY_ID.get(id);
  if (info === undefined) {
    throw new Error(`Unknown picture category ${id}`);
  }
  return info;
}

/** The pictures of a category, in family order. */
export function picturesOfCategory(id: PictureCategory): readonly ShadowPicture[] {
  return POOLS.get(id) ?? [];
}

/** The category of a picture of the shadows catalog, or undefined when the picture is outside the rule. */
export function pictureCategoryOf(pictureId: string): PictureCategory | undefined {
  return CATEGORY_OF.get(pictureId);
}

/** The family of a picture of the category rule (the same catalog lookup the shadows card uses). */
export function pictureFamilyId(pictureId: string): string | undefined {
  return familyOfPicture(pictureId)?.id;
}

const MASKS = new Map<string, boolean[]>();

function maskOf(pictureId: string): boolean[] {
  let mask = MASKS.get(pictureId);
  if (mask === undefined) {
    const picture = shadowPictureById(pictureId);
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
