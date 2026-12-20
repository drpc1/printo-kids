import type { SequenceShape } from "@/lib/sequence/shapes";
import { sequenceShapeOutline } from "@/lib/sequence/shapes";

/**
 * One shape of a sequence card centered on (cx, cy) and inscribed in a square of side `size`: the printed card and the
 * game view draw it alike. `ink` is a theme token (the crayon or the ink); `filled` paints the inside with it too.
 */
export function SequenceShapeGlyph({
  shape,
  cx,
  cy,
  size,
  ink,
  filled,
  strokeWidth,
}: {
  shape: SequenceShape;
  cx: number;
  cy: number;
  size: number;
  ink: string;
  filled: boolean;
  strokeWidth: number;
}) {
  const outline = sequenceShapeOutline(shape, cx, cy, size);
  const fill = filled ? ink : "none";
  switch (outline.kind) {
    case "circle":
      return (
        <circle cx={outline.cx} cy={outline.cy} r={outline.r} fill={fill} stroke={ink} strokeWidth={strokeWidth} />
      );
    case "polygon":
      return (
        <polygon points={outline.points} fill={fill} stroke={ink} strokeWidth={strokeWidth} strokeLinejoin="round" />
      );
    case "path":
      return <path d={outline.d} fill={fill} stroke={ink} strokeWidth={strokeWidth} strokeLinejoin="round" />;
  }
}
