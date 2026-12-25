import { WRONG_SYMBOL_MOTION, WrongCellMark } from "@/components/WrongCellMark";
import { useLanguage } from "@/hooks/useLanguage";
import type { LanguageId } from "@/i18n/languages";
import { t } from "@/i18n/t";
import { sudokuBlock } from "@/lib/sudoku/block";
import { sudokuShapeInk } from "@/lib/sudoku/colors";
import type { SudokuCard } from "@/lib/sudoku/generate";
import { sudokuDigitBaselineY } from "@/lib/sudoku/layout";
import type { PlayState } from "@/lib/sudoku/play";
import { SUDOKU_SHEET } from "@/lib/sudoku/sheet";
import { SUDOKU_SHAPE_KEYS, sudokuShapePath } from "@/lib/sudoku/shapes";
import { cn } from "@/lib/utils";

/** One cell in board units. The board is one square SVG that scales to the space the game view gives it. */
const CELL = 100;
/** Thick lines between blocks and the frame. Half of it sticks out of the grid, so the view box keeps that margin. */
const BLOCK_STROKE = 5;
const THIN_STROKE = 2;
const SHAPE_STROKE = 6;
/** Side of a shape or a digit relative to its cell, as on the printed card. */
const SHAPE_SIDE = CELL * SUDOKU_SHEET.shapeScale;
const DIGIT_SIZE = CELL * SUDOKU_SHEET.digitScale;

/**
 * The board of the game view (PRD US-43): given cells on a gray ground, the child's cells on white, the card's shapes
 * or digits, the selected cell, the marks of a wrong check and a short flash on a tapped given cell. It has no text to
 * read; each cell is a button for assistive technology and carries data attributes for the end-to-end tests.
 */
export function SudokuPlayBoard({
  card,
  state,
  colors,
  flash,
  onCell,
}: {
  card: SudokuCard;
  state: PlayState;
  /** Crayon colors for shapes; ignored for digits. */
  colors: boolean;
  /** The given cell to flash and a counter that restarts the flash on every tap. */
  flash: { index: number; count: number } | null;
  onCell: (index: number) => void;
}) {
  const language = useLanguage();
  const size = card.size;
  const side = size * CELL;
  const block = sudokuBlock(size);
  const givens = card.givens.flat();
  const wrong = new Set(state.wrong);
  const margin = BLOCK_STROKE / 2;

  return (
    <svg
      viewBox={`${-margin} ${-margin} ${side + BLOCK_STROKE} ${side + BLOCK_STROKE}`}
      role="group"
      aria-label={t(language, "play.board")}
      className={cn("absolute inset-0 size-full overflow-visible")}
    >
      {state.cells.map((value, index) => {
        const row = Math.floor(index / size);
        const column = index % size;
        const x = column * CELL;
        const y = row * CELL;
        const given = givens[index];
        const isGiven = given !== null;
        return (
          <g
            key={index}
            role="button"
            aria-label={t(language, isGiven ? "play.sudokuCellGiven" : "play.sudokuCell", {
              row: row + 1,
              column: column + 1,
              value: symbolName(language, card, value),
            })}
            aria-current={state.selected === index || undefined}
            data-cell={index}
            data-given={isGiven ? given : undefined}
            data-symbol={value ?? undefined}
            data-wrong={wrong.has(index) || undefined}
            onClick={() => {
              onCell(index);
            }}
            className={cn("cursor-pointer")}
          >
            <rect x={x} y={y} width={CELL} height={CELL} fill={isGiven ? "var(--muted)" : "var(--card)"} />
            {value === null ? null : (
              <Symbol
                key={`${index}:${value}`}
                card={card}
                symbol={value}
                cx={x + CELL / 2}
                cy={y + CELL / 2}
                colors={colors}
                placed={!isGiven}
                wobble={wrong.has(index)}
              />
            )}
            {wrong.has(index) ? <WrongCellMark x={x} y={y} side={CELL} /> : null}
            {flash !== null && flash.index === index ? (
              <rect
                key={flash.count}
                x={x}
                y={y}
                width={CELL}
                height={CELL}
                fill="var(--foreground)"
                pointerEvents="none"
                className={cn("animate-[play-flash_0.35s_ease-out_forwards] opacity-0 motion-reduce:hidden")}
              />
            ) : null}
          </g>
        );
      })}
      <g stroke="var(--muted-foreground)" strokeWidth={THIN_STROKE} strokeOpacity={0.55} pointerEvents="none">
        {Array.from({ length: size - 1 }, (_, i) => (i + 1) * CELL).map((at) => (
          <g key={at}>
            <line x1={at} y1={0} x2={at} y2={side} />
            <line x1={0} y1={at} x2={side} y2={at} />
          </g>
        ))}
      </g>
      <g stroke="var(--foreground)" strokeWidth={BLOCK_STROKE} pointerEvents="none">
        {Array.from({ length: size / block.columns - 1 }, (_, i) => (i + 1) * block.columns * CELL).map((at) => (
          <line key={`v${at}`} x1={at} y1={0} x2={at} y2={side} />
        ))}
        {Array.from({ length: size / block.rows - 1 }, (_, i) => (i + 1) * block.rows * CELL).map((at) => (
          <line key={`h${at}`} x1={0} y1={at} x2={side} y2={at} />
        ))}
        <rect x={0} y={0} width={side} height={side} fill="none" strokeLinejoin="miter" />
      </g>
      {state.selected !== null ? (
        <rect
          x={(state.selected % size) * CELL + 4}
          y={Math.floor(state.selected / size) * CELL + 4}
          width={CELL - 8}
          height={CELL - 8}
          rx={10}
          fill="none"
          stroke="var(--primary)"
          strokeWidth={8}
          pointerEvents="none"
          data-selected=""
        />
      ) : null}
    </svg>
  );
}

/** What a cell holds, for assistive technology: the shape name, the digit, or "puste". */
function symbolName(language: LanguageId, card: SudokuCard, value: number | null): string {
  if (value === null) {
    return t(language, "play.empty");
  }
  return card.symbols === "digits" ? String(value + 1) : t(language, SUDOKU_SHAPE_KEYS[card.shapes[value]]);
}

function Symbol({
  card,
  symbol,
  cx,
  cy,
  colors,
  placed,
  wobble,
}: {
  card: SudokuCard;
  symbol: number;
  cx: number;
  cy: number;
  colors: boolean;
  /** A child's symbol pops in when placed; a given one stays still. */
  placed: boolean;
  wobble: boolean;
}) {
  const motion = cn(
    "[transform-box:fill-box] [transform-origin:center] motion-reduce:animate-none",
    placed && "animate-[play-pop_0.25s_ease-out]",
    wobble && WRONG_SYMBOL_MOTION,
  );
  if (card.symbols === "digits") {
    return (
      <text
        x={cx}
        y={sudokuDigitBaselineY(cy, DIGIT_SIZE, SUDOKU_SHEET.digitBaselineShift)}
        fill="var(--foreground)"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
        fontSize={DIGIT_SIZE}
        fontWeight={600}
        textAnchor="middle"
        pointerEvents="none"
        className={motion}
      >
        {symbol + 1}
      </text>
    );
  }
  const shape = card.shapes[symbol];
  const ink = sudokuShapeInk(shape, colors);
  return (
    <path
      d={sudokuShapePath(shape, cx, cy, SHAPE_SIDE)}
      fill={colors ? ink : "none"}
      stroke={ink}
      strokeWidth={SHAPE_STROKE}
      strokeLinejoin="round"
      pointerEvents="none"
      className={motion}
    />
  );
}
