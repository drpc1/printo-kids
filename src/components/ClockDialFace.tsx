import type { ClockTime } from "@/lib/clock/card";
import { drawDial, type ClockLine } from "@/lib/clock/layout";
import { CLOCK_SHEET } from "@/lib/clock/sheet";

const FONT = "ui-sans-serif, system-ui, sans-serif";

/**
 * A line of text centred on (x, y). The baseline is moved down by `baselineShift` font sizes instead of using
 * `dominant-baseline`, which phone browsers place differently (GitHub 371).
 */
export function CentredText({
  x,
  y,
  size,
  bold = false,
  halo,
  children,
}: {
  x: number;
  y: number;
  size: number;
  bold?: boolean;
  /** Width of a halo in the page colour round the text, so a hand passing under it does not cross the digits. */
  halo?: number;
  children: string;
}) {
  return (
    <text
      x={x}
      y={y + size * CLOCK_SHEET.baselineShift}
      fill="var(--foreground)"
      fontFamily={FONT}
      fontSize={size}
      fontWeight={bold ? "bold" : undefined}
      textAnchor="middle"
      {...(halo === undefined
        ? {}
        : { stroke: "var(--card)", strokeWidth: halo, strokeLinejoin: "round" as const, paintOrder: "stroke" })}
    >
      {children}
    </text>
  );
}

export function ClockLineMark({ line, round = false }: { line: ClockLine; round?: boolean }) {
  return (
    <line
      x1={line.x1}
      y1={line.y1}
      x2={line.x2}
      y2={line.y2}
      stroke="var(--foreground)"
      strokeWidth={line.stroke}
      strokeLinecap={round ? "round" : undefined}
    />
  );
}

/**
 * The face of a dial at (cx, cy) with radius `radius`, as `drawDial` lays it out: the rim, hour ticks (minute ticks
 * from level 4), the hands of `time` (none when `time` is null) and the numbers 1-12 over them, then the centre dot.
 * The printed card and the game view draw the same face.
 */
export function ClockDialFace({
  cx,
  cy,
  radius,
  minuteTicks,
  time,
}: {
  cx: number;
  cy: number;
  radius: number;
  minuteTicks: boolean;
  time: ClockTime | null;
}) {
  const drawing = drawDial(cx, cy, radius, minuteTicks, time);
  return (
    <>
      <circle
        cx={cx}
        cy={cy}
        r={radius}
        fill="var(--card)"
        stroke="var(--foreground)"
        strokeWidth={drawing.rimStroke}
      />
      {drawing.ticks.map((tick, index) => (
        <ClockLineMark key={index} line={tick} />
      ))}
      {drawing.hands !== null ? (
        <g data-hands>
          <ClockLineMark line={drawing.hands.hour} round />
          <ClockLineMark line={drawing.hands.minute} round />
        </g>
      ) : null}
      {drawing.numbers.map((number) => (
        <CentredText key={number.text} x={number.x} y={number.y} size={number.size} bold halo={number.halo}>
          {number.text}
        </CentredText>
      ))}
      <circle cx={cx} cy={cy} r={drawing.centreDot} fill="var(--foreground)" />
    </>
  );
}
