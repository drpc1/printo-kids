/**
 * The zoom of a game board (PRD US-52, glossary "Przybliżenie planszy"): on a screen where a cell is smaller than about
 * 40 px a tap on an empty field zooms the board around it to a cell of about 48 px; a finger pans, two fingers zoom,
 * the magnifier button goes back to the whole board. Pure math over px of the board's container, so the gestures in
 * the component stay thin; nothing here knows a card.
 *
 * The board's layer is drawn with `translate(x, y) scale(scale)` from its top left corner, so a point `p` of the
 * container at scale 1 is drawn at `p * scale + (x, y)`. At scale 1 the board does not fill the container: the SVG is
 * fitted (`meet`), with empty bands at the sides or above and below, so every function takes the board's rectangle too.
 */

export interface ZoomView {
  readonly scale: number;
  /** Shift of the layer in px of the container. */
  readonly x: number;
  readonly y: number;
}

export interface ZoomBox {
  readonly width: number;
  readonly height: number;
}

export interface ZoomRect extends ZoomBox {
  readonly x: number;
  readonly y: number;
}

export interface ZoomFrame {
  /** The container, px. */
  readonly box: ZoomBox;
  /** The board inside the container at scale 1, px (see `fitBoard`). */
  readonly board: ZoomRect;
}

export interface ZoomPoint {
  readonly x: number;
  readonly y: number;
}

export const WHOLE_BOARD: ZoomView = { scale: 1, x: 0, y: 0 };

/** A cell smaller than this on screen zooms the board when its empty field is tapped. */
export const ZOOM_BELOW_PX = 40;
/** The cell a tap zooms to. */
export const ZOOM_CELL_PX = 48;
/** The largest zoom: a 20 px cell (Level 7 on a phone held sideways) reaches 60 px. */
export const MAX_SCALE = 3;
/** Under this scale the board counts as whole: a pinch that nearly returns to it snaps back. */
const WHOLE_BELOW = 1.01;

/** The board of width over height `aspect` fitted into the container, centered (SVG `meet`). */
export function fitBoard(box: ZoomBox, aspect: number): ZoomRect {
  const width = Math.min(box.width, box.height * aspect);
  const height = width / aspect;
  return { x: (box.width - width) / 2, y: (box.height - height) / 2, width, height };
}

/** One axis: a board no larger than the container stays in its middle, a larger one leaves no empty edge. */
function clampAxis(shift: number, scale: number, start: number, size: number, room: number): number {
  const drawn = size * scale;
  if (drawn <= room) {
    return (room - drawn) / 2 - start * scale;
  }
  return Math.min(-start * scale, Math.max(room - drawn - start * scale, shift));
}

/** Keeps the scale within 1…`MAX_SCALE` and the board on screen (see `clampAxis`); nearly whole → `WHOLE_BOARD`. */
export function clampView(view: ZoomView, frame: ZoomFrame): ZoomView {
  const scale = Math.min(MAX_SCALE, Math.max(1, view.scale));
  if (scale < WHOLE_BELOW) {
    return WHOLE_BOARD;
  }
  const { box, board } = frame;
  return {
    scale,
    x: clampAxis(view.x, scale, board.x, board.width, box.width),
    y: clampAxis(view.y, scale, board.y, board.height, box.height),
  };
}

/** Whether the board is zoomed in (the magnifier button shows). */
export function isZoomed(view: ZoomView): boolean {
  return view.scale > 1;
}

/**
 * A tap on an empty field: `cellPx` is the cell's side at scale 1, `center` the field's middle in the container at
 * scale 1. A cell already at least `ZOOM_BELOW_PX` on screen leaves the view as it is; otherwise the board zooms so the
 * cell is `ZOOM_CELL_PX` (at most `MAX_SCALE`) with the field in the middle of the container, as far as the edges let.
 */
export function zoomToCell(view: ZoomView, cellPx: number, center: ZoomPoint, frame: ZoomFrame): ZoomView {
  if (cellPx * view.scale >= ZOOM_BELOW_PX) {
    return view;
  }
  const scale = Math.min(MAX_SCALE, ZOOM_CELL_PX / cellPx);
  return clampView(
    { scale, x: frame.box.width / 2 - center.x * scale, y: frame.box.height / 2 - center.y * scale },
    frame,
  );
}

/** Two fingers: the scale times `factor`, the board point under `point` (px of the container on screen) stays there. */
export function zoomAround(view: ZoomView, factor: number, point: ZoomPoint, frame: ZoomFrame): ZoomView {
  const scale = Math.min(MAX_SCALE, Math.max(1, view.scale * factor));
  const contentX = (point.x - view.x) / view.scale;
  const contentY = (point.y - view.y) / view.scale;
  return clampView({ scale, x: point.x - contentX * scale, y: point.y - contentY * scale }, frame);
}

/** A finger moving the zoomed board by `dx`, `dy` px. */
export function panBy(view: ZoomView, dx: number, dy: number, frame: ZoomFrame): ZoomView {
  return clampView({ ...view, x: view.x + dx, y: view.y + dy }, frame);
}
