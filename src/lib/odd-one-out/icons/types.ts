/** Types and constants of the icon catalog; the category files in this folder and `../icons.ts` import them from here. */
export type IconCategory = "zwierzeta" | "jedzenie" | "przyroda" | "kosmos" | "budowle" | "ubrania";

export type IconTone = "ink" | "paper";

/** The card's crayons an icon figure can be tinted with (no black: with colors on no object is black). */
export const ICON_CRAYONS = ["red", "green", "yellow", "blue", "orange", "purple", "brown", "gray"] as const;

export type IconCrayon = (typeof ICON_CRAYONS)[number];

export type IconPoint = readonly [number, number];

/** Side of the box every icon is drawn in. */
export const ICON_BOX = 100;

export type IconShape =
  | { kind: "circle"; cx: number; cy: number; r: number; tone: IconTone }
  | { kind: "ellipse"; cx: number; cy: number; rx: number; ry: number; rotate?: number; tone: IconTone }
  | { kind: "rect"; x: number; y: number; width: number; height: number; rx?: number; rotate?: number; tone: IconTone }
  | { kind: "polygon"; points: readonly IconPoint[]; tone: IconTone }
  /** Filled outline (drawn even-odd, so a sub-path inside another is a hole), or a stroked line set when `strokeWidth` is given. Absolute M, L, Q, C, A and Z only; a filled sub-path may be left open (the fill closes it). */
  | { kind: "path"; d: string; strokeWidth?: number; tone: IconTone }
  | { kind: "line"; x1: number; y1: number; x2: number; y2: number; strokeWidth: number; tone: IconTone };

/** A figure; `crayon` is the natural color of an `ink` figure, drawn only when colors are on. */
export type IconFigure = IconShape & { crayon?: IconCrayon };

export interface Icon {
  id: string;
  /** For tests and comments only; the card never shows a name. */
  name: string;
  category: IconCategory;
  figures: readonly IconFigure[];
}
