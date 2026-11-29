import type { PictureColor, ShadowFamily, ShadowPicture } from "./picture-format.ts";
import { PICTURE_BOX } from "./picture-format.ts";
import { RASTER_COLOR_COUNTS } from "./pictures/kolory.data.ts";
import { MASK_SIZE, shadowMask, shapeContains } from "./raster.ts";

/**
 * The "look" of a family (PRD "Karta „Cienie””, GitHub 503): how different its pictures look at first glance, as the
 * product of two measures, each 0 for pictures that are alike and 1 for pictures that are not:
 *  - the shape measure (`familyShapeDifference`): the mean over all pairs of the blurred, size-normalised and
 *    best-aligned difference of two shadows, so thin parts (arms, masts) and a small shift do not count;
 *  - the color measure (`familyColorDifference`): the mean over all pairs of how little the color histograms of two
 *    drawings overlap, so a family of pictures in one color is hard and one in many colors is easy.
 * Used by tests only: the level of a family is data (families.ts), and a test pins it to this measure.
 */

/** Side of the canvas a shadow is normalised on. */
const CANVAS = 96;
/** The area a shadow is scaled to, in canvas cells. */
const AREA = 1600;
/** A cell of the blurred shadow stays when at least half of a (2·BLUR+1)² window is shadow. */
const BLUR = 3;
/** Scales of the second shadow tried against the first. */
const SCALES = [0.9, 0.95, 1, 1.05, 1.1] as const;
/** Shifts, in canvas cells, tried in x and in y. */
const SHIFTS = [-4, -2, 0, 2, 4] as const;
/** Color bins per channel. */
const BINS = 4;
/** A pixel whose largest channel is below this is outline or background and does not count. */
const MIN_CHANNEL = 70;

/** A palette color as 0–255 channels. */
export type Rgb = readonly [number, number, number];

function place(mask: readonly boolean[], scale: number): Uint8Array {
  let area = 0;
  let sumX = 0;
  let sumY = 0;
  for (let y = 0; y < MASK_SIZE; y++) {
    for (let x = 0; x < MASK_SIZE; x++) {
      if (mask[y * MASK_SIZE + x]) {
        area++;
        sumX += x;
        sumY += y;
      }
    }
  }
  const s = scale * Math.sqrt(AREA / area);
  const cx = sumX / area;
  const cy = sumY / area;
  const out = new Uint8Array(CANVAS * CANVAS);
  for (let v = 0; v < CANVAS; v++) {
    for (let u = 0; u < CANVAS; u++) {
      const x = Math.floor(cx + (u + 0.5 - CANVAS / 2) / s);
      const y = Math.floor(cy + (v + 0.5 - CANVAS / 2) / s);
      if (x >= 0 && y >= 0 && x < MASK_SIZE && y < MASK_SIZE && mask[y * MASK_SIZE + x]) out[v * CANVAS + u] = 1;
    }
  }
  return out;
}

function blur(mask: Uint8Array): Uint8Array {
  const out = new Uint8Array(CANVAS * CANVAS);
  const need = (2 * BLUR + 1) ** 2 / 2;
  for (let v = 0; v < CANVAS; v++) {
    for (let u = 0; u < CANVAS; u++) {
      let sum = 0;
      for (let y = v - BLUR; y <= v + BLUR; y++) {
        for (let x = u - BLUR; x <= u + BLUR; x++) {
          if (y >= 0 && x >= 0 && y < CANVAS && x < CANVAS) sum += mask[y * CANVAS + x];
        }
      }
      if (sum >= need) out[v * CANVAS + u] = 1;
    }
  }
  return out;
}

function xorOverUnion(a: Uint8Array, b: Uint8Array, dx: number, dy: number): number {
  let xor = 0;
  let union = 0;
  for (let v = 0; v < CANVAS; v++) {
    const bv = v - dy;
    for (let u = 0; u < CANVAS; u++) {
      const inA = a[v * CANVAS + u];
      const bu = u - dx;
      const inB = bv >= 0 && bv < CANVAS && bu >= 0 && bu < CANVAS ? b[bv * CANVAS + bu] : 0;
      if (inA !== inB) xor++;
      if (inA || inB) union++;
    }
  }
  return union === 0 ? 0 : xor / union;
}

/** The blurred shadow of a picture at each of SCALES, kept per picture so a pair costs no new blurring. */
const blurred = new Map<string, Uint8Array[]>();

function blurredScales(picture: ShadowPicture): Uint8Array[] {
  let scales = blurred.get(picture.id);
  if (scales === undefined) {
    const mask = shadowMask(picture);
    scales = SCALES.map((scale) => blur(place(mask, scale)));
    blurred.set(picture.id, scales);
  }
  return scales;
}

/**
 * How different the shadows of two pictures look: the first at scale 1, the second at each of SCALES and shifted,
 * the best match wins. Not symmetric (the first stays at scale 1), so callers take i < j in catalog order.
 */
export function shapeDifference(a: ShadowPicture, b: ShadowPicture): number {
  const first = blurredScales(a)[SCALES.indexOf(1)];
  let best = Number.POSITIVE_INFINITY;
  for (const second of blurredScales(b)) {
    for (const dy of SHIFTS) {
      for (const dx of SHIFTS) best = Math.min(best, xorOverUnion(first, second, dx, dy));
    }
  }
  return best;
}

/** The mean `shapeDifference` over all pairs i < j of the family. */
export function familyShapeDifference(family: ShadowFamily): number {
  let sum = 0;
  let pairs = 0;
  for (let i = 0; i < family.pictures.length; i++) {
    for (let j = i + 1; j < family.pictures.length; j++) {
      sum += shapeDifference(family.pictures[i], family.pictures[j]);
      pairs++;
    }
  }
  return sum / pairs;
}

function binOf([r, g, b]: Rgb): number {
  return (
    Math.floor((r * BINS) / 256) * BINS * BINS + Math.floor((g * BINS) / 256) * BINS + Math.floor((b * BINS) / 256)
  );
}

/**
 * Shares of the drawing in each color bin. A raster picture is read from the data of scripts/shadows-colors.mjs, a
 * vector one is drawn here on the 64×64 grid from the palette (a later shape lies over an earlier one).
 */
export function colorHistogram(picture: ShadowPicture, palette: Readonly<Record<PictureColor, Rgb>>): Float64Array {
  const histogram = new Float64Array(BINS ** 3);
  if (picture.raster !== undefined) {
    if (!Object.hasOwn(RASTER_COLOR_COUNTS, picture.id)) {
      throw new Error(`No color data for ${picture.id}: run scripts/shadows-colors.mjs`);
    }
    const counts = RASTER_COLOR_COUNTS[picture.id];
    for (const [bin, count] of Object.entries(counts)) histogram[Number(bin)] = count;
  } else {
    const tests = picture.shapes.map((shape) => ({ inside: shapeContains(shape), bin: palette[shape.paint] }));
    for (let y = 0; y < MASK_SIZE; y++) {
      for (let x = 0; x < MASK_SIZE; x++) {
        const px = ((x + 0.5) * PICTURE_BOX) / MASK_SIZE;
        const py = ((y + 0.5) * PICTURE_BOX) / MASK_SIZE;
        let color: Rgb | undefined;
        for (const test of tests) if (test.inside(px, py)) color = test.bin;
        if (color !== undefined && Math.max(...color) >= MIN_CHANNEL) histogram[binOf(color)]++;
      }
    }
  }
  const total = histogram.reduce((sum, count) => sum + count, 0);
  if (total > 0) for (let k = 0; k < histogram.length; k++) histogram[k] /= total;
  return histogram;
}

/** 1 minus how much two histograms overlap. */
export function colorDifference(a: Float64Array, b: Float64Array): number {
  let overlap = 0;
  for (let k = 0; k < a.length; k++) overlap += Math.min(a[k], b[k]);
  return 1 - overlap;
}

/** The mean `colorDifference` over all pairs of the family. */
export function familyColorDifference(family: ShadowFamily, palette: Readonly<Record<PictureColor, Rgb>>): number {
  const histograms = family.pictures.map((picture) => colorHistogram(picture, palette));
  let sum = 0;
  let pairs = 0;
  for (let i = 0; i < histograms.length; i++) {
    for (let j = i + 1; j < histograms.length; j++) {
      sum += colorDifference(histograms[i], histograms[j]);
      pairs++;
    }
  }
  return sum / pairs;
}

/** How different a family looks: shape measure × color measure; low means a hard family. */
export function familyLook(family: ShadowFamily, palette: Readonly<Record<PictureColor, Rgb>>): number {
  return familyShapeDifference(family) * familyColorDifference(family, palette);
}
