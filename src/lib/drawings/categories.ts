/**
 * The families of the card drawings (`catalog.ts`) grouped into categories that do not overlap (no fish among animals). The cards that draw
 * their pictures from the catalog by category read them here. Families that fit no category stay out.
 */
import type { ShadowPicture } from "../shadows/picture-format.ts";
import { CARD_FAMILIES } from "./catalog.ts";

export type PictureCategory =
  "zwierzeta" | "ptaki-owady" | "morze" | "pojazdy" | "ubrania" | "jedzenie" | "rosliny" | "budowle" | "naczynia";

export interface PictureCategoryInfo {
  id: PictureCategory;
  name: string;
  /** Ids of the families (`CARD_FAMILIES`) whose pictures belong to the category. */
  familyIds: readonly string[];
}

export const PICTURE_CATEGORIES: readonly PictureCategoryInfo[] = [
  {
    id: "zwierzeta",
    name: "Zwierzęta",
    familyIds: ["zwierzeta", "psy", "koty", "zwierzatka", "dinozaury", "zwierzeta-swiata"],
  },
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

const BY_ID = new Map<PictureCategory, PictureCategoryInfo>(PICTURE_CATEGORIES.map((info) => [info.id, info]));

const POOLS = new Map<PictureCategory, readonly ShadowPicture[]>(
  PICTURE_CATEGORIES.map((info) => [
    info.id,
    info.familyIds.flatMap((familyId) => {
      const family = CARD_FAMILIES.find((candidate) => candidate.id === familyId);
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

/** The category of a card drawing, or undefined when the picture is outside the rule. */
export function pictureCategoryOf(pictureId: string): PictureCategory | undefined {
  return CATEGORY_OF.get(pictureId);
}
