import { useMemo, useState, type ReactNode } from "react";
import { Arrow, CentredText, Flag, Picture, StartMarker } from "@/components/CodingDrawings";
import { WrongCellMark } from "@/components/WrongCellMark";
import { useElementSize, type ElementSize } from "@/hooks/useElementSize";
import type { WalkReplay } from "@/hooks/useWalkReplay";
import { codingKey, type Cell, type CodingCard } from "@/lib/coding/card";
import { codingLevelById, type CodingLevel } from "@/lib/coding/levels";
import { codingAnswer, isGivenField, type CodingPlayState } from "@/lib/coding/play";
import { cn } from "@/lib/utils";

/**
 * Board units (values from the mockup, `context/changes/coding-on-screen/mockup.mts`): a grid cell of `CELL` from
 * (0, 0).
 */
const CELL = 10;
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
 * The fields and the grid are sized in screen pixels, by the plan's floors (decision 2026-12-16): a field 44–56 px
 * high, a grid cell at least 24 px (in Zapisz the child does not tap the grid). Fields stand 4 px apart (seven "3 →"
 * fields of 44 px fit one above another on a phone turned sideways), 10 px from the grid, with `MARGIN_PX` around the
 * board for the selection ring; a "3 →" field is `GROUPED_RATIO` times as wide as high (the mockup's sizes). Only a
 * screen too small for the floors gets smaller fields, down to `FIELD_FLOOR_PX`. `CELL_COMFORT_PX` is the grid cell
 * of Poziom 4 on a phone upright in the mockup: while the cell can stay that big the fields keep 56 px, below it the
 * fields and the cell shrink together.
 */
const FIELD_MAX_PX = 56;
const FIELD_MIN_PX = 44;
const CELL_MIN_PX = 24;
const FIELD_FLOOR_PX = 28;
const FIELD_STEP_PX = 0.5;
const CELL_COMFORT_PX = 34;
const FIELD_GAP_PX = 4;
const FIELDS_FROM_GRID_PX = 10;
const MARGIN_PX = 6;
const FIELD_STROKE_PX = 2;
const FIELD_RADIUS_PX = 8;
const SELECTED_STROKE_PX = 4;
const SELECTED_OFFSET_PX = 1;
const SLOT_STROKE_PX = 1.5;
const SLOT_RADIUS_PX = 4;
const GROUPED_RATIO = 1.55;
/** The board's box before it is measured (it is measured before the first paint): a phone upright. */
const FALLBACK_BOX: ElementSize = { width: 348, height: 460 };

interface FieldPlace {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface BoardLayout {
  /** Board units per screen pixel. */
  px: number;
  fields: FieldPlace[];
  viewBox: string;
}

interface Arrangement {
  /** The block of fields stands beside the grid (to its right), or under it. */
  beside: boolean;
  rows: number;
  perRow: number;
  /** Field height and grid cell, px. */
  field: number;
  cell: number;
  /** The field and the cell keep the floors. */
  floors: boolean;
  score: number;
}

/**
 * Picks where the fields go in the board's box (px). They stand in rows like text, in one block under the grid (its
 * rows may be wider than the grid) or beside it, with the number of rows and the field size that keep the floors and
 * let the cell and the fields be biggest: the score is the smaller of the cell over `CELL_COMFORT_PX` and the field
 * over `FIELD_MAX_PX`, and a tie goes to the bigger cell. A box too small for the floors takes the best score. Upright the block lands under the grid; on a phone turned sideways the block of
 * many fields lands beside it.
 */
function arrange(level: CodingLevel, count: number, box: ElementSize): Arrangement {
  const width = box.width - 2 * MARGIN_PX;
  const height = box.height - 2 * MARGIN_PX;
  const ratio = level.grouped ? GROUPED_RATIO : 1;
  let best: Arrangement | null = null;
  for (const beside of [false, true]) {
    for (let rows = 1; rows <= Math.max(1, count); rows += 1) {
      const perRow = Math.ceil(count / rows);
      if (rows > 1 && Math.ceil(count / (rows - 1)) === perRow) {
        // One row fewer holds as many to a row: the same block, already tried.
        continue;
      }
      for (let field = FIELD_MAX_PX; field >= FIELD_FLOOR_PX; field -= FIELD_STEP_PX) {
        const blockWidth = perRow * field * ratio + (perRow - 1) * FIELD_GAP_PX;
        const blockHeight = rows * field + (rows - 1) * FIELD_GAP_PX;
        const fits = beside ? blockHeight <= height : blockWidth <= width;
        const cell = beside
          ? Math.min((width - FIELDS_FROM_GRID_PX - blockWidth) / level.cols, height / level.rows)
          : Math.min(width / level.cols, (height - FIELDS_FROM_GRID_PX - blockHeight) / level.rows);
        if (!fits || cell <= 0) {
          continue;
        }
        const floors = field >= FIELD_MIN_PX && cell >= CELL_MIN_PX;
        const score = Math.min(cell / CELL_COMFORT_PX, field / FIELD_MAX_PX);
        const better =
          best === null ||
          (floors && !best.floors) ||
          (floors === best.floors && (score > best.score + 1e-9 || (score > best.score - 1e-9 && cell > best.cell)));
        if (better) {
          best = { beside, rows, perRow, field, cell, floors, score };
        }
      }
    }
  }
  // A box too small for any block (never on a phone): one row of the smallest fields under a tiny grid.
  return best ?? { beside: false, rows: 1, perRow: count, field: FIELD_FLOOR_PX, cell: 1, floors: false, score: 0 };
}

/**
 * The board laid out in its box: the grid stays at (0, 0) in board units (`CELL` a cell), the fields and the view box
 * are counted from the arrangement in pixels. The SVG fits the view box into the box (`meet`), so on screen a cell is
 * the arranged cell and a field the arranged field.
 */
function layoutBoard(level: CodingLevel, count: number, box: ElementSize): BoardLayout {
  const { beside, rows, perRow, field, cell } = arrange(level, count, box);
  const fieldWidth = field * (level.grouped ? GROUPED_RATIO : 1);
  const gridWidth = level.cols * cell;
  const gridHeight = level.rows * cell;
  const blockWidth = perRow * fieldWidth + (perRow - 1) * FIELD_GAP_PX;
  const blockHeight = rows * field + (rows - 1) * FIELD_GAP_PX;
  const contentWidth = beside ? gridWidth + FIELDS_FROM_GRID_PX + blockWidth : Math.max(gridWidth, blockWidth);
  const contentHeight = beside ? Math.max(gridHeight, blockHeight) : gridHeight + FIELDS_FROM_GRID_PX + blockHeight;
  // Pixels from the content's top-left corner.
  const gridX = beside ? 0 : (contentWidth - gridWidth) / 2;
  const gridY = beside ? (contentHeight - gridHeight) / 2 : 0;
  const blockX = beside ? gridWidth + FIELDS_FROM_GRID_PX : (contentWidth - blockWidth) / 2;
  const blockY = beside ? (contentHeight - blockHeight) / 2 : gridHeight + FIELDS_FROM_GRID_PX;
  const px = CELL / cell;
  const fields = Array.from({ length: count }, (_, index): FieldPlace => {
    const row = Math.floor(index / perRow);
    const inRow = Math.min(perRow, count - row * perRow);
    const rowWidth = inRow * fieldWidth + (inRow - 1) * FIELD_GAP_PX;
    return {
      x: (blockX + (blockWidth - rowWidth) / 2 + (index % perRow) * (fieldWidth + FIELD_GAP_PX) - gridX) * px,
      y: (blockY + row * (field + FIELD_GAP_PX) - gridY) * px,
      width: fieldWidth * px,
      height: field * px,
    };
  });
  const viewBox = [
    (-gridX - MARGIN_PX) * px,
    (-gridY - MARGIN_PX) * px,
    (contentWidth + 2 * MARGIN_PX) * px,
    (contentHeight + 2 * MARGIN_PX) * px,
  ].join(" ");
  return { px, fields, viewBox };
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
        data-grid=""
      />
    </g>
  );
}

/**
 * The board of the game view (PRD US-50): the card's grid with its grey obstacles, the character in the start cell (a
 * "Start" circle without one), the flag (Zapisz) or the three pictures (Wykonaj), and the fields under the grid like
 * the answer boxes on paper. Example fields (and every field in Wykonaj) are grey and given; an empty part of a field
 * has a dashed frame; the selected field has a ring in the accent colour. The board lays itself out in the box the
 * game view gives it (measured): the fields at least 44 px and the grid cell as big as the rest of the box allows, with
 * the fields under the grid on a phone upright and mostly beside it on a phone turned sideways.
 *
 * After a check the character walks the check's cells step by step (`replay`, see `useWalkReplay`): it stands on the
 * last cell shown and the cells it walked are joined by a thick line in the accent colour, burgundy from the first step
 * off the card's path; the field whose step it has just made has the accent ring. Once the walk is over the framed
 * field (or the wrong picture) has the burgundy frame, and a character stopped before an obstacle or the edge shakes.
 * The right way is never shown. While it walks the fields and pictures take no taps. The board has no text to read but
 * "Start" without a character, which is part of the card.
 *
 * Each field and picture is a button for assistive technology and carries data attributes for the end-to-end tests;
 * `data-answer` on the board is the card's commands, which the view never shows; `data-grid` is the grid's frame.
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
  const [element, setElement] = useState<SVGSVGElement | null>(null);
  const measured = useElementSize(element);
  const box = measured === null || measured.width <= 0 || measured.height <= 0 ? FALLBACK_BOX : measured;
  const count = state.fields.length;
  const layout = useMemo(() => layoutBoard(level, count, box), [level, count, box]);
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
      ref={setElement}
      viewBox={layout.viewBox}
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
        // A wrong check selects the framed field at once; while the character walks the selection stays hidden
        // (also from assistive technology), so it does not give the field away before the frame comes.
        const selected = !walking && state.selected === index;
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
