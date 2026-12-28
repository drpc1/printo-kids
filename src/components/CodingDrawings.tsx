import type { Dir, TargetKind } from "@/lib/coding/card";
import { startTextSize } from "@/lib/coding/layout";
import { CODING_SHEET } from "@/lib/coding/sheet";

/**
 * The drawings of a "Kodowanie" card, shared by the printed sheet (`CodingSheet`, mm) and the board of the game view
 * (`CodingPlayBoard`, board units): the arrow, the finish flag, the three pictures and the start marker. Each one takes
 * its line widths as parameters, since a millimetre on paper and a board unit on screen need different strokes; the
 * colours stay the print tokens of `CODING_SHEET`.
 */

const FONT = "ui-sans-serif, system-ui, sans-serif";
/** For a word with no room to spare: Arial and its stand-ins (Liberation Sans on Linux) have the same narrow letters. */
const COMPACT_FONT = `Arial, ${FONT}`;
const INK = CODING_SHEET.colors.ink;
const PAPER = CODING_SHEET.colors.paper;

/**
 * A line of text centred on (x, y). The baseline is moved down by `baselineShift` font sizes instead of using
 * `dominant-baseline`, which phone browsers place differently (GitHub 371).
 */
export function CentredText({
  x,
  y,
  size,
  fill = INK,
  bold = false,
  compact = false,
  children,
}: {
  x: number;
  y: number;
  size: number;
  fill?: string;
  bold?: boolean;
  /** Narrow letters, without the letter spacing the drawing inherits from the page (0.24 of its units a letter). */
  compact?: boolean;
  children: string;
}) {
  return (
    <text
      x={x}
      y={y + size * CODING_SHEET.baselineShift}
      fill={fill}
      fontFamily={compact ? COMPACT_FONT : FONT}
      fontSize={size}
      fontWeight={bold ? "bold" : undefined}
      letterSpacing={compact ? 0 : undefined}
      textAnchor="middle"
    >
      {children}
    </text>
  );
}

const ROTATION: Record<Dir, number> = { R: 0, D: 90, L: 180, U: 270 };

/** An arrow drawn with strokes, not a font character; centred on (cx, cy) and pointing right before the rotation. */
export function Arrow({
  cx,
  cy,
  length,
  dir,
  color,
  strokeWidth,
}: {
  cx: number;
  cy: number;
  length: number;
  dir: Dir;
  color: string;
  strokeWidth: number;
}) {
  const half = length / 2;
  const head = length * 0.32;
  return (
    <g
      transform={`translate(${cx} ${cy}) rotate(${ROTATION[dir]})`}
      stroke={color}
      strokeWidth={strokeWidth}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      data-arrow={dir}
    >
      <line x1={-half} y1={0} x2={half} y2={0} />
      <polyline points={`${half - head},${-head} ${half},0 ${half - head},${head}`} />
    </g>
  );
}

/** The finish flag: a pole and a chequered cloth, drawn with strokes and filled squares, centred on (x, y). */
export function Flag({
  x,
  y,
  size,
  poleStroke,
  outlineStroke,
}: {
  x: number;
  y: number;
  size: number;
  poleStroke: number;
  outlineStroke: number;
}) {
  const pole = x - size * 0.3;
  const top = y - size / 2;
  const width = size * 0.75;
  const height = size * 0.5;
  const squares: { key: string; i: number; j: number }[] = [];
  for (let i = 0; i < 4; i += 1) {
    for (let j = 0; j < 2; j += 1) {
      if ((i + j) % 2 === 0) squares.push({ key: `${i}-${j}`, i, j });
    }
  }
  return (
    <g data-flag>
      <line
        x1={pole}
        y1={top}
        x2={pole}
        y2={y + size / 2}
        stroke={INK}
        strokeWidth={poleStroke}
        strokeLinecap="round"
      />
      <rect x={pole} y={top} width={width} height={height} fill={PAPER} />
      {squares.map((square) => (
        <rect
          key={square.key}
          x={pole + (square.i * width) / 4}
          y={top + (square.j * height) / 2}
          width={width / 4}
          height={height / 2}
          fill={INK}
        />
      ))}
      <rect x={pole} y={top} width={width} height={height} fill="none" stroke={INK} strokeWidth={outlineStroke} />
    </g>
  );
}

/** One of the three pictures of a Wykonaj card, drawn as a thick outline of radius `r` around (cx, cy). */
export function Picture({
  kind,
  cx,
  cy,
  r,
  strokeWidth,
}: {
  kind: TargetKind;
  cx: number;
  cy: number;
  r: number;
  strokeWidth: number;
}) {
  const common = { fill: "none", stroke: INK, strokeLinejoin: "round" as const };
  if (kind === "circle") {
    return <circle cx={cx} cy={cy} r={r * 0.8} strokeWidth={strokeWidth} {...common} data-picture={kind} />;
  }
  if (kind === "star") {
    const points = Array.from({ length: 10 }, (_, i) => {
      const angle = (Math.PI / 5) * i - Math.PI / 2;
      const radius = i % 2 === 1 ? r * 0.42 : r;
      return `${cx + radius * Math.cos(angle)},${cy + radius * Math.sin(angle)}`;
    });
    return <polygon points={points.join(" ")} strokeWidth={strokeWidth} {...common} data-picture={kind} />;
  }
  const scale = r * 0.95;
  return (
    <path
      transform={`translate(${cx} ${cy}) scale(${scale})`}
      d="M 0 0.85 C -1.3 0 -0.7 -1 0 -0.4 C 0.7 -1 1.3 0 0 0.85 Z"
      strokeWidth={strokeWidth / scale}
      {...common}
      data-picture={kind}
    />
  );
}

/**
 * What stands in the start cell, centred on (x, y): the character in a square of `characterSize`, or without one
 * ("Brak") a circle with "Start", which is part of the card.
 */
export function StartMarker({
  x,
  y,
  label,
  characterSrc,
  characterSize,
  circleRadius,
  cell,
  circleStroke,
}: {
  x: number;
  y: number;
  /** The word in the circle, in the language of the page. */
  label: string;
  characterSrc: string | null;
  characterSize: number;
  circleRadius: number;
  /** Side of the cell the circle stands in. */
  cell: number;
  circleStroke: number;
}) {
  if (characterSrc !== null) {
    return (
      <image
        href={characterSrc}
        x={x - characterSize / 2}
        y={y - characterSize / 2}
        width={characterSize}
        height={characterSize}
        preserveAspectRatio="xMidYMid meet"
        data-start
      />
    );
  }
  const textSize = startTextSize(label, cell, circleStroke);
  return (
    <g data-start>
      <circle cx={x} cy={y} r={circleRadius} fill={PAPER} stroke={INK} strokeWidth={circleStroke} />
      <CentredText x={x} y={y} size={textSize} bold compact={textSize < cell * CODING_SHEET.startTextShare}>
        {label}
      </CentredText>
    </g>
  );
}
