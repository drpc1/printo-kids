import { PictureInField } from "@/components/ShadowPicture";
import { PICTURE_BOX } from "@/lib/shadows/picture-format";
import { cardDrawingById } from "@/lib/drawings/catalog";
import { drawingBounds } from "@/lib/drawings/bounds";
import { sheetPicture } from "@/lib/drawings/gray";
import { SIZE_ORDER_SHEET } from "@/lib/size-order/sheet";
import type { SizeOrderPicture } from "@/lib/size-order/types";
import { sudokuShapePath } from "@/lib/sudoku/shapes";

/**
 * A card drawing as tall as `height` (its shadow's box), centred on `cx`, standing on `baseline`. With
 * colors on it keeps its own colors, so the row's crayon does not touch it; with colors off it is its gray copy.
 */
function DrawingPicture({
  drawingId,
  cx,
  baseline,
  height,
  colors,
}: {
  drawingId: string;
  cx: number;
  baseline: number;
  height: number;
  colors: boolean;
}) {
  const picture = cardDrawingById(drawingId);
  const bounds = drawingBounds(drawingId);
  if (picture === undefined || bounds === null) {
    return null;
  }
  const factor = height / (bounds.y1 - bounds.y0);
  const field = {
    x: cx - ((bounds.x0 + bounds.x1) / 2) * factor,
    y: baseline - bounds.y1 * factor,
    size: PICTURE_BOX * factor,
  };
  return <PictureInField picture={sheetPicture(picture, colors)} field={field} shadow={false} marked={false} />;
}

/**
 * One picture of a row of the "Od najmniejszego" card (a sudoku shape or a card drawing),
 * `height` tall, centred on `cx` and standing on `baseline`. The printed sheet and the game view draw it the same way:
 * `ink` is the crayon of the row (or the foreground without colors), a drawing keeps its own colors with colors on and
 * is its gray copy without them.
 */
export function SizeOrderRowPicture({
  picture,
  cx,
  baseline,
  height,
  ink,
  colors,
}: {
  picture: SizeOrderPicture;
  cx: number;
  baseline: number;
  height: number;
  ink: string;
  colors: boolean;
}) {
  if (picture.kind === "drawing") {
    return <DrawingPicture drawingId={picture.id} cx={cx} baseline={baseline} height={height} colors={colors} />;
  }
  return (
    <path
      d={sudokuShapePath(picture.id, cx, baseline - height / 2, height - SIZE_ORDER_SHEET.shapeStroke)}
      fill={colors ? ink : "var(--card)"}
      stroke={ink}
      strokeWidth={SIZE_ORDER_SHEET.shapeStroke}
      strokeLinejoin="round"
    />
  );
}
