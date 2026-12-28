import type { IconCrayon, IconFigure, IconPoint, IconTone } from "./types.ts";

// `rotate` turns a figure around its own center, in degrees.
export const circle = (tone: IconTone, cx: number, cy: number, r: number): IconFigure => ({
  kind: "circle",
  cx,
  cy,
  r,
  tone,
});
export const ellipse = (tone: IconTone, cx: number, cy: number, rx: number, ry: number, rotate?: number): IconFigure =>
  rotate === undefined ? { kind: "ellipse", cx, cy, rx, ry, tone } : { kind: "ellipse", cx, cy, rx, ry, rotate, tone };
export const rect = (
  tone: IconTone,
  x: number,
  y: number,
  width: number,
  height: number,
  options: { rx?: number; rotate?: number } = {},
): IconFigure => ({ kind: "rect", x, y, width, height, ...options, tone });
export const polygon = (tone: IconTone, ...flat: number[]): IconFigure => {
  if (flat.length % 2 !== 0 || flat.length < 6) {
    throw new Error(`A polygon needs at least three x,y pairs, got ${flat.length} numbers`);
  }
  const points: IconPoint[] = [];
  for (let index = 0; index < flat.length; index += 2) {
    points.push([flat[index], flat[index + 1]]);
  }
  return { kind: "polygon", points, tone };
};
export const outline = (tone: IconTone, d: string): IconFigure => ({ kind: "path", d, tone });
export const stroked = (tone: IconTone, strokeWidth: number, d: string): IconFigure => ({
  kind: "path",
  d,
  strokeWidth,
  tone,
});
export const line = (
  tone: IconTone,
  strokeWidth: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): IconFigure => ({
  kind: "line",
  x1,
  y1,
  x2,
  y2,
  strokeWidth,
  tone,
});

/** Gives a figure its natural color for the colored card; black-and-white drawing ignores it. */
export const tinted = (crayon: IconCrayon, figure: IconFigure): IconFigure => ({ ...figure, crayon });

/** A filled outline in its natural color. */
export const fill = (crayon: IconCrayon, d: string): IconFigure => tinted(crayon, outline("ink", d));
/** A line in its natural color. */
export const pen = (crayon: IconCrayon, width: number, d: string): IconFigure =>
  tinted(crayon, stroked("ink", width, d));
/** A white line cut into the figure under it. */
export const cut = (width: number, d: string): IconFigure => stroked("paper", width, d);
/** A part lying on another one, set apart by a white line around it, so the two stay apart without colors too. */
export const over = (crayon: IconCrayon, d: string, gap = 5): IconFigure[] => [cut(gap, d), fill(crayon, d)];
/** A white part with an outline. */
export const white = (crayon: IconCrayon, d: string, width = 3.6): IconFigure[] => [
  outline("paper", d),
  pen(crayon, width, d),
];
/** A wheel with a white ring around it. */
export const wheel = (cx: number, cy: number, r: number): IconFigure[] => [
  circle("paper", cx, cy, r + 3),
  tinted("gray", circle("ink", cx, cy, r)),
  circle("paper", cx, cy, r * 0.42),
];
