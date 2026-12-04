import { SizeOrderRowPicture } from "@/components/SizeOrderRowPicture";
import { WrongRowMark } from "@/components/WrongRowMark";
import { answerOf, type SizeOrderCard } from "@/lib/size-order/card";
import { rowTallestMm, type SizeOrderGeometry } from "@/lib/size-order/layout";
import { placeOf, type SizeOrderPlayState } from "@/lib/size-order/play";
import { cn } from "@/lib/utils";

/**
 * One cell of the board in board units. The cell is a square, so the tap field (picture and answer field) is as wide as
 * it is tall: on the hardest level (5 × 5) a phone turned sideways gives about 67 px a row, and the field must keep
 * 56 px both ways. Inside, from the top: padding, the picture standing on a baseline, a gap, the answer field, padding;
 * the proportions are those of the printed card (a picture of about 24 over an answer box of 13).
 */
const CELL = 46;
const PAD = 3;
const ANSWER_HEIGHT = 13;
const ANSWER_MAX_WIDTH = 30;
const GAP = 3;
const TALLEST = CELL - 2 * PAD - ANSWER_HEIGHT - GAP;
/** Geometry of one cell in board units, for the same height rule the printed card uses (`rowTallestMm`). */
const GEOMETRY: SizeOrderGeometry = { areaTop: 0, rowHeight: CELL, slotWidth: CELL, tallest: TALLEST };
const FRAME_STROKE = 0.4;
const ANSWER_STROKE = 0.5;
const ANSWER_FILLED_STROKE = 1.2;
/** Room around the board for the wrong-row marks, which reach past the frames. */
const MARGIN = 2;

/** Width over height of the board, so the view can size the board's cell to it (see `PlayShell` `boardAspect`). */
export function sizeOrderBoardAspect(rowCount: number, itemCount: number): number {
  return (itemCount * CELL + 2 * MARGIN) / (rowCount * CELL + 2 * MARGIN);
}

/** The dots of a place: in one row, centred in the answer field, as large as the widest place (itemCount) allows. */
function PlaceDots({ place, itemCount, cx, cy }: { place: number; itemCount: number; cx: number; cy: number }) {
  const radius = Math.min(3.4, (ANSWER_MAX_WIDTH - 4) / (itemCount * 2.6));
  const step = radius * 2.6;
  return (
    <g data-dots={place} pointerEvents="none">
      {Array.from({ length: place }, (_, index) => (
        <circle
          key={index}
          cx={cx + (index - (place - 1) / 2) * step}
          cy={cy}
          r={radius}
          fill="var(--primary)"
          className={cn("animate-[play-fade-in_0.15s_ease-out] motion-reduce:animate-none")}
        />
      ))}
    </g>
  );
}

/**
 * The board of the game view (PRD US-46): the card's rows, each picture with an answer field under it. A tap on a cell
 * gives the picture its place and the field shows it as dots (the child does not write). Pictures stand on a common
 * baseline in one scale per row, as on paper. The board has no text to read; each cell is a button for assistive
 * technology and carries data attributes for the end-to-end tests (`data-answer` is the picture's right place, which
 * the view never shows). The board is one SVG that scales to the space the game view gives it; rows stand without gaps,
 * so the fields are as tall as the space allows.
 */
export function SizeOrderPlayBoard({
  card,
  cardKey,
  colors,
  state,
  onPick,
}: {
  card: SizeOrderCard;
  cardKey: string;
  colors: boolean;
  state: SizeOrderPlayState;
  onPick: (row: number, col: number) => void;
}) {
  const rowCount = card.rows.length;
  const itemCount = state.itemCount;
  const width = itemCount * CELL;
  const height = rowCount * CELL;
  const boxWidth = Math.min(ANSWER_MAX_WIDTH, CELL - 2 * PAD);
  const wrong = new Set(state.wrong);

  return (
    <svg
      viewBox={`${-MARGIN} ${-MARGIN} ${width + 2 * MARGIN} ${height + 2 * MARGIN}`}
      role="group"
      aria-label="Karta"
      data-card-key={cardKey}
      className={cn("absolute inset-0 size-full overflow-visible")}
    >
      {card.rows.map((row, rowIndex) => {
        const top = rowIndex * CELL;
        const answerTop = top + CELL - PAD - ANSWER_HEIGHT;
        const baseline = answerTop - GAP;
        const ink = colors ? `var(--symmetry-${row.crayon})` : "var(--foreground)";
        const rowTallest = rowTallestMm(row.picture, GEOMETRY) ?? TALLEST;
        const answer = answerOf(row);
        return (
          <g key={rowIndex} data-row={rowIndex} data-wrong={wrong.has(rowIndex) || undefined}>
            <rect
              x={FRAME_STROKE}
              y={top + FRAME_STROKE}
              width={width - 2 * FRAME_STROKE}
              height={CELL - 2 * FRAME_STROKE}
              rx={3}
              fill="var(--card)"
              stroke="var(--border)"
              strokeWidth={FRAME_STROKE}
            />
            {row.heights.map((share, col) => {
              const left = col * CELL;
              const cx = left + CELL / 2;
              const place = placeOf(state, rowIndex, col);
              return (
                <g
                  key={col}
                  role="button"
                  aria-label={`Obrazek ${rowIndex + 1}.${col + 1}${place > 0 ? `, miejsce ${place}` : ""}`}
                  aria-pressed={place > 0}
                  data-picture-field={`${rowIndex}-${col}`}
                  data-place={place > 0 ? place : undefined}
                  data-answer={answer[col]}
                  onClick={() => {
                    onPick(rowIndex, col);
                  }}
                  className={cn("cursor-pointer")}
                >
                  <rect x={left} y={top} width={CELL} height={CELL} fill="transparent" />
                  <SizeOrderRowPicture
                    picture={row.picture}
                    cx={cx}
                    baseline={baseline}
                    height={share * rowTallest}
                    ink={ink}
                    colors={colors}
                  />
                  <rect
                    data-answer-field=""
                    x={cx - boxWidth / 2}
                    y={answerTop}
                    width={boxWidth}
                    height={ANSWER_HEIGHT}
                    rx={1}
                    fill="var(--card)"
                    stroke={place > 0 ? "var(--primary)" : "var(--foreground)"}
                    strokeWidth={place > 0 ? ANSWER_FILLED_STROKE : ANSWER_STROKE}
                  />
                  {place > 0 ? (
                    <PlaceDots place={place} itemCount={itemCount} cx={cx} cy={answerTop + ANSWER_HEIGHT / 2} />
                  ) : null}
                </g>
              );
            })}
            {wrong.has(rowIndex) ? <WrongRowMark x={0} y={top} width={width} height={CELL} /> : null}
          </g>
        );
      })}
    </svg>
  );
}
