// The drawings of the goods: the ones drawn for "Sklepik" only and the ones it shares with the drawing catalog.
import { cardDrawingById } from "../drawings/catalog.ts";
import { sheetPicture } from "../drawings/gray.ts";
import type { ShadowPicture } from "../shadows/picture-format.ts";
import { shadowDifference, shadowMask } from "../shadows/raster.ts";
import { SHOP_DRAWING_DATA } from "./pictures.data.ts";

const OWN = new Map<string, ShadowPicture>(
  SHOP_DRAWING_DATA.map(({ id, mask }) => [
    id,
    { id, label: id, shapes: [], raster: { image: `/drawings/${id}.png`, shadow: `/drawings/${id}-cien.png`, mask } },
  ]),
);

/** The drawing with this id, or undefined. */
export function shopDrawingById(id: string): ShadowPicture | undefined {
  return OWN.get(id) ?? cardDrawingById(id);
}

/** The drawing as the sheet shows it: in colors, or as its gray copy. */
export function shopSheetPicture(id: string, colors: boolean): ShadowPicture | undefined {
  const picture = shopDrawingById(id);
  return picture && sheetPicture(picture, colors);
}

const masks = new Map<string, boolean[]>();
const differences = new Map<string, number>();

function maskOf(id: string): boolean[] {
  let mask = masks.get(id);
  if (mask === undefined) {
    const picture = shopDrawingById(id);
    if (picture === undefined) throw new Error(`Unknown shop drawing ${id}`);
    mask = shadowMask(picture);
    masks.set(id, mask);
  }
  return mask;
}

/** How much the shadows of two drawings differ; remembered, as it is the costliest step of drawing a card. */
export function shopShadowDifference(leftId: string, rightId: string): number {
  const key = leftId < rightId ? `${leftId}|${rightId}` : `${rightId}|${leftId}`;
  let difference = differences.get(key);
  if (difference === undefined) {
    difference = shadowDifference(maskOf(leftId), maskOf(rightId));
    differences.set(key, difference);
  }
  return difference;
}
