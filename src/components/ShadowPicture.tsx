import type { ReactElement } from "react";
import type { PictureField } from "@/lib/shadows/layout";
import { PICTURE_BOX, PICTURE_LINE_WIDTH, type ShadowPicture, type ShadowShape } from "@/lib/shadows/picture-format";

/** The outline pass thickens every body shape by this stroke; half of it shows outside the fill. */
const OUTLINE = 2 * PICTURE_LINE_WIDTH;
const LINE_COLOR = "var(--picture-line)";
const SHADOW_COLOR = "var(--foreground)";

function paintOf(shape: ShadowShape): string {
  return `var(--picture-${shape.paint})`;
}

/** One shape in one color; `pad` thickens it by a stroke of that width (the outline pass), 0 draws the fill. */
function shapeElement(shape: ShadowShape, color: string, pad: number, key: string): ReactElement {
  const edge = pad > 0 ? { stroke: color, strokeWidth: pad, strokeLinejoin: "round" as const } : {};
  switch (shape.kind) {
    case "path":
      return <path key={key} d={shape.d} fill={color} {...edge} />;
    case "rect":
      return (
        <rect
          key={key}
          x={shape.x}
          y={shape.y}
          width={shape.width}
          height={shape.height}
          rx={shape.rx ?? 0}
          fill={color}
          {...edge}
        />
      );
    case "circle":
      return <circle key={key} cx={shape.cx} cy={shape.cy} r={shape.r} fill={color} {...edge} />;
    case "ellipse":
      return (
        <ellipse
          key={key}
          cx={shape.cx}
          cy={shape.cy}
          rx={shape.rx}
          ry={shape.ry}
          transform={`rotate(${shape.rotate ?? 0} ${shape.cx} ${shape.cy})`}
          fill={color}
          {...edge}
        />
      );
    case "stroke":
      return (
        <path
          key={key}
          d={shape.d}
          fill="none"
          stroke={color}
          strokeWidth={shape.width - OUTLINE + pad}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
  }
}

/**
 * A picture, or its shadow, in its field. The picture draws in two passes: the outline of every body shape first
 * (thickened by the line width), then the fills on top, so two parts that overlap show no line inside the shape
 * (the Christmas tree, a bear's ears on its head). Details go last with their own outline; a detail line (whiskers,
 * onion skin) is a plain line in its own color. The shadow is the body shapes in black, without details.
 */
export function PictureInField({
  picture,
  field,
  shadow,
  marked = true,
}: {
  picture: ShadowPicture;
  field: PictureField;
  shadow: boolean;
  /** Whether the group carries `data-picture` (the shadows sheet counts them); a sheet that marks its own group says no. */
  marked?: boolean;
}) {
  if (picture.raster !== undefined) {
    // A picture that is an image: the colored image, or its black copy for the shadow (see RasterPicture).
    return (
      <g
        transform={`translate(${field.x} ${field.y}) scale(${field.size / PICTURE_BOX})`}
        data-picture={marked ? picture.id : undefined}
        data-shadow={shadow ? "" : undefined}
      >
        <image href={shadow ? picture.raster.shadow : picture.raster.image} width={PICTURE_BOX} height={PICTURE_BOX} />
      </g>
    );
  }
  const body = picture.shapes.filter((shape) => shape.detail !== true);
  const details = picture.shapes.filter((shape) => shape.detail === true);
  const parts = shadow
    ? body.map((shape, index) => shapeElement(shape, SHADOW_COLOR, OUTLINE, `s${index}`))
    : [
        ...body.map((shape, index) => shapeElement(shape, LINE_COLOR, OUTLINE, `o${index}`)),
        ...body.map((shape, index) => shapeElement(shape, paintOf(shape), 0, `f${index}`)),
        ...details.flatMap((shape, index) =>
          shape.kind === "stroke"
            ? [
                <path
                  key={`d${index}`}
                  d={shape.d}
                  fill="none"
                  stroke={paintOf(shape)}
                  strokeWidth={shape.width}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />,
              ]
            : [
                shapeElement(shape, LINE_COLOR, OUTLINE, `do${index}`),
                shapeElement(shape, paintOf(shape), 0, `df${index}`),
              ],
        ),
      ];
  return (
    <g
      transform={`translate(${field.x} ${field.y}) scale(${field.size / PICTURE_BOX})`}
      data-picture={marked ? picture.id : undefined}
      data-shadow={shadow ? "" : undefined}
    >
      {parts}
    </g>
  );
}
