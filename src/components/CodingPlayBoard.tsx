import { useMemo, type ReactNode } from "react";
import { Arrow, CentredText, Flag, Picture, StartMarker } from "@/components/CodingDrawings";
import { WrongCellMark } from "@/components/WrongCellMark";
import type { WalkReplay } from "@/hooks/useWalkReplay";
import { codingCommands, codingKey, type Cell, type CodingCard } from "@/lib/coding/card";
import { codingLevelById, type CodingLevel } from "@/lib/coding/levels";
import { codingAnswer, isGivenField, type CodingPlayState } from "@/lib/coding/play";
import { cn } from "@/lib/utils";

/**
 * Board units (values from the mockup, `context/changes/coding-on-screen/mockup.mts`): a grid cell of `CELL` from
 * (0, 0), `PAD` around the board for the outer frame and the selection ring.
 */
const CELL = 10;
const PAD = 1.2;
const GRID_STROKE = 0.22;
const FRAME_STROKE = 0.5;
const FLAG_SHARE = 0.66;
const FLAG_POLE_STROKE = 0.5;
const FLAG_OUTLINE_STROKE = 0.25;
const PICTURE_SHARE = 0.32;
const PICTURE_STROKE = 0.9;
const CHARACTER_SHARE = 0.88;
const START_CIRCLE_SHARE = 0.36;
const START_CIRCLE_STROKE = 0.5;
const START_TEXT_SIZE = 2.2;
/** The ring around the picked picture (Wykonaj). */
const RING_SHARE = 0.44;
const RING_STROKE = 1.1;
/** The character's walk after a check: a thick, see-through line through the centres of its cells. */
const WALK_WIDTH = 2.4;
const WALK_OPACITY = 0.6;

/**
 * The fields under the grid follow the mockup's sizes in pixels on a phone in portrait, where the board is about
 * `PORTRAIT_BOARD_PX` wide: a field 44–56 px high, 6 px apart, 10 px under the grid; a "3 →" field is `GROUPED_RATIO`
 * times as wide as high. The mockup takes the fewest rows (up to `MAX_FIELD_ROWS`) whose fields are still 44 px high.
 * The sizes on every screen are phase 4 of the plan.
 */
const PORTRAIT_BOARD_PX = 348;
const FIELD_MAX_PX = 56;
const FIELD_MIN_PX = 44;
const FIELD_GAP_PX = 6;
const FIELDS_BELOW_GRID_PX = 10;
const FIELD_STROKE_PX = 2;
const FIELD_RADIUS_PX = 8;
const SELECTED_STROKE_PX = 4;
const SELECTED_OFFSET_PX = 1;
const SLOT_STROKE_PX = 1.5;
const SLOT_RADIUS_PX = 4;
const GROUPED_RATIO = 1.55;
const MAX_FIELD_ROWS = 4;

interface FieldPlace {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface FieldLayout {
  /** Board units per mockup pixel. */
  px: number;
  fields: FieldPlace[];
  /** From the top of the grid to the bottom of the last field row. */
  height: number;
}

function layoutFields(level: CodingLevel, count: number): FieldLayout {
  const width = level.cols * CELL;
  const px = width / PORTRAIT_BOARD_PX;
  const gap = FIELD_GAP_PX * px;
  const ratio = level.grouped ? GROUPED_RATIO : 1;
  let perRow = count;
  let side = 0;
  for (let tried = 1; tried <= MAX_FIELD_ROWS; tried += 1) {
    perRow = Math.ceil(count / tried);
    side = Math.min(FIELD_MAX_PX * px, (width - gap * (perRow - 1)) / perRow / ratio);
    if (side >= FIELD_MIN_PX * px) {
      break;
    }
  }
  const rows = Math.ceil(count / perRow);
  const fieldWidth = side * ratio;
  const top = level.rows * CELL + FIELDS_BELOW_GRID_PX * px;
  const fields = Array.from({ length: count }, (_, index): FieldPlace => {
    const row = Math.floor(index / perRow);
    const inRow = Math.min(perRow, count - row * perRow);
    const rowWidth = inRow * fieldWidth + (inRow - 1) * gap;
    return {
      x: (width - rowWidth) / 2 + (index % perRow) * (fieldWidth + gap),
      y: top + row * (side + gap),
      width: fieldWidth,
      height: side,
    };
  });
  return { px, fields, height: top + rows * side + (rows - 1) * gap };
}

/** Width over height of the board (the grid and the rows of fields under it), for `PlayShell` `boardAspect`. */
export function codingBoardAspect(card: CodingCard): number {
  const level = codingLevelById(card.level);
  const { height } = layoutFields(level, codingCommands(card).length);
  return (level.cols * CELL + 2 * PAD) / (height + 2 * PAD);
}

function centre(cell: Cell): { x: number; y: number } {
  return { x: cell[0] * CELL + CELL / 2, y: cell[1] * CELL + CELL / 2 };
}

function points(cells: readonly Cell[]): string {
  return cells
    .map((cell) => {
      const { x, y } = centre(cell);
      return `${x},${y}`;
    })
    .join(" ");
}

/** The grid as on paper: the cells with the grey obstacles and the outer frame. Drawn once per card. */
function BoardGrid({ card, level }: { card: CodingCard; level: CodingLevel }) {
  return (
    <g pointerEvents="none">
      {card.blocked.flatMap((row, r) =>
        row.map((blocked, c) => (
          <rect
            key={`${r}-${c}`}
            x={c * CELL}
            y={r * CELL}
            width={CELL}
            height={CELL}
            fill={blocked ? "var(--muted-foreground)" : "var(--card)"}
            stroke="var(--foreground)"
            strokeWidth={GRID_STROKE}
            data-obstacle={blocked ? "" : undefined}
          />
        )),
      )}
      <rect
        x={0}
        y={0}
        width={level.cols * CELL}
        height={level.rows * CELL}
        fill="none"
        stroke="var(--foreground)"
        strokeWidth={FRAME_STROKE}
      />
    </g>
  );
}

/**
 * The board of the game view (PRD US-50): the card's grid with its grey obstacles, the character in the start cell (a
 * "Start" circle without one), the flag (Zapisz) or the three pictures (Wykonaj), and the fields under the grid like
 * the answer boxes on paper. Example fields (and every field in Wykonaj) are grey and given; an empty part of a field
 * has a dashed frame; the selected field has a ring in the accent colour.
 *
 * After a check the character walks the check's cells step by step (`replay`, see `useWalkReplay`): it stands on the
 * last cell shown and the cells it walked are joined by a thick line in the accent colour, burgundy from the first step
 * off the card's path; the field whose step it has just made has the accent ring. Once the walk is over the framed
 * field (or the wrong picture) has the burgundy frame, and a character stopped before an obstacle or the edge shakes.
 * The right way is never shown. While it walks the fields and pictures take no taps. The board has no text to read but
 * "Start" without a character, which is part of the card.
 *
 * Each field and picture is a button for assistive technology and carries data attributes for the end-to-end tests;
 * `data-answer` on the board is the card's commands, which the view never shows. The board is one SVG that scales to
 * the space the game view gives it.
 */
export function CodingPlayBoard({
  card,
  state,
  replay,
  characterSrc,
  onField,
  onPicture,
}: {
  card: CodingCard;
  state: CodingPlayState;
  /** How much of the check's walk is seen. */
  replay: WalkReplay;
  /** The character in the start cell; `null` for "Brak" (the "Start" circle). */
  characterSrc: string | null;
  onField: (index: number) => void;
  onPicture: (index: number) => void;
}) {
  const level = codingLevelById(card.level);
  const width = level.cols * CELL;
  const layout = layoutFields(level, state.fields.length);
  const { px } = layout;
  const grid = useMemo(() => <BoardGrid card={card} level={level} />, [card, level]);
  const check = state.check;
  const { shown, walking, done } = replay;
  const walked = check === null ? [card.start] : check.cells.slice(0, shown + 1);
  const walker = walked[walked.length - 1];
  const wrongFromStep = check?.mode === "zapisz" ? check.wrongFromStep : null;
  const goodCells = wrongFromStep === null ? walked : walked.slice(0, wrongFromStep + 1);
  const tailCells = wrongFromStep === null ? [] : walked.slice(wrongFromStep);
  const framedField = done && check?.mode === "zapisz" ? check.framedField : null;
  const wrongPick = done && check?.mode === "wykonaj" ? check.wrongPick : null;
  // The field whose step the character has just made.
  const currentField = walking && check?.mode === "zapisz" && shown > 0 ? check.stepField[shown - 1] : null;
  const blocked = done && check?.mode === "zapisz" && check.stop.kind === "blocked";
  const walkerCentre = centre(walker);
  const goalCentre = centre(card.goal);

  return (
    <svg
      viewBox={`${-PAD} ${-PAD} ${width + 2 * PAD} ${layout.height + 2 * PAD}`}
      role="group"
      aria-label="Karta"
      data-card-key={codingKey(card)}
      data-answer={codingAnswer(card)}
      className={cn("absolute inset-0 size-full overflow-visible")}
    >
      {grid}
      <g pointerEvents="none">
        {card.mode === "zapisz" ? (
          <Flag
            x={goalCentre.x}
            y={goalCentre.y}
            size={CELL * FLAG_SHARE}
            poleStroke={FLAG_POLE_STROKE}
            outlineStroke={FLAG_OUTLINE_STROKE}
          />
        ) : null}
        {card.targets.map((target) => {
          const { x, y } = centre(target.cell);
          return (
            <Picture
              key={target.kind}
              kind={target.kind}
              cx={x}
              cy={y}
              r={CELL * PICTURE_SHARE}
              strokeWidth={PICTURE_STROKE}
            />
          );
        })}
      </g>
      {walked.length > 1 ? (
        <g
          data-walk=""
          fill="none"
          strokeWidth={WALK_WIDTH}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity={WALK_OPACITY}
          pointerEvents="none"
        >
          {goodCells.length > 1 ? <polyline points={points(goodCells)} stroke="var(--primary)" /> : null}
          {tailCells.length > 1 ? (
            <polyline data-wrong-tail="" points={points(tailCells)} stroke="var(--destructive)" />
          ) : null}
        </g>
      ) : null}
      {card.targets.map((target, index) => {
        if (state.pick !== index) {
          return null;
        }
        const { x, y } = centre(target.cell);
        return index === wrongPick ? (
          <WrongCellMark key={index} x={target.cell[0] * CELL} y={target.cell[1] * CELL} side={CELL} />
        ) : (
          <circle
            key={index}
            data-ring=""
            cx={x}
            cy={y}
            r={CELL * RING_SHARE}
            fill="none"
            stroke="var(--primary)"
            strokeWidth={RING_STROKE}
            pointerEvents="none"
            className={cn("animate-[play-fade-in_0.15s_ease-out] motion-reduce:animate-none")}
          />
        );
      })}
      <g
        data-walker=""
        data-cell={`${walker[0]},${walker[1]}`}
        data-blocked={blocked || undefined}
        pointerEvents="none"
        className={cn(
          blocked &&
            "[transform-origin:center] animate-[play-shake_0.4s_ease-in-out_2] [transform-box:fill-box] motion-reduce:animate-none",
        )}
      >
        <StartMarker
          x={walkerCentre.x}
          y={walkerCentre.y}
          characterSrc={characterSrc}
          characterSize={CELL * CHARACTER_SHARE}
          circleRadius={CELL * START_CIRCLE_SHARE}
          textSize={START_TEXT_SIZE}
          circleStroke={START_CIRCLE_STROKE}
        />
      </g>
      {state.fields.map((field, index) => {
        const place = layout.fields[index];
        const given = isGivenField(card, index);
        const selected = state.selected === index;
        const current = currentField === index;
        // While the character walks only the field of its step has the ring.
        const ringed = walking ? current : selected;
        const wrong = framedField === index;
        const ink = given ? "var(--muted-foreground)" : "var(--foreground)";
        const side = place.height;
        const midY = place.y + side / 2;
        const slot = (cx: number): ReactNode => (
          <rect
            data-slot=""
            x={cx - place.width * 0.17}
            y={midY - side * 0.31}
            width={place.width * 0.34}
            height={side * 0.62}
            rx={SLOT_RADIUS_PX * px}
            fill="none"
            stroke="var(--muted-foreground)"
            strokeWidth={SLOT_STROKE_PX * px}
            strokeDasharray={`${4.5 * px} ${3 * px}`}
          />
        );
        return (
          <g
            key={index}
            role="button"
            aria-label={`Pole ${index + 1}`}
            aria-pressed={selected}
            aria-disabled={given || walking || undefined}
            data-field={index}
            data-given={given || undefined}
            data-selected={selected || undefined}
            data-current={current || undefined}
            data-count={field.count ?? undefined}
            data-dir={field.dir ?? undefined}
            data-wrong={wrong || undefined}
            onClick={() => {
              onField(index);
            }}
            className={cn(!given && !walking && "cursor-pointer")}
          >
            {ringed ? (
              <rect
                x={place.x - (SELECTED_OFFSET_PX + SELECTED_STROKE_PX / 2) * px}
                y={place.y - (SELECTED_OFFSET_PX + SELECTED_STROKE_PX / 2) * px}
                width={place.width + (2 * SELECTED_OFFSET_PX + SELECTED_STROKE_PX) * px}
                height={side + (2 * SELECTED_OFFSET_PX + SELECTED_STROKE_PX) * px}
                rx={(FIELD_RADIUS_PX + SELECTED_OFFSET_PX + SELECTED_STROKE_PX / 2) * px}
                fill="none"
                stroke="var(--primary)"
                strokeWidth={SELECTED_STROKE_PX * px}
                pointerEvents="none"
                className={cn("animate-[play-fade-in_0.15s_ease-out] motion-reduce:animate-none")}
              />
            ) : null}
            <rect
              x={place.x}
              y={place.y}
              width={place.width}
              height={side}
              rx={FIELD_RADIUS_PX * px}
              fill={given ? "var(--muted)" : "var(--card)"}
              stroke={given ? "var(--muted-foreground)" : "var(--foreground)"}
              strokeWidth={FIELD_STROKE_PX * px}
            />
            <g pointerEvents="none">
              {level.grouped ? (
                <>
                  {field.count === null ? (
                    slot(place.x + place.width * 0.3)
                  ) : (
                    <CentredText x={place.x + place.width * 0.3} y={midY} size={side * 0.5} fill={ink} bold>
                      {String(field.count)}
                    </CentredText>
                  )}
                  {field.dir === null ? (
                    slot(place.x + place.width * 0.68)
                  ) : (
                    <Arrow
                      cx={place.x + place.width * 0.68}
                      cy={midY}
                      length={side * 0.56}
                      dir={field.dir}
                      color={ink}
                      strokeWidth={side * 0.096}
                    />
                  )}
                </>
              ) : field.dir !== null ? (
                <Arrow
                  cx={place.x + place.width / 2}
                  cy={midY}
                  length={side * 0.5}
                  dir={field.dir}
                  color={ink}
                  strokeWidth={side * 0.085}
                />
              ) : null}
            </g>
            {wrong ? <WrongCellMark x={place.x} y={place.y} side={side} width={place.width} /> : null}
          </g>
        );
      })}
      {card.targets.map((target, index) => (
        <g
          key={target.kind}
          role="button"
          aria-label={`Obrazek ${index + 1}`}
          aria-pressed={state.pick === index}
          data-target={index}
          data-cell={`${target.cell[0]},${target.cell[1]}`}
          data-picked={state.pick === index || undefined}
          data-wrong={wrongPick === index || undefined}
          aria-disabled={walking || undefined}
          onClick={() => {
            onPicture(index);
          }}
          className={cn(!walking && "cursor-pointer")}
        >
          <rect x={target.cell[0] * CELL} y={target.cell[1] * CELL} width={CELL} height={CELL} fill="transparent" />
        </g>
      ))}
    </svg>
  );
}
