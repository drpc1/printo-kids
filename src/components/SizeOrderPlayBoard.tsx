import { useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { Pointer } from "lucide-react";
import { SizeOrderRowPicture } from "@/components/SizeOrderRowPicture";
import { WrongRowMark } from "@/components/WrongRowMark";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/i18n/t";
import { answerOf, type SizeOrderCard } from "@/lib/size-order/card";
import { rowTallestMm, type SizeOrderGeometry } from "@/lib/size-order/layout";
import type { SizeOrderPlayState } from "@/lib/size-order/play";
import { cn } from "@/lib/utils";

/**
 * One cell of the board in board units. The cell is a square, so the grip field (the whole cell) is as wide as it is
 * tall: on the hardest level (5 × 5) a phone turned sideways gives about 67 px a row, and the field must keep 56 px both
 * ways. The picture stands on a baseline `PAD` above the bottom of the cell and is at most `CELL − 2 × PAD` tall; there
 * is no answer field, because the child orders the pictures by dragging them.
 */
const CELL = 46;
const PAD = 3;
const TALLEST = CELL - 2 * PAD;
/** Geometry of one cell in board units, for the same height rule the printed card uses (`rowTallestMm`). */
const GEOMETRY: SizeOrderGeometry = { areaTop: 0, rowHeight: CELL, slotWidth: CELL, tallest: TALLEST };
const FRAME_STROKE = 0.4;
/** Room around the board for the wrong-row marks, which reach past the frames. */
const MARGIN = 2;
/** How far above or below its row (as a share of a cell) a picture may be let go and still count as dropped there. */
const ROW_REACH = 0.75;
/** The size of a picture while it is held. */
const LIFT_SCALE = 1.12;
/**
 * The strip above the board that shows the direction without a word, once for the whole card: three dots growing from
 * the left ("from the smallest", as the child reads), centered over the rows. It is not a grip and takes no touch. The
 * strip lies above the first row, at negative board y, so the rows keep their coordinates.
 */
const STRIP = 12;
const DIRECTION_RADII = [2, 3.2, 4.4];
const DIRECTION_GAP = 2;
/** The gap between the strip's dots and the first row's frame. */
const STRIP_GAP = 1.5;
/** The hand of the start hint, in board units: it glides over the first row from one picture to the next. */
const HAND = 24;
const HAND_X = CELL / 2 - HAND * 0.35;
const HAND_Y = CELL - PAD - HAND * 0.9;
/** The white body under the hand's outline, in icon units: wider than a finger (4), so no gap is left. */
const HAND_BODY_STROKE = 4.4;
/** The dots of the strip from its left edge (board units). */
const DIRECTION_DOTS = DIRECTION_RADII.map((radius, index) => ({
  radius,
  cx: DIRECTION_RADII.slice(0, index).reduce((sum, before) => sum + 2 * before + DIRECTION_GAP, 0) + radius,
}));
const DIRECTION_WIDTH = DIRECTION_RADII.reduce((sum, radius) => sum + 2 * radius, 0) + DIRECTION_GAP * 2;

/** Width over height of the board, so the view can size the board's cell to it (see `PlayShell` `boardAspect`). */
export function sizeOrderBoardAspect(rowCount: number, itemCount: number): number {
  return (itemCount * CELL + 2 * MARGIN) / (STRIP + rowCount * CELL + 2 * MARGIN);
}

interface Drag {
  readonly row: number;
  /** Where the held picture stood when it was picked up. */
  readonly from: number;
  readonly pointerId: number;
  /** Board x of the pointer when the picture was picked up. */
  readonly startX: number;
  /** Where the held picture's centre is now (board x), kept inside the row. */
  readonly centerX: number;
  /** The place the picture would be inserted at if it were let go now. */
  readonly target: number;
  /** Let go here, the drag is cancelled: the pointer left the row. */
  readonly outside: boolean;
}

/** Three dots growing to the right above the first row: the way the pictures are ordered (smallest first). */
function DirectionMark({ width }: { width: number }) {
  const baseline = -STRIP_GAP;
  return (
    <g
      data-direction-mark=""
      aria-hidden="true"
      pointerEvents="none"
      fill="var(--muted-foreground)"
      transform={`translate(${(width - DIRECTION_WIDTH) / 2} 0)`}
    >
      {DIRECTION_DOTS.map(({ cx, radius }) => (
        <circle key={radius} cx={cx} cy={baseline - radius} r={radius} />
      ))}
    </g>
  );
}

/**
 * The hand that shows a child how to drag: it rests on the first picture of the first row, presses, glides over to the
 * next place and lets go, again and again until the child touches the board (`play-hint` in global.css; with reduced
 * motion it stands still). It is not a grip, takes no touch and shows no right place, so it gives away no answer.
 */
function DragHint() {
  const style = { "--hint-dx": `${CELL}px`, transformBox: "fill-box", transformOrigin: "center" } as CSSProperties;
  return (
    <g data-drag-hint="" aria-hidden="true" pointerEvents="none" color="var(--foreground)">
      <g style={style} className={cn("animate-[play-hint_2.8s_ease-in-out_infinite] motion-reduce:animate-none")}>
        {/* The icon's fingers are open paths, so a fill or a stroke alone leaves gaps the picture shows through (the
            palm under the knuckles, in WebKit). A solid white silhouette in icon units (24 × 24) closes them, and the
            thick white stroke of the icon below gives it a rim: the hand is white all through. */}
        <g transform={`translate(${HAND_X} ${HAND_Y}) scale(${HAND / 24})`} fill="var(--card)" data-hand-body="">
          <rect x={6} y={2} width={4} height={14} rx={2} />
          <rect x={9} y={7} width={13} height={9} rx={2} />
          <path d="M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15Z" />
        </g>
        <Pointer
          x={HAND_X}
          y={HAND_Y}
          width={HAND}
          height={HAND}
          fill="var(--card)"
          stroke="var(--card)"
          strokeWidth={HAND_BODY_STROKE}
        />
        <Pointer x={HAND_X} y={HAND_Y} width={HAND} height={HAND} fill="none" stroke="currentColor" strokeWidth={1.4} />
      </g>
    </g>
  );
}

/** The pictures of a row (card indices) as they would stand with the one at `from` inserted at `to`. */
function previewOrder(order: readonly number[], from: number, to: number): readonly number[] {
  const list = [...order];
  const [picture] = list.splice(from, 1);
  list.splice(to, 0, picture);
  return list;
}

function clamp(value: number, low: number, high: number): number {
  return Math.min(high, Math.max(low, value));
}

/** A client point in board units, or `null` while the SVG has no layout. */
function toBoard(svg: SVGSVGElement, clientX: number, clientY: number): { x: number; y: number } | null {
  const matrix = svg.getScreenCTM();
  if (matrix === null) {
    return null;
  }
  const point = new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse());
  return { x: point.x, y: point.y };
}

/**
 * The board of the game view (PRD US-46): the card's rows, each picture a grip the child drags along its row. The other
 * pictures shift to make room while it is held and settle when it is let go (`onMove` then inserts it there); a picture
 * let go outside its row, or a drag the system cancels, changes nothing. The board has no text to read; each picture
 * is a button for assistive technology and carries data attributes for the end-to-end tests (`data-answer` is the
 * picture's right place, which the view never shows). Pictures stand on a common baseline in one scale per row, as on
 * paper. The board is one SVG that scales to the space the game view gives it and takes every touch itself
 * (`touch-none`), so a drag neither scrolls the page nor starts a system gesture.
 */
export function SizeOrderPlayBoard({
  card,
  cardKey,
  colors,
  state,
  hint,
  onMove,
  onTouch,
}: {
  card: SizeOrderCard;
  cardKey: string;
  colors: boolean;
  state: SizeOrderPlayState;
  /** Whether the hand shows how to drag; the view hides it for good once the child touched the board. */
  hint: boolean;
  /** The picture at position `from` of the row was let go at position `to`. */
  onMove: (row: number, from: number, to: number) => void;
  /** A picture was touched. */
  onTouch: () => void;
}) {
  const language = useLanguage();
  const svgRef = useRef<SVGSVGElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const [drag, setDragState] = useState<Drag | null>(null);
  const rowCount = card.rows.length;
  const itemCount = state.itemCount;
  const width = itemCount * CELL;
  const height = rowCount * CELL;
  const wrong = new Set(state.wrong);

  function setDrag(next: Drag | null): void {
    dragRef.current = next;
    setDragState(next);
  }

  function handleDown(event: ReactPointerEvent<SVGGElement>, row: number, from: number): void {
    const svg = svgRef.current;
    if (svg === null || state.solved || dragRef.current !== null || !event.isPrimary || event.button !== 0) {
      return;
    }
    const point = toBoard(svg, event.clientX, event.clientY);
    if (point === null) {
      return;
    }
    onTouch();
    svg.setPointerCapture(event.pointerId);
    setDrag({
      row,
      from,
      pointerId: event.pointerId,
      startX: point.x,
      centerX: (from + 0.5) * CELL,
      target: from,
      outside: false,
    });
  }

  function handleMove(event: ReactPointerEvent<SVGSVGElement>): void {
    const current = dragRef.current;
    const svg = svgRef.current;
    if (current === null || svg === null || event.pointerId !== current.pointerId) {
      return;
    }
    const point = toBoard(svg, event.clientX, event.clientY);
    if (point === null) {
      return;
    }
    const centerX = clamp((current.from + 0.5) * CELL + point.x - current.startX, CELL / 2, width - CELL / 2);
    const rowCenter = (current.row + 0.5) * CELL;
    const outside = Math.abs(point.y - rowCenter) > (0.5 + ROW_REACH) * CELL;
    const target = outside ? current.from : clamp(Math.round(centerX / CELL - 0.5), 0, itemCount - 1);
    setDrag({ ...current, centerX, target, outside });
  }

  function handleUp(event: ReactPointerEvent<SVGSVGElement>): void {
    const current = dragRef.current;
    if (current?.pointerId !== event.pointerId) {
      return;
    }
    setDrag(null);
    if (svgRef.current?.hasPointerCapture(event.pointerId) === true) {
      svgRef.current.releasePointerCapture(event.pointerId);
    }
    if (event.type === "pointerup" && !current.outside && current.target !== current.from) {
      onMove(current.row, current.from, current.target);
    }
  }

  return (
    <svg
      ref={svgRef}
      viewBox={`${-MARGIN} ${-MARGIN - STRIP} ${width + 2 * MARGIN} ${STRIP + height + 2 * MARGIN}`}
      role="group"
      aria-label={t(language, "play.card")}
      data-card-key={cardKey}
      onPointerMove={handleMove}
      onPointerUp={handleUp}
      onPointerCancel={handleUp}
      className={cn("absolute inset-0 size-full touch-none overflow-visible")}
    >
      {card.rows.map((row, rowIndex) => {
        const top = rowIndex * CELL;
        const baseline = top + CELL - PAD;
        const ink = colors ? `var(--symmetry-${row.crayon})` : "var(--foreground)";
        const rowTallest = rowTallestMm(row.picture, GEOMETRY) ?? TALLEST;
        const answer = answerOf(row);
        const order = state.order[rowIndex];
        const held = drag?.row === rowIndex ? drag : null;
        const shown = held === null ? order : previewOrder(order, held.from, held.target);
        const heldPicture = held === null ? -1 : order[held.from];
        // The held picture is drawn last, so it passes over the others.
        const pictures = [...order].sort((a, b) => Number(a === heldPicture) - Number(b === heldPicture) || a - b);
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
            {state.cursor?.row === rowIndex ? (
              <rect
                data-cursor=""
                x={state.cursor.col * CELL + 1.5}
                y={top + 1.5}
                width={CELL - 3}
                height={CELL - 3}
                rx={3}
                fill="none"
                stroke="var(--ring)"
                strokeWidth={1}
                strokeDasharray="3 2"
                pointerEvents="none"
              />
            ) : null}
            {pictures.map((picture) => {
              const position = order.indexOf(picture);
              const isHeld = picture === heldPicture;
              const lifted =
                isHeld || (state.cursor?.row === rowIndex && state.cursor.col === position && state.lifted);
              const slot = shown.indexOf(picture);
              const shift = isHeld && held !== null ? held.centerX - (picture + 0.5) * CELL : (slot - picture) * CELL;
              return (
                <g
                  key={picture}
                  role="button"
                  aria-label={t(language, "play.pictureInRow", { row: rowIndex + 1, position: position + 1 })}
                  aria-pressed={lifted}
                  data-picture-field={`${rowIndex}-${position}`}
                  data-picture-id={picture}
                  data-answer={answer[picture]}
                  data-lifted={lifted || undefined}
                  onPointerDown={(event) => {
                    handleDown(event, rowIndex, position);
                  }}
                  style={{
                    transform: `translate(${shift}px, 0px) scale(${lifted ? LIFT_SCALE : 1})`,
                    transformBox: "fill-box",
                    transformOrigin: "center",
                  }}
                  className={cn(
                    "cursor-grab transition-transform duration-150 ease-out motion-reduce:transition-none",
                    isHeld && "cursor-grabbing transition-none",
                  )}
                >
                  {/* A nested SVG keeps a drawing's empty margin inside its cell: the grip is exactly the cell. */}
                  <svg
                    x={picture * CELL}
                    y={top}
                    width={CELL}
                    height={CELL}
                    viewBox={`${picture * CELL} ${top} ${CELL} ${CELL}`}
                  >
                    <rect x={picture * CELL} y={top} width={CELL} height={CELL} fill="transparent" />
                    <SizeOrderRowPicture
                      picture={row.picture}
                      cx={(picture + 0.5) * CELL}
                      baseline={baseline}
                      height={row.heights[picture] * rowTallest}
                      ink={ink}
                      colors={colors}
                    />
                  </svg>
                </g>
              );
            })}
            {wrong.has(rowIndex) ? <WrongRowMark x={0} y={top} width={width} height={CELL} /> : null}
          </g>
        );
      })}
      <DirectionMark width={width} />
      {hint ? <DragHint /> : null}
    </svg>
  );
}
