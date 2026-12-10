import { PictureInField } from "@/components/ShadowPicture";
import { iconById, type IconFigure } from "@/lib/odd-one-out/icons";
import { PICTURE_BOX } from "@/lib/shadows/picture-format";
import { shadowPictureById } from "@/lib/shadows/families";
import { drawingBounds } from "@/lib/size-order/drawings";
import { iconBounds } from "@/lib/size-order/layout";
import { SIZE_ORDER_SHEET } from "@/lib/size-order/sheet";
import type { SizeOrderPicture } from "@/lib/size-order/types";
import { sudokuShapePath } from "@/lib/sudoku/shapes";

/** One figure of an icon: ink in the ink color of the row, paper (the white details) as the card. */
function Figure({ figure, ink }: { figure: IconFigure; ink: string }) {
  const color = figure.tone === "ink" ? ink : "var(--card)";
  switch (figure.kind) {
    case "circle":
      return <circle cx={figure.cx} cy={figure.cy} r={figure.r} fill={color} />;
    case "ellipse":
      return (
        <ellipse
          cx={figure.cx}
          cy={figure.cy}
          rx={figure.rx}
          ry={figure.ry}
          fill={color}
          transform={figure.rotate === undefined ? undefined : `rotate(${figure.rotate} ${figure.cx} ${figure.cy})`}
        />
      );
    case "rect":
      return (
        <rect
          x={figure.x}
          y={figure.y}
          width={figure.width}
          height={figure.height}
          rx={figure.rx}
          fill={color}
          transform={
            figure.rotate === undefined
              ? undefined
              : `rotate(${figure.rotate} ${figure.x + figure.width / 2} ${figure.y + figure.height / 2})`
          }
        />
      );
    case "polygon":
      return <polygon points={figure.points.map((point) => point.join(",")).join(" ")} fill={color} />;
    case "line":
      return (
        <line
          x1={figure.x1}
          y1={figure.y1}
          x2={figure.x2}
          y2={figure.y2}
          stroke={color}
          strokeWidth={figure.strokeWidth}
          strokeLinecap="round"
        />
      );
    case "path":
      return figure.strokeWidth === undefined ? (
        <path d={figure.d} fill={color} fillRule="evenodd" />
      ) : (
        <path
          d={figure.d}
          fill="none"
          stroke={color}
          strokeWidth={figure.strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
  }
}

/** An icon as tall as `height`, centred on `cx` and standing on `baseline`; its drawing box is `ICON_BOX` wide. */
function IconPicture({
  iconId,
  cx,
  baseline,
  height,
  ink,
}: {
  iconId: string;
  cx: number;
  baseline: number;
  height: number;
  ink: string;
}) {
  const icon = iconById(iconId);
  if (icon === undefined) {
    return null;
  }
  const bounds = iconBounds(icon);
  const factor = height / (bounds.y1 - bounds.y0);
  const x = cx - ((bounds.x0 + bounds.x1) / 2) * factor;
  const y = baseline - bounds.y1 * factor;
  return (
    <g transform={`translate(${x} ${y}) scale(${factor})`}>
      {icon.figures.map((figure, index) => (
        <Figure key={index} figure={figure} ink={ink} />
      ))}
    </g>
  );
}

/**
 * A drawing of the "Cienie" catalog as tall as `height` (its shadow's box), centred on `cx`, standing on `baseline`. With
 * colors on it keeps its own colors, so the row's crayon does not touch it; with colors off it is its black shadow.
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
  const picture = shadowPictureById(drawingId);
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
  return <PictureInField picture={picture} field={field} shadow={!colors} marked={false} />;
}

/**
 * One picture of a row of the "Od najmniejszego" card (an icon, a sudoku shape or a drawing of the "Cienie" catalog),
 * `height` tall, centred on `cx` and standing on `baseline`. The printed sheet and the game view draw it the same way:
 * `ink` is the crayon of the row (or the foreground without colors), a drawing keeps its own colors with colors on and
 * is its black shadow without them.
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
  if (picture.kind === "icon") {
    return <IconPicture iconId={picture.id} cx={cx} baseline={baseline} height={height} ink={ink} />;
  }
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
