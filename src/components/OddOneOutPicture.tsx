import { PictureInField } from "@/components/ShadowPicture";
import { cardDrawingById } from "@/lib/drawings/catalog";
import { sheetPicture } from "@/lib/drawings/gray";
import { groupLayout, iconSize, shapeDrawSize } from "@/lib/odd-one-out/layout";
import { itemDrawing, type OddItem } from "@/lib/odd-one-out/rules";
import { ODD_ONE_OUT_SHEET } from "@/lib/odd-one-out/sheet";
import { sudokuShapePath } from "@/lib/sudoku/shapes";

/**
 * One picture of a row, centered on (cx, cy) in a slot of side `slot`: a die-like group of shapes or a drawing
 * (an icon or a picture).
 * `scale` is 1 for a big picture and the level's small ratio for a small one.
 */
export function OddOneOutPicture({
  item,
  cx,
  cy,
  slot,
  scale,
  colors,
}: {
  item: OddItem;
  cx: number;
  cy: number;
  slot: number;
  scale: number;
  /** Colors on: a drawing shows in color; off, as its gray copy. */
  colors: boolean;
}) {
  const drawing = itemDrawing(item);
  if (drawing !== undefined) {
    const picture = cardDrawingById(drawing);
    if (picture === undefined) {
      return null;
    }
    const size = iconSize(slot, scale);
    const field = { x: cx - size / 2, y: cy - size / 2, size };
    return (
      <g data-icon={item.icon ?? undefined}>
        <PictureInField picture={sheetPicture(picture, colors)} field={field} shadow={false} marked={false} />
      </g>
    );
  }
  if (item.shape === null) {
    return null;
  }
  const sheet = ODD_ONE_OUT_SHEET;
  const group = groupLayout(item.count, slot, scale);
  const filled = item.crayon !== null;
  const strokeWidth = filled ? sheet.filledStroke : Math.max(sheet.shapeStrokeMin, group.unit * sheet.shapeStrokeRatio);

  return (
    <>
      {group.points.map((point, index) => (
        <path
          key={index}
          d={sudokuShapePath(
            item.shape ?? "circle",
            cx + point.x,
            cy + point.y,
            shapeDrawSize(item.shape ?? "circle", group.unit),
          )}
          fill={item.crayon === null ? "var(--card)" : `var(--symmetry-${item.crayon})`}
          stroke="var(--foreground)"
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
      ))}
    </>
  );
}
