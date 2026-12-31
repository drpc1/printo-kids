import { PIECES, type MoneyCurrencyId } from "../money/currencies.ts";
import { layoutPile, type MoneyPileArea } from "../money/layout.ts";
import { MONEY_SHEET } from "../money/sheet.ts";
import type { ShopCard } from "./types.ts";
import { shopLevelById, type ShopLevel } from "./levels.ts";
import { SHOP_SHEET } from "./sheet.ts";

/** Slack for floating point error at the edge of the margin. */
const EPSILON = 1e-6;

export interface ShopBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ShopRowLayout {
  /** Vertical centre of the row: the picture, the tag, the dots and the frame stand on it. */
  cy: number;
  /** The square field of the drawing of the good. */
  picture: { x: number; y: number; size: number };
  tag: ShopBox;
  tagHole: { cx: number; cy: number };
  price: { x: number; y: number };
  dotLeft: { cx: number; cy: number };
  dotRight: { cx: number; cy: number };
  /** The pile frame in page units; `shopPileArea` gives what `MoneyPile` draws inside `scale(pieceScale)`. */
  frame: ShopBox;
}

export interface ShopSheetLayout {
  page: { width: number; height: number };
  /** The instruction: the speech band with a character, the plain line without one. */
  band: { y: number; height: number };
  dotRadius: number;
  pieceScale: number;
  rows: ShopRowLayout[];
}

/** The frame as `MoneyPile` takes it: at the origin and divided by the scale, so the pieces grow with the group. */
export function shopPileArea(frame: ShopBox, pieceScale: number): MoneyPileArea {
  const width = frame.width / pieceScale;
  const height = frame.height / pieceScale;
  const padding = 2 * MONEY_SHEET.pilePadding;
  return { x: 0, y: 0, width, height, innerWidth: width - padding, innerHeight: height - padding };
}

function rowHeight(level: ShopLevel, instructionBoxHeight: number): number {
  const top = SHOP_SHEET.inset + instructionBoxHeight + SHOP_SHEET.bandGap;
  return (SHOP_SHEET.pageHeight - SHOP_SHEET.inset - top) / level.pairCount;
}

function fitsFrame(pile: readonly number[], currency: MoneyCurrencyId, level: ShopLevel, frameHeight: number): boolean {
  if (!pile.every((value) => PIECES[currency].some((piece) => piece.value === value))) return false;
  const frame = { x: 0, y: 0, width: SHOP_SHEET.frameWidth, height: frameHeight };
  const area = shopPileArea(frame, level.pieceScale);
  return layoutPile(pile, area.innerWidth, currency).height <= area.innerHeight + EPSILON;
}

/**
 * Whether the pile fits its frame on a sheet of the level. It counts with the speech band, the tallest instruction, so
 * a card stays legal with and without a character. False for a value the currency does not have.
 */
export function pileFits(pile: readonly number[], currency: MoneyCurrencyId, level: ShopLevel): boolean {
  return fitsFrame(pile, currency, level, rowHeight(level, SHOP_SHEET.bandHeight) - SHOP_SHEET.rowGap);
}

/** The price tag as an SVG path: a rectangle with rounded right corners and a pointed left end. */
export function shopTagPath({ tag, cy }: ShopRowLayout): string {
  const { x, y, width, height } = tag;
  const right = x + width;
  const bottom = y + height;
  const corner = SHOP_SHEET.tagCorner;
  return [
    `M ${x} ${cy}`,
    `L ${x + SHOP_SHEET.tagPoint} ${y}`,
    `H ${right - corner}`,
    `Q ${right} ${y} ${right} ${y + corner}`,
    `V ${bottom - corner}`,
    `Q ${right} ${bottom} ${right - corner} ${bottom}`,
    `H ${x + SHOP_SHEET.tagPoint}`,
    "Z",
  ].join(" ");
}

/**
 * Places the instruction and the pairs: rows spread evenly from under the instruction to the bottom margin, the good
 * and its price tag on the left, the pile of `pileOrder` on the right, a dot on the inner side of each. Throws when
 * something would cross the 10 mm margin or a pile would not fit its frame.
 */
export function layoutShopSheet(card: ShopCard, instructionBoxHeight: number): ShopSheetLayout {
  const sheet = SHOP_SHEET;
  const level = shopLevelById(card.levelId);
  const areaTop = sheet.inset + instructionBoxHeight + sheet.bandGap;
  const height = rowHeight(level, instructionBoxHeight);
  const frameHeight = height - sheet.rowGap;
  const size = Math.min(sheet.pictureMaxSize, height - sheet.pictureRowSpace);
  const frameX = sheet.pageWidth - sheet.inset - sheet.frameWidth;

  const rows = card.pileOrder.map((pileIndex, index): ShopRowLayout => {
    const cy = areaTop + (index + 0.5) * height;
    if (!fitsFrame(card.piles[pileIndex], card.currency, level, frameHeight)) {
      throw new Error(`shop: the pile of row ${index + 1} does not fit its frame`);
    }
    return {
      cy,
      picture: { x: sheet.pictureCx - size / 2, y: cy - size / 2, size },
      tag: {
        x: sheet.tagLeft,
        y: cy - sheet.tagHeight / 2,
        width: sheet.tagRight - sheet.tagLeft,
        height: sheet.tagHeight,
      },
      tagHole: { cx: sheet.tagHoleCx, cy },
      price: { x: sheet.priceCx, y: cy + sheet.priceBaseline },
      dotLeft: { cx: sheet.dotLeftCx, cy },
      dotRight: { cx: frameX - sheet.frameDotGap, cy },
      frame: { x: frameX, y: cy - frameHeight / 2, width: sheet.frameWidth, height: frameHeight },
    };
  });

  const inside = ({ x, y, width, height: boxHeight }: ShopBox): boolean =>
    width > 0 &&
    boxHeight > 0 &&
    x >= sheet.inset - EPSILON &&
    y >= sheet.inset - EPSILON &&
    x + width <= sheet.pageWidth - sheet.inset + EPSILON &&
    y + boxHeight <= sheet.pageHeight - sheet.inset + EPSILON;
  const boxes = rows.flatMap((row) => [
    { x: row.picture.x, y: row.picture.y, width: row.picture.size, height: row.picture.size },
    row.tag,
    row.frame,
  ]);
  if (!boxes.every(inside)) {
    throw new Error(`shop: the rows cross the ${sheet.inset} mm page margin`);
  }

  return {
    page: { width: sheet.pageWidth, height: sheet.pageHeight },
    band: { y: sheet.inset, height: instructionBoxHeight },
    dotRadius: sheet.dotRadius,
    pieceScale: level.pieceScale,
    rows,
  };
}
