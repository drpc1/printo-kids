import { drawingBounds } from "../drawings/bounds.ts";
import { CARD_FAMILIES } from "../drawings/catalog.ts";
import type { Cell } from "./measure.ts";

/**
 * The drawing families of "Brakujący element", by hand: somebody looked at every drawing for cutout flaws and the
 * family has no cartoon faces or poses. A family added to the catalog stays out until it is looked at and listed here.
 *
 * The card mixes three drawings, so they have to look alike. The user's decision of 2027-01-02 leaves out 18 families
 * whose style stands out next to the rest; they stay on the other cards.
 * Flat: dinozaury, lodki, konewki, drzewa, pojazdy-specjalne, psy, sport, szkola, meble.
 * With a thick black outline: chrzaszcze, korony, kapelusze, owoce-lata, letnie-rzeczy, lato-plaza, instrumenty,
 * ryby-tropikalne, rakiety.
 * Such a family may come back with new drawings in the target style, after somebody looks at their cutouts.
 *
 * After a change here run `npm run missing-piece:table`.
 */
export const MISSING_PIECE_FAMILIES: readonly string[] = [
  "kubki",
  "domki",
  "kwiaty",
  "owoce",
  "warzywa",
  "zwierzeta",
  "ubrania",
  "lokomotywy",
  "kaktusy",
  "parasole",
  "ptaki",
  "motyle",
  "czajniki",
  "auta",
  "wieze",
  "plaszczki",
  "morskie-wydluzone",
  "lody",
  "czapki",
  "buty",
  "narzedzia",
  "zwierzeta-farma",
  "zwierzeta-farma-2",
  "plaza",
  "plac-zabaw",
  "safari",
  "ogrod",
  "bajka",
  "podroz",
  "lisy",
  "zaby",
  "wiosenne-kwiaty",
  "wiosna-polska",
  "wianki",
  "bociany",
  "koty",
  "ser-2",
  "babeczka-2",
  "pizza-2",
  "pisanka-2",
  "szyszka-2",
  "zoladz-2",
  "chmura-2",
  "platek-2",
  "traktor-2",
  "ciezarowka-2",
  "ufo-2",
  "planeta-2",
  "kurtka-2",
  "iglo-2",
  "latarnia-2",
  "wiezowiec-2",
  "kosciol-2",
  "wiatrak-2",
  "pagoda-2",
  "blok-2",
];

/** Drawings left out of this card only: a visible cutout flaw, or a wrong piece that looks right in the hole. */
export const SKIPPED_PICTURES: ReadonlySet<string> = new Set([
  // A visible cutout flaw.
  "safari-5",
  "safari-8",
  "bajka-9",
  "parasole-7",
  "auta-8",
  "plaza-6",
  // A wrong piece goes on with a repeated pattern or adds a wheel that fits.
  "wianki-5",
  "auta-12",
  "pagoda-2",
  "szyszka-2",
  "blok-2",
  "lawenda-2",
]);

const FAMILY_OF = new Map<string, string>(
  CARD_FAMILIES.filter((family) => MISSING_PIECE_FAMILIES.includes(family.id)).flatMap((family) =>
    family.pictures
      .filter((picture) => !SKIPPED_PICTURES.has(picture.id))
      .map((picture) => [picture.id, family.id] as const),
  ),
);

/** Ids of the drawings the card may use. */
export const MISSING_PIECE_PICTURES: readonly string[] = [...FAMILY_OF.keys()];

/** The family of a drawing of this card; undefined for a drawing that may not appear on it. */
export function familyOfPicture(pictureId: string): string | undefined {
  return FAMILY_OF.get(pictureId);
}

/** A hole of the easy level (3×3 grid): a part of the thing that a child can name. */
export interface TellingPart {
  pictureId: string;
  cell: Cell;
  /** What is missing, in Polish; for people who read the list, never shown. */
  part: string;
  /** Pieces that pass the measures but look right in this hole, so they are never offered for it on a 3×3 grid. */
  without?: readonly Cell[];
}

export const TELLING_PARTS: readonly TellingPart[] = [
  { pictureId: "kubek-2", cell: { col: 2, row: 1 }, part: "ucho" },
  { pictureId: "filizanka-2", cell: { col: 2, row: 1 }, part: "ucho" },
  { pictureId: "garnuszek-2", cell: { col: 2, row: 1 }, part: "ucho" },
  { pictureId: "domek-wieza-2", cell: { col: 1, row: 2 }, part: "drzwi" },
  { pictureId: "baklazan-2", cell: { col: 2, row: 0 }, part: "ogonek" },
  { pictureId: "brokul-2", cell: { col: 1, row: 2 }, part: "łodyga" },
  { pictureId: "papryka-2", cell: { col: 1, row: 0 }, part: "ogonek" },
  { pictureId: "pomidor-2", cell: { col: 1, row: 0 }, part: "listki" },
  { pictureId: "mis-2", cell: { col: 1, row: 0 }, part: "buzia" },
  { pictureId: "slimak-2", cell: { col: 2, row: 1 }, part: "głowa" },
  { pictureId: "czapka-2", cell: { col: 1, row: 0 }, part: "pompon" },
  { pictureId: "lokomotywy-2", cell: { col: 1, row: 0 }, part: "dym" },
  { pictureId: "lokomotywy-3", cell: { col: 0, row: 1 }, part: "budka maszynisty" },
  { pictureId: "lokomotywy-8", cell: { col: 0, row: 1 }, part: "budka maszynisty" },
  { pictureId: "lokomotywy-12", cell: { col: 0, row: 1 }, part: "wagonik z węglem" },
  { pictureId: "parasole-6", cell: { col: 1, row: 1 }, part: "kokarda" },
  { pictureId: "ptaki-1", cell: { col: 2, row: 0 }, part: "głowa" },
  { pictureId: "ptaki-3", cell: { col: 2, row: 1 }, part: "głowa" },
  { pictureId: "ptaki-4", cell: { col: 2, row: 0 }, part: "dziób" },
  { pictureId: "ptaki-5", cell: { col: 2, row: 0 }, part: "głowa" },
  { pictureId: "ptaki-9", cell: { col: 2, row: 0 }, part: "dziób" },
  { pictureId: "motyle-3", cell: { col: 0, row: 0 }, part: "skrzydło" },
  { pictureId: "motyle-8", cell: { col: 2, row: 0 }, part: "skrzydło" },
  { pictureId: "czajniki-1", cell: { col: 2, row: 1 }, part: "dziobek" },
  { pictureId: "czajniki-3", cell: { col: 2, row: 1 }, part: "dziobek" },
  { pictureId: "czajniki-6", cell: { col: 2, row: 1 }, part: "dziobek" },
  { pictureId: "czajniki-9", cell: { col: 1, row: 0 }, part: "pokrywka" },
  { pictureId: "czajniki-7", cell: { col: 0, row: 1 }, part: "ucho" },
  { pictureId: "wieze-3", cell: { col: 1, row: 0 }, part: "flaga" },
  { pictureId: "wieze-4", cell: { col: 1, row: 1 }, part: "brama" },
  { pictureId: "wieze-6", cell: { col: 0, row: 0 }, part: "dach wieży" },
  { pictureId: "wieze-8", cell: { col: 1, row: 0 }, part: "dach wieży" },
  { pictureId: "lody-6", cell: { col: 1, row: 2 }, part: "wafelek" },
  { pictureId: "lody-8", cell: { col: 1, row: 2 }, part: "wafelek" },
  { pictureId: "czapki-1", cell: { col: 1, row: 0 }, part: "pompon" },
  { pictureId: "buty-7", cell: { col: 0, row: 2 }, part: "obcas" },
  { pictureId: "narzedzia-5", cell: { col: 2, row: 2 }, part: "miarka" },
  { pictureId: "zwierzeta-farma-1", cell: { col: 0, row: 0 }, part: "głowa" },
  { pictureId: "zwierzeta-farma-2", cell: { col: 2, row: 0 }, part: "ogon" },
  { pictureId: "zwierzeta-farma-3", cell: { col: 0, row: 0 }, part: "głowa" },
  { pictureId: "zwierzeta-farma-4", cell: { col: 0, row: 0 }, part: "głowa" },
  { pictureId: "zwierzeta-farma-6", cell: { col: 0, row: 0 }, part: "głowa" },
  { pictureId: "zwierzeta-farma-7", cell: { col: 0, row: 0 }, part: "głowa" },
  { pictureId: "zwierzeta-farma-9", cell: { col: 0, row: 0 }, part: "głowa" },
  { pictureId: "zwierzeta-farma-2-2", cell: { col: 2, row: 0 }, part: "głowa" },
  { pictureId: "zwierzeta-farma-2-5", cell: { col: 2, row: 0 }, part: "ogon" },
  { pictureId: "zwierzeta-farma-2-6", cell: { col: 0, row: 0 }, part: "głowa" },
  { pictureId: "zwierzeta-farma-2-7", cell: { col: 0, row: 0 }, part: "głowa" },
  { pictureId: "plaza-7", cell: { col: 2, row: 0 }, part: "rączka łopatki" },
  { pictureId: "plac-zabaw-2", cell: { col: 2, row: 1 }, part: "drabinka" },
  { pictureId: "plac-zabaw-8", cell: { col: 1, row: 2 }, part: "sprężyna" },
  { pictureId: "plac-zabaw-9", cell: { col: 0, row: 0 }, part: "głowa" },
  { pictureId: "safari-2", cell: { col: 0, row: 1 }, part: "głowa" },
  { pictureId: "safari-3", cell: { col: 0, row: 0 }, part: "głowa" },
  { pictureId: "safari-7", cell: { col: 1, row: 2 }, part: "nogi" },
  { pictureId: "ogrod-1", cell: { col: 0, row: 1 }, part: "sitko" },
  { pictureId: "ogrod-5", cell: { col: 1, row: 0 }, part: "listki" },
  { pictureId: "bajka-4", cell: { col: 1, row: 1 }, part: "kłódka" },
  { pictureId: "podroz-1", cell: { col: 1, row: 0 }, part: "rączka" },
  { pictureId: "podroz-2", cell: { col: 1, row: 1 }, part: "obiektyw" },
  { pictureId: "lisy-1", cell: { col: 2, row: 0 }, part: "głowa" },
  { pictureId: "lisy-8", cell: { col: 0, row: 0 }, part: "ogon" },
  { pictureId: "zaby-3", cell: { col: 2, row: 0 }, part: "głowa" },
  { pictureId: "wiosenne-kwiaty-2", cell: { col: 1, row: 0 }, part: "kwiat" },
  { pictureId: "wiosenne-kwiaty-8", cell: { col: 1, row: 0 }, part: "kwiat" },
  { pictureId: "wiosna-polska-1", cell: { col: 1, row: 2 }, part: "gniazdo" },
  { pictureId: "wianki-2", cell: { col: 1, row: 2 }, part: "kokarda" },
  { pictureId: "bociany-3", cell: { col: 1, row: 2 }, part: "nogi" },
  { pictureId: "koty-1", cell: { col: 2, row: 0 }, part: "głowa" },
  { pictureId: "koty-7", cell: { col: 0, row: 0 }, part: "ogon" },
  { pictureId: "zoladz-2", cell: { col: 2, row: 0 }, part: "liść" },
  { pictureId: "traktor-2", cell: { col: 0, row: 2 }, part: "duże koło", without: [{ col: 2, row: 2 }] },
  { pictureId: "ciezarowka-2", cell: { col: 0, row: 2 }, part: "koło" },
  { pictureId: "kurtka-2", cell: { col: 1, row: 0 }, part: "kaptur" },
];

/** The entry of the list for this hole of the 3×3 grid, or undefined. */
export function tellingPartAt(pictureId: string, hole: Cell): TellingPart | undefined {
  return TELLING_PARTS.find(
    (entry) => entry.pictureId === pictureId && entry.cell.col === hole.col && entry.cell.row === hole.row,
  );
}

/** Pixels of a drawing PNG (400×400) per unit of the 100×100 drawing box. */
export const PNG_PIXELS_PER_UNIT = 4;
const MARGIN = 2;
/** The 64×64 mask of the outline loses thin lines; these drawings get a wider margin so that the square keeps them. */
const WIDER_MARGIN: Readonly<Record<string, number>> = {
  "mysz-2": 8,
  "latarnia-2": 4,
  "pagoda-2": 4,
  "kukurydza-2": 3,
};

export interface PictureSquare {
  x: number;
  y: number;
  side: number;
}

/**
 * The square of the drawing box that the card shows and cuts into pieces: the outline of the drawing plus a margin,
 * centred, on whole PNG pixels. It may reach past the box, where the page is white. The table of pieces, the sheet and
 * the thumbnail all take it from here; another square would show pieces nobody measured.
 */
export function pictureSquare(pictureId: string): PictureSquare {
  const bounds = drawingBounds(pictureId);
  if (bounds === null) throw new Error(`missing piece: no outline of picture ${pictureId}`);
  const px = PNG_PIXELS_PER_UNIT;
  const outline = Math.max(bounds.x1 - bounds.x0, bounds.y1 - bounds.y0);
  const side = Math.round((outline + 2 * (WIDER_MARGIN[pictureId] ?? MARGIN)) * px);
  return {
    x: Math.round(((bounds.x0 + bounds.x1) * px - side) / 2) / px,
    y: Math.round(((bounds.y0 + bounds.y1) * px - side) / 2) / px,
    side: side / px,
  };
}
