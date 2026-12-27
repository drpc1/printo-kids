import { useCallback, useMemo, useState, type ReactNode } from "react";
import { Arrow, CentredText, Flag, Picture, StartMarker } from "@/components/CodingDrawings";
import { WrongCellMark } from "@/components/WrongCellMark";
import { useElementSize, type ElementSize } from "@/hooks/useElementSize";
import { useGridPathPointer } from "@/hooks/useGridPathPointer";
import { useLanguage } from "@/hooks/useLanguage";
import type { WalkReplay } from "@/hooks/useWalkReplay";
import { t } from "@/i18n/t";
import { codingKey, type Cell, type CodingCard } from "@/lib/coding/card";
import { startTextSize } from "@/lib/coding/layout";
import { codingLevelById, type CodingLevel } from "@/lib/coding/levels";
import { codingAnswer, doneFields, isGivenField, routeTarget, tapRoute, type CodingPlayState } from "@/lib/coding/play";
import { CODING_BOARD, CODING_SHEET } from "@/lib/coding/sheet";
import { cn } from "@/lib/utils";

/**
 * Board units (values from the mockup, `context/changes/coding-on-screen/mockup.mts`): a grid cell of `CELL` from
 * (0, 0).
 */
const CELL = CODING_BOARD.cell;
const GRID_STROKE = 0.22;
const FRAME_STROKE = 0.5;
const FLAG_SHARE = 0.66;
const FLAG_POLE_STROKE = 0.5;
const FLAG_OUTLINE_STROKE = 0.25;
const PICTURE_SHARE = 0.32;
const PICTURE_STROKE = 0.9;
const CHARACTER_SHARE = 0.88;
/** The child's route (Wykonaj): a thick, see-through line through the centres of its cells. */
const ROUTE_WIDTH = 2.4;
const ROUTE_OPACITY = 0.6;
/** The dot on the end of the route when there is no character to stand there ("Brak"). */
const ROUTE_END_RADIUS = ROUTE_WIDTH * 0.9;

/**
 * The fields and the grid are sized in screen pixels, by floors per mode (`SIZES`). Zapisz (decision 2026-12-16): a
 * field 44–56 px high, a grid cell at least 24 px, because the child writes into the fields and does not tap the grid.
 * Wykonaj: the fields are only read, so they may be 32–40 px high and the grid cell, which the child taps and leads a
 * finger over, is at least 32 px. Fields stand 4 px apart (seven "3 →" fields of 44 px fit one above another on a phone
 * turned sideways), 10 px from the grid, with `MARGIN_PX` around the board for the selection ring; a "3 →" field is
 * `GROUPED_RATIO` times as wide as high (the mockup's sizes). Only a screen too small for the floors gets smaller
 * fields, down to `FIELD_FLOOR_PX`. `cellComfort` is the grid cell up to which a bigger cell counts for more than
 * bigger fields: while the cell can stay that big the fields keep their largest size, below it the fields and the cell
 * shrink together (in Wykonaj the cell comes first).
 */
interface ModeSizes {
  fieldMax: number;
  fieldMin: number;
  cellMin: number;
  cellComfort: number;
}

const SIZES: Readonly<Record<CodingCard["mode"], ModeSizes>> = {
  zapisz: { fieldMax: 56, fieldMin: 44, cellMin: 24, cellComfort: 34 },
  wykonaj: { fieldMax: 40, fieldMin: 32, cellMin: 32, cellComfort: 48 },
};
const FIELD_FLOOR_PX = 28;
const FIELD_STEP_PX = 0.5;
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
  /** The field and the cell keep the floors of the mode. */
  floors: boolean;
  score: number;
}

/**
 * Picks where the fields go in the board's box (px). They stand in rows like text, in one block under the grid (its
 * rows may be wider than the grid) or beside it, with the number of rows and the field size that keep the floors and
 * let the cell and the fields be biggest: the score is the smaller of the cell over the mode's comfortable cell and the field
 * over its largest field, and a tie goes to the bigger cell. A box too small for the floors takes the best score. Upright the block lands under the grid; on a phone turned sideways the block of
 * many fields lands beside it.
 */
function arrange(level: CodingLevel, count: number, box: ElementSize, mode: CodingCard["mode"]): Arrangement {
  const { fieldMax, fieldMin, cellMin, cellComfort } = SIZES[mode];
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
      for (let field = fieldMax; field >= FIELD_FLOOR_PX; field -= FIELD_STEP_PX) {
        const blockWidth = perRow * field * ratio + (perRow - 1) * FIELD_GAP_PX;
        const blockHeight = rows * field + (rows - 1) * FIELD_GAP_PX;
        const fits = beside ? blockHeight <= height : blockWidth <= width;
        const cell = beside
          ? Math.min((width - FIELDS_FROM_GRID_PX - blockWidth) / level.cols, height / level.rows)
          : Math.min(width / level.cols, (height - FIELDS_FROM_GRID_PX - blockHeight) / level.rows);
        if (!fits || cell <= 0) {
          continue;
        }
        const floors = field >= fieldMin && cell >= cellMin;
        const score = Math.min(cell / cellComfort, field / fieldMax);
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
function layoutBoard(level: CodingLevel, count: number, box: ElementSize, mode: CodingCard["mode"]): BoardLayout {
  const { beside, rows, perRow, field, cell } = arrange(level, count, box, mode);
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

function sameCell(a: Cell, b: Cell): boolean {
  return a[0] === b[0] && a[1] === b[1];
}

/** The cell of a grid index (`row * cols + col`). */
function cellOf(index: number, cols: number): Cell {
  return [index % cols, Math.floor(index / cols)];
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
 * game view gives it (measured), by the floors of the mode (`SIZES`): the grid cell as big as the rest of the box
 * allows, with the fields under the grid on a phone upright and mostly beside it on a phone turned sideways.
 *
 * Zapisz: a check lets the character walk the child's fields, one step at a time (`replay`; the walk is
 * `CodingWriteCheck.cells`); without a character ("Brak") the "Start" circle stays on the start and the line of the
 * walk, with a dot on its end, builds. While it goes the fields, the palette and ✓ rest; after it every field unlike
 * the card's command has the burgundy frame (`state.wrong`) and the first of them is selected. The right way is never
 * shown.
 *
 * Wykonaj: the child leads the route over the grid (droga dziecka, `state.route`) by taps and with a finger
 * (`useGridPathPointer`; `routeTarget` and `tapRoute` are the rules). The character stands on the end of the route and
 * goes on with it; the cells of the route are joined by a thick, see-through line in the accent colour. Without a
 * character ("Brak") the "Start" circle stays on the start and only the line, with a dot on its end, moves. The fields
 * are only read: the first `doneFields` of them are lit (ink colour), the rest grey, whatever the route is. After a
 * wrong check the first cell off the card's path has the burgundy frame and the route from it on is burgundy (zła
 * droga); the right way is never shown. The board has no text to read but "Start" without a character, which is part
 * of the card.
 *
 * Each field, and in Wykonaj each cell, is a button for assistive technology and carries data attributes for the
 * end-to-end tests; `data-answer` on the board is the card's commands, which the view never shows; `data-grid` is the
 * grid's frame; `data-route` is the line of the route.
 */
export function CodingPlayBoard({
  card,
  state,
  replay,
  characterSrc,
  onField,
  onCell,
}: {
  card: CodingCard;
  state: CodingPlayState;
  /** How much of the Zapisz check's walk is seen; the board rests while it goes. */
  replay: WalkReplay;
  /** The character in the start cell; `null` for "Brak" (the "Start" circle). */
  characterSrc: string | null;
  onField: (index: number) => void;
  /** A tap on a cell (or a finger leading the route onto it); Wykonaj only. */
  onCell: (cell: Cell) => void;
}) {
  const level = codingLevelById(card.level);
  const follows = card.mode === "wykonaj";
  const { cols, rows } = level;
  const [element, setElement] = useState<SVGSVGElement | null>(null);
  const measured = useElementSize(element);
  const box = measured === null || measured.width <= 0 || measured.height <= 0 ? FALLBACK_BOX : measured;
  const count = state.fields.length;
  const layout = useMemo(() => layoutBoard(level, count, box, card.mode), [level, count, box, card.mode]);
  const { px } = layout;
  const grid = useMemo(() => <BoardGrid card={card} level={level} />, [card, level]);
  const { svgRef, svgProps, clickCell } = useGridPathPointer({
    cols,
    rows,
    unit: CELL,
    disabled: !follows || state.solved,
    target: (point) => {
      const cell = routeTarget(state, card, point);
      return cell === null ? null : cell[1] * cols + cell[0];
    },
    leads: (index) => {
      const cell = cellOf(index, cols);
      return state.route.some((visited) => sameCell(visited, cell)) || tapRoute(state, card, cell) !== state;
    },
    onCell: (index) => {
      onCell(cellOf(index, cols));
    },
  });
  const language = useLanguage();
  const startWord = t(language, "sheet.label.start");
  const attach = useCallback(
    (node: SVGSVGElement | null) => {
      svgRef.current = node;
      setElement(node);
    },
    [svgRef],
  );
  const { shown, walking } = replay;
  // Zapisz: the walk of the check up to the step seen (the start alone without a check); Wykonaj: the child's route.
  const route = follows || state.check?.mode !== "zapisz" ? state.route : state.check.cells.slice(0, shown + 1);
  const routeEnd = route[route.length - 1];
  // The wrong cell is never the start, so the line up to it keeps at least the start and the tail starts one cell back.
  const { wrongFrom } = state;
  const wrongAt = wrongFrom === null ? -1 : route.findIndex((cell) => sameCell(cell, wrongFrom));
  const goodCells = wrongAt > 0 ? route.slice(0, wrongAt) : route;
  const tailCells = wrongAt > 0 ? route.slice(wrongAt - 1) : [];
  const walker = characterSrc === null ? card.start : routeEnd;
  const walkerCentre = centre(walker);
  const goalCentre = centre(card.goal);
  const done = doneFields(state, card);

  return (
    <svg
      ref={attach}
      viewBox={layout.viewBox}
      role="group"
      aria-label={t(language, "play.card")}
      data-card-key={codingKey(card)}
      data-answer={codingAnswer(card)}
      {...(follows ? svgProps : {})}
      className={cn("absolute inset-0 size-full overflow-visible", follows && "cursor-pointer touch-none")}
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
      {route.length > 1 ? (
        <g
          fill="none"
          strokeWidth={ROUTE_WIDTH}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity={ROUTE_OPACITY}
          pointerEvents="none"
        >
          {goodCells.length > 1 ? <polyline data-route="" points={points(goodCells)} stroke="var(--primary)" /> : null}
          {tailCells.length > 1 ? (
            <polyline data-wrong-tail="" points={points(tailCells)} stroke="var(--destructive)" />
          ) : null}
        </g>
      ) : null}
      {route.length > 1 && characterSrc === null ? (
        <circle
          data-route-end=""
          cx={centre(routeEnd).x}
          cy={centre(routeEnd).y}
          r={ROUTE_END_RADIUS}
          fill={tailCells.length > 0 ? "var(--destructive)" : "var(--primary)"}
          pointerEvents="none"
        />
      ) : null}
      <g data-walker="" data-cell={`${walker[0]},${walker[1]}`} pointerEvents="none">
        <StartMarker
          x={walkerCentre.x}
          y={walkerCentre.y}
          label={startWord}
          characterSrc={characterSrc}
          characterSize={CELL * CHARACTER_SHARE}
          circleRadius={CELL * CODING_SHEET.startCircleShare}
          textSize={startTextSize(startWord, CELL, CODING_BOARD.startCircleStroke)}
          circleStroke={CODING_BOARD.startCircleStroke}
        />
      </g>
      {follows && state.wrongFrom !== null ? (
        <WrongCellMark x={state.wrongFrom[0] * CELL} y={state.wrongFrom[1] * CELL} side={CELL} />
      ) : null}
      {follows
        ? card.blocked.flatMap((blockedRow, r) =>
            blockedRow.map((blocked, c) => {
              const cell: Cell = [c, r];
              const onRoute = route.some((visited) => sameCell(visited, cell));
              return (
                <g
                  key={`${r}-${c}`}
                  role="button"
                  aria-label={t(language, "play.gridCell", { row: r + 1, column: c + 1 })}
                  aria-pressed={onRoute}
                  aria-disabled={blocked || undefined}
                  data-cell={`${c},${r}`}
                  data-on-route={onRoute || undefined}
                  data-wrong-from={(state.wrongFrom !== null && sameCell(state.wrongFrom, cell)) || undefined}
                  onClick={(event) => {
                    clickCell(event, r * cols + c);
                  }}
                >
                  <rect x={c * CELL} y={r * CELL} width={CELL} height={CELL} fill="transparent" />
                </g>
              );
            }),
          )
        : null}
      {state.fields.map((field, index) => {
        const place = layout.fields[index];
        const given = isGivenField(card, index);
        // A wrong check selects the first wrong field at once.
        const selected = !walking && state.selected === index;
        const wrong = !walking && state.wrong.includes(index);
        // Wykonaj: a field the route has done is lit; the others are grey like given fields on paper.
        const lit = follows && index < done;
        const ink = given && !lit ? "var(--muted-foreground)" : "var(--foreground)";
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
            aria-label={t(language, "play.field", { number: index + 1 })}
            aria-pressed={selected}
            aria-disabled={given || walking || undefined}
            data-done={lit || undefined}
            data-field={index}
            data-given={given || undefined}
            data-selected={selected || undefined}
            data-count={field.count ?? undefined}
            data-dir={field.dir ?? undefined}
            data-wrong={wrong || undefined}
            onClick={() => {
              onField(index);
            }}
            onPointerDown={
              follows
                ? (event) => {
                    // The fields are only read: a touch on one is not a tap on the grid.
                    event.stopPropagation();
                  }
                : undefined
            }
            className={cn(!given && !walking && "cursor-pointer")}
          >
            {selected ? (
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
              fill={given && !lit ? "var(--muted)" : "var(--card)"}
              stroke={given && !lit ? "var(--muted-foreground)" : "var(--foreground)"}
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
    </svg>
  );
}
