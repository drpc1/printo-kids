// Pixels of the drawings of "Brakujący element", for the table script and the test that checks the table. `sharp` only
// decodes the PNG, which is lossless; the scaling is in src/lib/missing-piece/measure.ts, so every system gets the same
// numbers.
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { cardDrawingById } from "../src/lib/drawings/catalog.ts";
import { grayOf, scaleSquare } from "../src/lib/missing-piece/measure.ts";
import { pictureSquare, PNG_PIXELS_PER_UNIT } from "../src/lib/missing-piece/pictures.ts";

const publicDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "../public");
const PNG_SIZE = 100 * PNG_PIXELS_PER_UNIT;

/**
 * RGBA bytes of the PNG of a drawing, 400×400.
 * @param {string} pictureId
 * @returns {Promise<Uint8Array>}
 */
export async function decodeDrawing(pictureId) {
  const image = cardDrawingById(pictureId)?.raster?.image;
  if (image === undefined) throw new Error(`missing piece: picture ${pictureId} has no PNG`);
  const { data, info } = await sharp(path.join(publicDir, image))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  if (info.width !== PNG_SIZE || info.height !== PNG_SIZE || info.channels !== 4) {
    throw new Error(`missing piece: picture ${pictureId} is not a ${PNG_SIZE}×${PNG_SIZE} PNG`);
  }
  return data;
}

/** @param {string} pictureId */
function squareInPixels(pictureId) {
  const { x, y, side } = pictureSquare(pictureId);
  return { left: x * PNG_PIXELS_PER_UNIT, top: y * PNG_PIXELS_PER_UNIT, side: side * PNG_PIXELS_PER_UNIT };
}

/**
 * The picture square as measure.ts takes it: 96×96, in color and in gray.
 * @param {string} pictureId
 * @param {Uint8Array} rgba from `decodeDrawing`
 */
export function picturePixels(pictureId, rgba) {
  const color = scaleSquare(rgba, PNG_SIZE, squareInPixels(pictureId));
  return { color, gray: grayOf(color) };
}

/**
 * How many clearly visible pixels of the drawing lie outside its picture square.
 * @param {string} pictureId
 * @param {Uint8Array} rgba from `decodeDrawing`
 */
export function inkOutsideSquare(pictureId, rgba) {
  const { left, top, side } = squareInPixels(pictureId);
  let count = 0;
  for (let y = 0; y < PNG_SIZE; y++) {
    for (let x = 0; x < PNG_SIZE; x++) {
      if (x >= left && x < left + side && y >= top && y < top + side) continue;
      const i = (y * PNG_SIZE + x) * 4;
      if (rgba[i + 3] >= 64 && Math.min(rgba[i], rgba[i + 1], rgba[i + 2]) < 230) count++;
    }
  }
  return count;
}
