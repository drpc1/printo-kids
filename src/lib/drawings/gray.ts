// The gray copies of the drawings, shown by "Policz", "Który nie pasuje", "Od najmniejszego" and "Sklepik" with colors
// off. They are files made by scripts/drawings-gray.mjs, not a CSS or SVG filter, so print does not depend on filters.
import type { ShadowPicture } from "../shadows/picture-format.ts";

/** The path of the gray copy of an image drawing. */
export function grayImage(raster: { image: string }): string {
  return raster.image.replace(/\.png$/, "-szary.png");
}

/** The drawing as a sheet shows it: in colors, or as its gray copy. */
export function sheetPicture(picture: ShadowPicture, colors: boolean): ShadowPicture {
  if (colors || picture.raster === undefined) return picture;
  return { ...picture, raster: { ...picture.raster, image: grayImage(picture.raster) } };
}
