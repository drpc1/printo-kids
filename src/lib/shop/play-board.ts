import { MONEY_SHEET } from "../money/sheet.ts";
import type { ShopLevel, ShopLevelId } from "./levels.ts";

/**
 * The board of the "Sklepik" game view (PRD US-62), in board units (about 1 px on a phone 360 px wide): the good with
 * its price tag on the left, the pile of money on the right, a dot on the inner side of each. Values from the mockup
 * (context/changes/shop-on-screen/makieta.tsx). On an upright screen the tag stands under the good, which leaves room for
 * the lines; on a wide one (`play-wide`) there is width to spare, so it stands beside the good, as on paper. The wide
 * board is no wider than a 4:3 tablet turned sideways takes with room left for ✓ beside it.
 */
const WIDTH = { upright: 342, wide: 415 };
/** Room around the board for the selection and cursor rings. */
const MARGIN = 3;
/** Space between two rows, taken from the row height. */
const ROW_GAP = 6;
const FRAME_MAX_WIDTH = 160;
/** The tallest pile of any card, in units of the pile (`layoutPile`). */
const PILE_HEIGHT = 23.5;
const DOT_GAP = 12;
/** Upright: the tag under the drawing. */
const UNDER = { pictureX: 4, tag: { width: 56, height: 25 } };
/** Wide: the tag beside the drawing. */
const BESIDE = { pictureMaxSize: 72, pictureRowSpace: 8, tag: { width: 58, height: 28 }, tagGap: 4 };

/**
 * Room inside the frame in units of the pile: on Level 1 two or three coins in a row, so the coins are bigger; higher
 * levels need three notes in a row. One per level, so the size of the coins says nothing about the pile.
 */
const INNER_WIDTH: Record<ShopLevelId, number> = { poziom1: 38, poziom2: 58, poziom3: 58, poziom4: 58 };

/**
 * A coin under this many pixels across is too small to read the value printed on its colored picture, so the picture
 * gets a big digit. Measured on screen, not by device: on phones up to 440 px wide the widest coin is about 41 px
 * (Level 1, upright), on tablets and computers the smallest is about 43 px (Level 4, a laptop or a tablet sideways
 * with the browser's bars).
 */
const READABLE_COIN = 42;

export interface ShopPlayBoardLayout {
  width: number;
  height: number;
  margin: number;
  rowHeight: number;
  /** Width over height of the board with its margin, for `PlayShell` `boardAspect`. */
  aspect: number;
  /** The field of the drawing; `dy` moves its centre from the centre of the row. */
  picture: { x: number; size: number; dy: number };
  /** The price tag, with a pointed left end. */
  tag: { x: number; width: number; height: number; dy: number };
  /** The pile frame in board units; the pile is drawn inside `scale(pieceScale)`. */
  frame: { x: number; width: number; height: number };
  pieceScale: number;
  /** The dots the lines join: next to the goods and next to the frames. */
  fromX: number;
  toX: number;
  dotRadius: number;
  lineWidth: number;
  /** With the eraser picked, how far from a line a tap still takes it off. */
  lineHitRadius: number;
}

/** The picture and the tag of one row, and where they stand. */
function goodOfRow(rowHeight: number, wide: boolean): Pick<ShopPlayBoardLayout, "picture" | "tag"> {
  if (wide) {
    const size = Math.min(BESIDE.pictureMaxSize, rowHeight - BESIDE.pictureRowSpace);
    return { picture: { x: 0, size, dy: 0 }, tag: { x: size + BESIDE.tagGap, ...BESIDE.tag, dy: 0 } };
  }
  const { pictureX, tag } = UNDER;
  const size = rowHeight - ROW_GAP - tag.height - 1;
  return {
    picture: { x: pictureX, size, dy: -(tag.height + 1) / 2 },
    tag: { x: pictureX + size / 2 - tag.width / 2, ...tag, dy: (rowHeight - ROW_GAP) / 2 - tag.height / 2 },
  };
}

export function shopPlayBoard(level: ShopLevel, wide: boolean): ShopPlayBoardLayout {
  const rowHeight = level.pairCount === 4 ? 96 : 78;
  const padding = 2 * MONEY_SHEET.pilePadding;
  const unitWidth = INNER_WIDTH[level.id] + padding;
  const unitHeight = PILE_HEIGHT + padding;
  const pieceScale = Math.min(FRAME_MAX_WIDTH / unitWidth, (rowHeight - ROW_GAP) / unitHeight);
  const frameWidth = unitWidth * pieceScale;
  const width = wide ? WIDTH.wide : WIDTH.upright;
  const { picture, tag } = goodOfRow(rowHeight, wide);
  const height = level.pairCount * rowHeight;

  return {
    width,
    height,
    margin: MARGIN,
    rowHeight,
    aspect: (width + 2 * MARGIN) / (height + 2 * MARGIN),
    picture,
    tag,
    frame: { x: width - frameWidth, width: frameWidth, height: unitHeight * pieceScale },
    pieceScale,
    fromX: Math.max(picture.x + picture.size, tag.x + tag.width) + DOT_GAP,
    toX: width - frameWidth - DOT_GAP,
    dotRadius: 6,
    lineWidth: 7,
    lineHitRadius: 22,
  };
}

/** Whether the coins are too small to read on a board drawn in a box of `box` pixels (the board keeps its shape in it). */
export function coinsTooSmall(layout: ShopPlayBoardLayout, box: { width: number; height: number }): boolean {
  const pixels = Math.min(
    box.width / (layout.width + 2 * layout.margin),
    box.height / (layout.height + 2 * layout.margin),
  );
  return MONEY_SHEET.coinDiameter * layout.pieceScale * pixels < READABLE_COIN;
}
