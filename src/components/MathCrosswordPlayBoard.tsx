import { useId, useState, type MouseEvent } from "react";
import { ZoomOut } from "lucide-react";
import { WRONG_SYMBOL_MOTION, WrongCellMark } from "@/components/WrongCellMark";
import { useBoardZoom } from "@/hooks/useBoardZoom";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/i18n/t";
import type { MathCell, MathCrosswordCard } from "@/lib/math-crossword/card";
import { crosswordGaps, crosswordSize } from "@/lib/math-crossword/layout";
import { entryOf, type MathCrosswordPlayState } from "@/lib/math-crossword/play";
import { MATH_CROSSWORD_SHEET } from "@/lib/math-crossword/sheet";
import { isZoomed } from "@/lib/play/board-zoom";
import { cn } from "@/lib/utils";

/** One cell in board units. The board is one SVG that scales to the space the game view gives it. */
const CELL = 100;
/** Room around the board for the selected frame, which stands a little outside its cell. */
const MARGIN = 6;
const FRAME_STROKE = 2.5;
const SELECTED_STROKE = 9;
const CARET_STROKE = 4;
const HATCH = 16;

/** Width over height of the board, so the view can size the board's cell to it (see `PlayShell` `boardAspect`). */
export function mathCrosswordBoardAspect(card: MathCrosswordCard): number {
  const { cols, rows } = crosswordSize(card);
  return (cols * CELL + 2 * MARGIN) / (rows * CELL + 2 * MARGIN);
}

/** Font size of a cell's text in board units, as on paper (`glyphRatio`, `longGlyphRatio` from three characters). */
function textSize(text: string): number {
  const sheet = MATH_CROSSWORD_SHEET;
  return CELL * (text.length >= sheet.longGlyphFrom ? sheet.longGlyphRatio : sheet.glyphRatio);
}

/** The text of a given cell: its number, sign or "=". */
function givenText(card: MathCrosswordCard, cell: MathCell): string {
  return cell.kind === "num" ? String(card.values[cell.id]) : cell.kind === "op" ? cell.op : "=";
}

/**
 * The board of the game view (PRD US-52): the crossword as on paper, given numbers, signs and "=" on a gray ground,
 * empty fields on white with the child's number in the accent color, hatched gaps, the selected field (accent frame and
 * a blinking caret, or a light accent ground while the first digit will replace the number) and the marks of a wrong
 * check. It has no text to read; each empty field is a button for assistive technology and carries data attributes for
 * the end-to-end tests (`data-answer` is the field's answer, which the view never shows).
 *
 * Taps go through `click`: an empty field calls `onBlank`, anything else on the board (a given cell, a gap, the room
 * around the crossword) calls `onOutside`.
 *
 * Zoom (glossary "Przybliżenie planszy", `useBoardZoom`): where a cell is smaller than about 40 px on screen, a tap on an
 * empty field zooms the board around it to a cell of about 48 px; a finger pans, two fingers zoom, the magnifier
 * button in the board's corner and every check go back to the whole board.
 */
export function MathCrosswordPlayBoard({
  card,
  cardKey,
  state,
  onBlank,
  onOutside,
}: {
  card: MathCrosswordCard;
  cardKey: string;
  state: MathCrosswordPlayState;
  onBlank: (id: number) => void;
  onOutside: () => void;
}) {
  const language = useLanguage();
  // The page's printed card has its own hatch pattern; an id of this board alone, safe inside `url(#…)`.
  const hatchId = `math-crossword-play-hatch-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const { cols, rows } = crosswordSize(card);
  const blanks = new Set(card.blanks);
  const order = new Map(state.blanks.map((id, index) => [id, index]));
  const boxWidth = cols * CELL + 2 * MARGIN;
  const zoom = useBoardZoom(mathCrosswordBoardAspect(card));
  const { view, frame } = zoom;
  const [lastDirty, setLastDirty] = useState(state.dirty);

  // A check (right or wrong) shows the whole board, so every wrong field is in sight.
  if (state.dirty !== lastDirty) {
    setLastDirty(state.dirty);
    if (!state.dirty) {
      zoom.reset();
    }
  }

  /** Zooms to an empty field when its cell is small on screen (board units → px of the container at scale 1). */
  function focusCell(row: number, col: number): void {
    if (frame === null) {
      return;
    }
    const px = frame.board.width / boxWidth;
    zoom.focus(CELL * px, {
      x: frame.board.x + (MARGIN + (col + 0.5) * CELL) * px,
      y: frame.board.y + (MARGIN + (row + 0.5) * CELL) * px,
    });
  }

  return (
    <div
      {...zoom.containerProps}
      data-board-zoom={view.scale}
      className={cn("absolute inset-0 touch-none overflow-hidden")}
    >
      <div
        style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}
        className={cn(
          "absolute inset-0 origin-top-left will-change-transform",
          zoom.easing && "transition-transform duration-200 ease-out motion-reduce:transition-none",
        )}
      >
        <svg
          viewBox={`${-MARGIN} ${-MARGIN} ${boxWidth} ${rows * CELL + 2 * MARGIN}`}
          role="group"
          aria-label={t(language, "play.board")}
          data-card-key={cardKey}
          onClick={onOutside}
          className={cn("absolute inset-0 size-full")}
        >
          <defs>
            <pattern
              id={hatchId}
              width={HATCH}
              height={HATCH}
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <line x1="0" y1="0" x2="0" y2={HATCH} stroke="var(--muted-foreground)" strokeWidth={3} />
            </pattern>
          </defs>
          <g pointerEvents="none">
            {crosswordGaps(card).map(({ row, col }) => (
              <rect
                key={`${row},${col}`}
                x={col * CELL}
                y={row * CELL}
                width={CELL}
                height={CELL}
                fill={`url(#${hatchId})`}
              />
            ))}
          </g>
          <g
            pointerEvents="none"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
            textAnchor="middle"
            fill="var(--foreground)"
            data-given=""
          >
            {card.cells.map((cell) => {
              if (cell.kind === "num" && blanks.has(cell.id)) {
                return null;
              }
              const text = givenText(card, cell);
              const size = textSize(text);
              const bold = cell.kind === "num" || (MATH_CROSSWORD_SHEET.boldSigns as readonly string[]).includes(text);
              return (
                <g key={`${cell.row},${cell.col}`}>
                  <rect
                    x={cell.col * CELL}
                    y={cell.row * CELL}
                    width={CELL}
                    height={CELL}
                    fill="var(--muted)"
                    stroke="var(--foreground)"
                    strokeWidth={FRAME_STROKE}
                  />
                  <text
                    x={cell.col * CELL + CELL / 2}
                    y={cell.row * CELL + CELL / 2 + size * MATH_CROSSWORD_SHEET.baselineShift}
                    fontSize={size}
                    fontWeight={bold ? "bold" : undefined}
                  >
                    {text}
                  </text>
                </g>
              );
            })}
          </g>
          {card.cells.map((cell) => {
            if (cell.kind !== "num" || !blanks.has(cell.id)) {
              return null;
            }
            const { id } = cell;
            const x = cell.col * CELL;
            const y = cell.row * CELL;
            const entry = entryOf(state, id);
            const selected = state.selected === id;
            const wrong = state.wrong.includes(id);
            const size = textSize(entry);
            return (
              <g
                key={id}
                role="button"
                aria-label={t(language, "play.fieldWithValue", {
                  number: (order.get(id) ?? 0) + 1,
                  value: entry === "" ? t(language, "play.empty") : entry,
                })}
                aria-current={selected || undefined}
                data-blank={id}
                data-answer={card.values[id]}
                data-entry={entry === "" ? undefined : entry}
                data-selected={selected || undefined}
                data-wrong={wrong || undefined}
                onClick={(event: MouseEvent<SVGGElement>) => {
                  event.stopPropagation();
                  onBlank(id);
                  focusCell(cell.row, cell.col);
                }}
                className={cn("cursor-pointer")}
              >
                <rect
                  x={x}
                  y={y}
                  width={CELL}
                  height={CELL}
                  fill="var(--card)"
                  stroke="var(--foreground)"
                  strokeWidth={FRAME_STROKE}
                />
                {selected && state.replace ? (
                  <rect
                    data-replace=""
                    x={x + 6}
                    y={y + 6}
                    width={CELL - 12}
                    height={CELL - 12}
                    fill="var(--primary)"
                    opacity={0.15}
                    pointerEvents="none"
                  />
                ) : null}
                {entry === "" ? null : (
                  <text
                    key={entry}
                    x={x + CELL / 2}
                    y={y + CELL / 2 + size * MATH_CROSSWORD_SHEET.baselineShift}
                    fill="var(--primary)"
                    fontFamily="ui-sans-serif, system-ui, sans-serif"
                    fontSize={size}
                    fontWeight={600}
                    textAnchor="middle"
                    pointerEvents="none"
                    className={cn(
                      "[transform-origin:center] [transform-box:fill-box]",
                      wrong && WRONG_SYMBOL_MOTION,
                      wrong && "motion-reduce:animate-none",
                    )}
                  >
                    {entry}
                  </text>
                )}
                {wrong ? <WrongCellMark x={x} y={y} side={CELL} /> : null}
                {selected ? (
                  <>
                    <rect
                      x={x - 1.5}
                      y={y - 1.5}
                      width={CELL + 3}
                      height={CELL + 3}
                      rx={8}
                      fill="none"
                      stroke="var(--primary)"
                      strokeWidth={SELECTED_STROKE}
                      pointerEvents="none"
                    />
                    {state.replace ? null : (
                      <line
                        data-caret=""
                        x1={x + CELL / 2 + (entry.length * size * 0.56) / 2 + 5}
                        x2={x + CELL / 2 + (entry.length * size * 0.56) / 2 + 5}
                        y1={y + 20}
                        y2={y + CELL - 20}
                        stroke="var(--primary)"
                        strokeWidth={CARET_STROKE}
                        pointerEvents="none"
                        className={cn("animate-[play-caret_1s_step-end_infinite] motion-reduce:animate-none")}
                      />
                    )}
                  </>
                ) : null}
              </g>
            );
          })}
        </svg>
      </div>
      {isZoomed(view) ? (
        <button
          type="button"
          aria-label={t(language, "play.wholeBoard")}
          data-whole-board=""
          onPointerDown={(event) => {
            // Not a gesture of the board, and the focus stays on the view (Enter keeps ending the entry).
            event.stopPropagation();
            event.preventDefault();
          }}
          onClick={(event) => {
            event.stopPropagation();
            zoom.reset();
          }}
          className={cn(
            "bg-card border-border text-foreground absolute right-1 bottom-1 flex size-12 items-center justify-center rounded-full border-2 shadow-md outline-none [-webkit-tap-highlight-color:transparent]",
            "focus-visible:ring-ring/50 animate-[play-fade-in_0.2s_ease-out] focus-visible:ring-[3px] motion-reduce:animate-none",
          )}
        >
          <ZoomOut aria-hidden className={cn("size-6")} />
        </button>
      ) : null}
    </div>
  );
}
