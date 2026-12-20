// Mockup of the three new Sequence shapes (romb, ksiezyc, kropla) next to the seven existing ones, at the scale of a
// Level 1 field (5 fields across A4), in black outlines and in crayons. Not product code: the three outlines below are
// self-contained so Phase 2 can move them into src/lib/sequence/shapes.ts verbatim.
// Usage (from the repo root): node --experimental-strip-types context/changes/gh555-sekwencje-poziom1/mockup.mts
// Writes preview-ksztalty.png next to this file.
import nodePath from "node:path";
import { chromium } from "@playwright/test";
import { SEQUENCE_CRAYONS } from "../../../src/lib/sequence/colors.ts";
import { sequenceShapeOutline, type SequenceShapeOutline } from "../../../src/lib/sequence/shapes.ts";
import type { SequenceShape } from "../../../src/lib/sequence/shapes.ts";
import { sudokuShapePath } from "../../../src/lib/sudoku/shapes.ts";

type NewShape = "romb" | "ksiezyc" | "kropla";
type AnyShape = SequenceShape | NewShape;

const EXISTING: readonly SequenceShape[] = ["kolo", "kwadrat", "trojkat", "gwiazdka", "serce", "krzyzyk", "strzalka"];
const NEW_SHAPES: readonly NewShape[] = ["romb", "ksiezyc", "kropla"];
const ALL: readonly AnyShape[] = [...EXISTING, ...NEW_SHAPES];
const NAMES: Record<AnyShape, string> = {
  kolo: "koło",
  kwadrat: "kwadrat",
  trojkat: "trójkąt",
  gwiazdka: "gwiazdka",
  serce: "serce",
  krzyzyk: "krzyżyk",
  strzalka: "strzałka",
  romb: "romb",
  ksiezyc: "księżyc",
  kropla: "kropla",
};

// Crayon colors are the --symmetry-* tokens of src/styles/global.css.
const CRAYON_CSS: Record<(typeof SEQUENCE_CRAYONS)[number], string> = {
  red: "oklch(0.58 0.21 27)",
  green: "oklch(0.62 0.17 145)",
  yellow: "oklch(0.8 0.16 85)",
  blue: "oklch(0.55 0.18 255)",
  orange: "oklch(0.7 0.18 50)",
  gray: "oklch(0.62 0 0)",
  black: "oklch(0.2 0 0)",
  purple: "oklch(0.48 0.17 305)",
  brown: "oklch(0.42 0.07 55)",
};
const INK = "oklch(0.2 0 0)";

// Sheet values of Level 1 (src/lib/sequence/sheet.ts), in mm.
const SHEET = {
  pageWidth: 210,
  inset: 10,
  fieldsPerRow: 5,
  fieldGapRatio: 0.2,
  fieldStroke: 0.3,
  emptyFieldStroke: 0.5,
  emptyFieldDash: "2.5 1.8",
  shapeStroke: 0.9,
  shapeScale: 0.6,
  questionSize: 5,
  questionInset: 1.5,
};
const innerWidth = SHEET.pageWidth - SHEET.inset * 2;
const FIELD = innerWidth / (SHEET.fieldsPerRow + (SHEET.fieldsPerRow - 1) * SHEET.fieldGapRatio);
const GAP = FIELD * SHEET.fieldGapRatio;
const SHAPE = FIELD * SHEET.shapeScale;
const PX_PER_MM = 3.2;

/** The three new outlines, the way the product will draw them: sudokuShapePath scaled to the shape size. */
function newShapeOutline(shape: NewShape, cx: number, cy: number, size: number): SequenceShapeOutline {
  switch (shape) {
    case "romb":
      return { kind: "path", d: sudokuShapePath("diamond", cx, cy, size) };
    case "ksiezyc":
      return { kind: "path", d: sudokuShapePath("moon", cx, cy, size) };
    case "kropla":
      return { kind: "path", d: sudokuShapePath("drop", cx, cy, size) };
  }
}

function outlineOf(shape: AnyShape, cx: number, cy: number, size: number): SequenceShapeOutline {
  return (NEW_SHAPES as readonly string[]).includes(shape)
    ? newShapeOutline(shape as NewShape, cx, cy, size)
    : sequenceShapeOutline(shape as SequenceShape, cx, cy, size);
}

function glyph(shape: AnyShape, cx: number, cy: number, ink: string, filled: boolean): string {
  const outline = outlineOf(shape, cx, cy, SHAPE);
  const common = `fill="${filled ? ink : "none"}" stroke="${ink}" stroke-width="${SHEET.shapeStroke}" stroke-linejoin="round"`;
  switch (outline.kind) {
    case "circle":
      return `<circle cx="${outline.cx}" cy="${outline.cy}" r="${outline.r}" ${common}/>`;
    case "polygon":
      return `<polygon points="${outline.points}" ${common}/>`;
    case "path":
      return `<path d="${outline.d}" ${common}/>`;
  }
}

function crayonFor(index: number): string {
  return CRAYON_CSS[SEQUENCE_CRAYONS[index % SEQUENCE_CRAYONS.length]];
}

/** One field (frame, optional dashed gap with "?", optional shape) with its top left corner at (x, y). */
function field(x: number, y: number, shape: AnyShape | null, ink: string, filled: boolean): string {
  const frame =
    shape === null
      ? `<rect x="${x}" y="${y}" width="${FIELD}" height="${FIELD}" fill="none" stroke="${INK}" stroke-width="${SHEET.emptyFieldStroke}" stroke-dasharray="${SHEET.emptyFieldDash}"/>
         <text x="${x + FIELD - SHEET.questionInset}" y="${y + SHEET.questionInset}" fill="${INK}" font-family="sans-serif" font-size="${SHEET.questionSize}" text-anchor="end" dominant-baseline="hanging">?</text>`
      : `<rect x="${x}" y="${y}" width="${FIELD}" height="${FIELD}" fill="none" stroke="${INK}" stroke-width="${SHEET.fieldStroke}"/>`;
  return frame + (shape === null ? "" : glyph(shape, x + FIELD / 2, y + FIELD / 2, ink, filled));
}

/** A row of fields as an inline SVG at the scale of the printed card. `inks` gives the ink of each shape. */
function rowSvg(
  items: readonly (AnyShape | null)[],
  ink: (shape: AnyShape) => string,
  filled: boolean,
  highlight: ReadonlySet<AnyShape> = new Set(),
): string {
  const width = items.length * FIELD + (items.length - 1) * GAP;
  const cells = items
    .map((shape, index) => {
      const x = index * (FIELD + GAP);
      const mark =
        shape !== null && highlight.has(shape)
          ? `<rect x="${x - 1}" y="-1" width="${FIELD + 2}" height="${FIELD + 2}" fill="oklch(0.95 0.06 100)" />`
          : "";
      return mark + field(x, 0, shape, shape === null ? INK : ink(shape), filled);
    })
    .join("");
  const w = width + 2;
  const h = FIELD + 2;
  return `<svg width="${w * PX_PER_MM}" height="${h * PX_PER_MM}" viewBox="-1 -1 ${w} ${h}" style="background:#fff">${cells}</svg>`;
}

function labelled(items: readonly AnyShape[], svgs: readonly string[]): string {
  return `<div style="display:flex;gap:${GAP * PX_PER_MM}px">${items
    .map(
      (shape, index) =>
        `<div style="text-align:center;font-size:13px;${(NEW_SHAPES as readonly string[]).includes(shape) ? "font-weight:700" : ""}">${svgs[index]}<br>${NAMES[shape]}${(NEW_SHAPES as readonly string[]).includes(shape) ? " (nowy)" : ""}</div>`,
    )
    .join("")}</div>`;
}

/** The shapes of the strip, one field each, no gaps between the labelled tiles. */
function strip(ink: (shape: AnyShape, index: number) => string, filled: boolean): string {
  const svgs = ALL.map((shape, index) => rowSvg([shape], () => ink(shape, index), filled, new Set(NEW_SHAPES)));
  return labelled(ALL, svgs);
}

// (c) example Level 1 rows: AB AB ? with the new shapes.
const PAIRS: readonly (readonly [AnyShape, AnyShape])[] = [
  ["romb", "kwadrat"],
  ["kolo", "ksiezyc"],
  ["kropla", "kolo"],
  ["trojkat", "romb"],
  ["ksiezyc", "kropla"],
];
const black = (): string => INK;
const rows = PAIRS.map(([a, b]) => ({
  items: [a, b, a, b, null] as (AnyShape | null)[],
  label: `${NAMES[a]} + ${NAMES[b]}`,
}));

// (d) a card of 10 shapes with one crayon set: shape i gets crayon i % 9.
const CARD_ROWS: (AnyShape | null)[][] = [];
for (let index = 0; index < 10; index += 2) {
  const a = ALL[index];
  const b = ALL[index + 1];
  CARD_ROWS.push([a, b, a, b, null]);
}

const html = `<!doctype html><meta charset="utf-8"><body style="font-family:Segoe UI,sans-serif;margin:16px;background:#fff;width:max-content">
<h1 style="font-size:18px;margin:0 0 4px">Sekwencje Poziom 1: trzy nowe kształty (romb, księżyc, kropla)</h1>
<p style="font-size:13px;margin:0 0 12px;color:#444">Skala pola Poziomu 1: ${FIELD.toFixed(1)} mm, kształt ${SHAPE.toFixed(1)} mm, obrys ${SHEET.shapeStroke} mm. Nowe kształty na żółtym tle.</p>

<h2 style="font-size:15px;margin:14px 0 6px">a) Dziesięć kształtów, czarne obrysy</h2>
${strip(black, false)}

<h2 style="font-size:15px;margin:14px 0 6px">b) Dziesięć kształtów w kredkach (wypełnione, kredka i = kształt i; dziesiąty, kropla, ma kredkę pierwszego, koła)</h2>
${strip((_shape, index) => crayonFor(index), true)}

<h2 style="font-size:15px;margin:14px 0 6px">c) Przykładowe wiersze Poziomu 1 (AB AB ?), czerń</h2>
${rows.map((row) => `<div style="margin-bottom:8px"><div style="font-size:12px;color:#444">${row.label}</div>${rowSvg(row.items, black, false)}</div>`).join("")}

<h2 style="font-size:15px;margin:14px 0 6px">d) Karta z 10 kształtami, jeden zestaw kredek (dziesiąta kropla = kredka pierwszego kształtu, koła)</h2>
${CARD_ROWS.map((items) => rowSvg(items, (shape) => crayonFor(ALL.indexOf(shape)), true)).join('<div style="height:6px"></div>')}
<p style="font-size:12px;color:#444;margin:6px 0 0">Kredki w kolejności: ${ALL.map((shape, index) => `${NAMES[shape]} = ${SEQUENCE_CRAYONS[index % SEQUENCE_CRAYONS.length]}`).join(", ")}.</p>
</body>`;

const out = nodePath.join(import.meta.dirname, "preview-ksztalty.png");
const browser = await chromium.launch();
try {
  const tab = await browser.newPage({ viewport: { width: 1100, height: 600 } });
  await tab.setContent(html);
  await tab.screenshot({ path: out, fullPage: true });
  console.log(`written ${out}`);
} finally {
  await browser.close();
}
