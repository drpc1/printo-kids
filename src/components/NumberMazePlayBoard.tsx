import { useMemo } from "react";
import { WrongCellMark } from "@/components/WrongCellMark";
import { useGridPathPointer } from "@/hooks/useGridPathPointer";
import { useLanguage } from "@/hooks/useLanguage";
import type { LanguageId } from "@/i18n/languages";
import { t } from "@/i18n/t";
import { numberMazeCardKey, type NumberMazeCard } from "@/lib/number-maze/card";
import { numberMazeLevelById, type NumberMazeLevel } from "@/lib/number-maze/levels";
import { pathEnd, tapCell, tapTarget, wrongTail, type NumberMazePlayState } from "@/lib/number-maze/play";
import { NUMBER_MAZE_SHEET } from "@/lib/number-maze/sheet";
import { cn } from "@/lib/utils";

const FONT = "ui-sans-serif, system-ui, sans-serif";

/**
 * Board units (values from the mockup, `context/changes/number-maze-on-screen/mockup.mts`): a cell of `CELL`, the grid
 * from (0, 0), a band of `LABEL_BAND` above it for "Start" and below it for "Meta", `MARGIN` at the sides for the
 * outer frame.
 */
const CELL = 10;
const LABEL_BAND = 4.5;
const MARGIN = 1.2;
const LABEL_SIZE = 3.4;
/** "Start" stands this far above the grid (baseline), "Meta" this far below it (baseline). */
const START_BASELINE = -1.3;
const META_BELOW = 3.8;
const CELL_STROKE = 0.18;
const FRAME_STROKE = 0.45;
/** The thick frames of the start and goal cells sit this far inside their cell. */
const ENDPOINT_INSET = 0.45;
const ENDPOINT_STROKE = 0.75;
const ENDPOINT_RADIUS = 0.7;
/** The child's path: a thick, see-through line through the centres of its cells, and a pale tint of the cells. */
const LINE_WIDTH = 2.6;
const LINE_OPACITY = 0.65;
const TINT_OPACITY = 0.16;
/** The pulsing ring on the end of the path while the path has not reached the goal. */
const RING_RADIUS = CELL * 0.36;
const RING_STROKE = 0.8;
const DOT_RADIUS = LINE_WIDTH * 0.9;

/** Width over height of the board, so the view can size the board's cell to it (see `PlayShell` `boardAspect`). */
export function numberMazeBoardAspect(level: NumberMazeLevel): number {
  return (level.cols * CELL + 2 * MARGIN) / (level.rows * CELL + 2 * LABEL_BAND);
}

function cellX(cell: number, cols: number): number {
  return (cell % cols) * CELL;
}

function cellY(cell: number, cols: number): number {
  return Math.floor(cell / cols) * CELL;
}

function points(cells: readonly number[], cols: number): string {
  return cells.map((cell) => `${cellX(cell, cols) + CELL / 2},${cellY(cell, cols) + CELL / 2}`).join(" ");
}

/**
 * The grid as on paper: the cells, the outer frame, the thick frames of the start and goal, "Start" above the start and
 * "Meta" under the goal. Drawn once per card, under the path.
 */
function BoardGrid({ level, language }: { level: NumberMazeLevel; language: LanguageId }) {
  const { cols, rows } = level;
  const width = cols * CELL;
  const height = rows * CELL;
  const goal = cols * rows - 1;
  return (
    <g pointerEvents="none">
      <g fill="none" stroke="var(--foreground)" strokeWidth={CELL_STROKE}>
        {Array.from({ length: cols - 1 }, (_, index) => (
          <line key={`c${index}`} x1={(index + 1) * CELL} y1={0} x2={(index + 1) * CELL} y2={height} />
        ))}
        {Array.from({ length: rows - 1 }, (_, index) => (
          <line key={`r${index}`} x1={0} y1={(index + 1) * CELL} x2={width} y2={(index + 1) * CELL} />
        ))}
      </g>
      <rect
        x={0}
        y={0}
        width={width}
        height={height}
        fill="none"
        stroke="var(--foreground)"
        strokeWidth={FRAME_STROKE}
      />
      {[0, goal].map((cell) => (
        <rect
          key={cell}
          data-endpoint={cell === 0 ? "start" : "goal"}
          x={cellX(cell, cols) + ENDPOINT_INSET}
          y={cellY(cell, cols) + ENDPOINT_INSET}
          width={CELL - 2 * ENDPOINT_INSET}
          height={CELL - 2 * ENDPOINT_INSET}
          rx={ENDPOINT_RADIUS}
          fill="none"
          stroke="var(--foreground)"
          strokeWidth={ENDPOINT_STROKE}
        />
      ))}
      <g fill="var(--foreground)" fontFamily={FONT} fontWeight="bold" textAnchor="middle" fontSize={LABEL_SIZE}>
        <text x={CELL / 2} y={START_BASELINE} data-label="start">
          {t(language, "sheet.label.start")}
        </text>
        <text x={cellX(goal, cols) + CELL / 2} y={height + META_BELOW} data-label="goal">
          {t(language, "sheet.label.finish")}
        </text>
      </g>
    </g>
  );
}

/** The numbers of the card, bold, with the digit shares of the printed card. Drawn once per card, over the path. */
function BoardNumbers({ card, cols }: { card: NumberMazeCard; cols: number }) {
  const widest = String(Math.max(...card.values)).length;
  const fontSize = CELL * (widest > 2 ? NUMBER_MAZE_SHEET.wideDigitShare : NUMBER_MAZE_SHEET.digitShare);
  return (
    <g
      fill="var(--foreground)"
      fontFamily={FONT}
      fontWeight="bold"
      textAnchor="middle"
      fontSize={fontSize}
      pointerEvents="none"
    >
      {card.values.map((value, cell) => (
        <text
          key={cell}
          x={cellX(cell, cols) + CELL / 2}
          y={cellY(cell, cols) + CELL / 2 + fontSize * NUMBER_MAZE_SHEET.baselineShift}
        >
          {value}
        </text>
      ))}
    </g>
  );
}

/**
 * The board of the game view (PRD US-51): the card's grid with its numbers as on paper and the child's path (droga
 * dziecka) from the start: a pale tint of its cells and a thick, see-through line in the accent colour under the
 * numbers, a dot on the start and a pulsing ring on the end of the path (koniec drogi) until the path reaches the goal.
 * After a wrong check the first cell off the card's path has the burgundy frame and the path from it on is burgundy
 * (zła droga). The board has no text to read but "Start" and "Meta", which are part of the card.
 *
 * A finger (or the mouse) put down on the board taps the cell the point means, with slack around the end of the path
 * (`tapTarget`). When that tap was on the path or extended it, the finger leads the path (prowadzenie palcem): every
 * cell it moves onto is a tap on that cell, without slack, and the end of the path itself is skipped. The board takes
 * every touch itself (`touch-none`), so leading the path neither scrolls the page nor starts a system gesture.
 *
 * Each cell is a button for assistive technology, named by its number, and carries data attributes for the end-to-end
 * tests; `data-answer` on the board is the card's path, which the view never shows. The board is one SVG that scales to
 * the space the game view gives it.
 */
export function NumberMazePlayBoard({
  card,
  state,
  onCell,
}: {
  card: NumberMazeCard;
  state: NumberMazePlayState;
  /** A tap on a cell (or a finger leading the path onto it). */
  onCell: (cell: number) => void;
}) {
  const language = useLanguage();
  const level = numberMazeLevelById(card.levelId);
  const { cols, rows } = level;
  const goal = cols * rows - 1;
  const width = cols * CELL;
  const height = rows * CELL;
  const end = pathEnd(state);
  const onPath = new Set(state.path);
  const tail = wrongTail(state);
  const tailAt = tail.length > 0 ? state.path.length - tail.length : -1;
  // The wrong cell is never the start, so the line up to it keeps at least the start and the tail starts one cell back.
  const goodCells = tailAt > 0 ? state.path.slice(0, tailAt) : state.path;
  const tailCells = tailAt > 0 ? state.path.slice(tailAt - 1) : [];
  const grid = useMemo(() => <BoardGrid level={level} language={language} />, [level, language]);
  const numbers = useMemo(() => <BoardNumbers card={card} cols={level.cols} />, [card, level.cols]);

  const { svgRef, svgProps, clickCell } = useGridPathPointer({
    cols,
    rows,
    unit: CELL,
    disabled: state.solved,
    target: (point) => tapTarget(state, card, point),
    leads: (cell) => onPath.has(cell) || tapCell(state, card, cell) !== state,
    onCell,
  });

  return (
    <svg
      ref={svgRef}
      viewBox={`${-MARGIN} ${-LABEL_BAND} ${width + 2 * MARGIN} ${height + 2 * LABEL_BAND}`}
      role="group"
      aria-label={t(language, "play.card")}
      data-card-key={numberMazeCardKey(card)}
      data-path={state.path.join(",")}
      data-answer={card.path.join(",")}
      {...svgProps}
      className={cn("absolute inset-0 size-full cursor-pointer touch-none overflow-visible")}
    >
      <rect x={0} y={0} width={width} height={height} fill="var(--card)" pointerEvents="none" />
      <g fill="var(--primary)" opacity={TINT_OPACITY} pointerEvents="none">
        {state.path.map((cell) => (
          <rect key={cell} x={cellX(cell, cols)} y={cellY(cell, cols)} width={CELL} height={CELL} />
        ))}
      </g>
      {grid}
      <g
        fill="none"
        strokeWidth={LINE_WIDTH}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity={LINE_OPACITY}
        pointerEvents="none"
      >
        {goodCells.length > 1 ? <polyline points={points(goodCells, cols)} stroke="var(--primary)" /> : null}
        {tailCells.length > 1 ? (
          <polyline data-wrong-tail="" points={points(tailCells, cols)} stroke="var(--destructive)" />
        ) : null}
      </g>
      <g pointerEvents="none">
        <circle cx={CELL / 2} cy={CELL / 2} r={DOT_RADIUS} fill="var(--primary)" />
        {!state.solved && end !== goal ? (
          <circle
            data-path-end=""
            cx={cellX(end, cols) + CELL / 2}
            cy={cellY(end, cols) + CELL / 2}
            r={RING_RADIUS}
            fill="none"
            stroke="var(--primary)"
            strokeWidth={RING_STROKE}
            className={cn(
              "[transform-origin:center] animate-[play-pulse_1.1s_ease-in-out_infinite] [transform-box:fill-box] motion-reduce:animate-none",
            )}
          />
        ) : null}
        <circle
          cx={cellX(end, cols) + CELL / 2}
          cy={cellY(end, cols) + CELL / 2}
          r={DOT_RADIUS}
          fill={tailCells.length > 0 ? "var(--destructive)" : "var(--primary)"}
        />
      </g>
      {numbers}
      {state.wrongFrom !== null ? (
        <WrongCellMark x={cellX(state.wrongFrom, cols)} y={cellY(state.wrongFrom, cols)} side={CELL} />
      ) : null}
      {card.values.map((value, cell) => (
        <g
          key={cell}
          role="button"
          aria-label={t(language, "play.numberCell", {
            value,
            row: Math.floor(cell / cols) + 1,
            column: (cell % cols) + 1,
          })}
          aria-pressed={onPath.has(cell)}
          data-cell={cell}
          data-on-path={onPath.has(cell) || undefined}
          data-wrong={cell === state.wrongFrom || undefined}
          onClick={(event) => {
            clickCell(event, cell);
          }}
        >
          <rect x={cellX(cell, cols)} y={cellY(cell, cols)} width={CELL} height={CELL} fill="transparent" />
        </g>
      ))}
    </svg>
  );
}
