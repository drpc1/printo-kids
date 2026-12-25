import { SequenceShapeGlyph } from "@/components/SequenceShapeGlyph";
import { WRONG_SYMBOL_MOTION, WrongCellMark } from "@/components/WrongCellMark";
import { useLanguage } from "@/hooks/useLanguage";
import { languageTag, type LanguageId } from "@/i18n/languages";
import { t, type PlainMessageKey } from "@/i18n/t";
import { sequenceShapeInk } from "@/lib/sequence/colors";
import type { SequenceCard } from "@/lib/sequence/generate";
import { sequenceEntry, type SequencePlayState } from "@/lib/sequence/play";
import type { SequenceItem } from "@/lib/sequence/rules";
import { SEQUENCE_SHEET } from "@/lib/sequence/sheet";
import type { SequenceShape } from "@/lib/sequence/shapes";
import { cn } from "@/lib/utils";

/** One field in board units. The board is one SVG that scales to the space the game view gives it. */
const CELL = 100;
/** Space between the fields of a row, as on the printed card. */
const GAP = CELL * SEQUENCE_SHEET.fieldGapRatio;
/** Space between rows: a little more than between fields, so a row reads as one sequence. */
const ROW_GAP = CELL * 0.3;
/** Room around the board for the selected frame and the wrong marks. */
const MARGIN = 8;
const FIELD_STROKE = 2;
const EMPTY_STROKE = 3;
const EMPTY_DASH = "12 9";
const SHAPE_STROKE = 5;
const SHAPE_SIDE = CELL * SEQUENCE_SHEET.shapeScale;
const NUMBER_SIZE = CELL * SEQUENCE_SHEET.numberFontScale;
/**
 * Baseline shift of a number, as a fraction of its font size, so it looks centered in its field. Set explicitly because
 * WebKit ignores `dominant-baseline` on SVG text (the same fix as the sudoku digits).
 */
export const NUMBER_BASELINE_SHIFT = 0.35;

/** Names of the shapes, shared with the sudoku card (`SUDOKU_SHAPE_KEYS`). */
const SEQUENCE_SHAPE_KEYS: Record<SequenceShape, PlainMessageKey> = {
  kolo: "shape.circle",
  kwadrat: "shape.square",
  trojkat: "shape.triangle",
  gwiazdka: "shape.star",
  serce: "shape.heart",
  krzyzyk: "shape.cross",
  strzalka: "shape.arrow",
  romb: "shape.diamond",
  ksiezyc: "shape.moon",
  kropla: "shape.drop",
};

/** Name of a shape for assistive technology (the view shows no text), with a capital: here it stands by itself. */
export function sequenceShapeName(language: LanguageId, shape: SequenceShape): string {
  const name = t(language, SEQUENCE_SHAPE_KEYS[shape]);
  return name.charAt(0).toLocaleUpperCase(languageTag(language)) + name.slice(1);
}

function boardWidth(fieldsPerRow: number): number {
  return fieldsPerRow * CELL + (fieldsPerRow - 1) * GAP;
}

function boardHeight(rowCount: number): number {
  return rowCount * CELL + (rowCount - 1) * ROW_GAP;
}

/** A field's share of the board's width (a field is `CELL` in a board `boardWidth + 2 * MARGIN` wide). */
export function sequenceFieldPerBoardWidth(fieldsPerRow: number): number {
  return CELL / (boardWidth(fieldsPerRow) + 2 * MARGIN);
}

/** A field's share of the board's height (a field is `CELL` in a board `boardHeight + 2 * MARGIN` tall). */
export function sequenceFieldPerBoardHeight(rowCount: number): number {
  return CELL / (boardHeight(rowCount) + 2 * MARGIN);
}

/** Width over height of the board, so the view can size the board's cell to it (see `PlayShell` `boardAspect`). */
export function sequenceBoardAspect(fieldsPerRow: number, rowCount: number): number {
  return (boardWidth(fieldsPerRow) + 2 * MARGIN) / (boardHeight(rowCount) + 2 * MARGIN);
}

/**
 * The board of the game view (PRD US-47): the card's rows, given fields drawn as on paper (shapes in the crayons of the
 * bar, numbers), empty fields in a dashed frame without the "?" and with the child's element, the selected field and
 * the marks of a wrong check. It has no text to read; each empty field is a button for assistive technology and carries
 * data attributes for the end-to-end tests (`data-answer` is the field's answer, which the view never shows). A field's
 * tap area is larger than its frame: the full row height and over the neighbouring given fields, up to the middle
 * between two empty fields (half the gap when they stand side by side). Given fields take no taps.
 */
export function SequencePlayBoard({
  card,
  state,
  colors,
  onField,
}: {
  card: SequenceCard;
  state: SequencePlayState;
  colors: boolean;
  onField: (row: number, gap: number) => void;
}) {
  const language = useLanguage();
  const width = boardWidth(card.fieldsPerRow);
  const height = boardHeight(card.rows.length);
  const fieldX = (index: number): number => index * (CELL + GAP);
  const rowY = (row: number): number => row * (CELL + ROW_GAP);
  const isWrong = (row: number, gap: number): boolean =>
    state.wrong.some((field) => field.row === row && field.gap === gap);

  return (
    <svg
      viewBox={`${-MARGIN} ${-MARGIN} ${width + 2 * MARGIN} ${height + 2 * MARGIN}`}
      role="group"
      aria-label={t(language, "play.card")}
      data-card-key={card.key}
      className={cn("absolute inset-0 size-full overflow-visible")}
    >
      <g pointerEvents="none">
        {card.rows.map((row, rowIndex) =>
          row.values.map((item, index) =>
            row.gaps.includes(index) ? null : (
              <g key={`${rowIndex},${index}`} data-given-field="">
                <rect
                  x={fieldX(index)}
                  y={rowY(rowIndex)}
                  width={CELL}
                  height={CELL}
                  fill="var(--card)"
                  stroke="var(--foreground)"
                  strokeWidth={FIELD_STROKE}
                />
                <Element
                  item={item}
                  cx={fieldX(index) + CELL / 2}
                  cy={rowY(rowIndex) + CELL / 2}
                  card={card}
                  colors={colors}
                />
              </g>
            ),
          ),
        )}
      </g>
      {card.rows.map((row, rowIndex) =>
        row.gaps.map((gap, gapIndex) => {
          const x = fieldX(gap);
          const y = rowY(rowIndex);
          const center = x + CELL / 2;
          const previous = gapIndex > 0 ? fieldX(row.gaps[gapIndex - 1]) + CELL / 2 : null;
          const next = gapIndex < row.gaps.length - 1 ? fieldX(row.gaps[gapIndex + 1]) + CELL / 2 : null;
          const left = previous === null ? -MARGIN : (previous + center) / 2;
          const right = next === null ? width + MARGIN : (center + next) / 2;
          const top = Math.max(-MARGIN, y - ROW_GAP / 2);
          const bottom = Math.min(height + MARGIN, y + CELL + ROW_GAP / 2);
          const entry = sequenceEntry(state, { row: rowIndex, gap });
          const selected = state.selected !== null && state.selected.row === rowIndex && state.selected.gap === gap;
          const wrong = isWrong(rowIndex, gap);
          return (
            <g
              key={`${rowIndex},${gap}`}
              role="button"
              aria-label={t(language, "play.sequenceField", {
                row: rowIndex + 1,
                field: gap + 1,
                value: itemName(language, entry),
              })}
              aria-current={selected || undefined}
              data-field={`${rowIndex}-${gap}`}
              data-answer={row.values[gap]}
              data-entry={entry ?? undefined}
              data-wrong={wrong || undefined}
              onClick={() => {
                onField(rowIndex, gap);
              }}
              className={cn("cursor-pointer")}
            >
              <rect x={left} y={top} width={right - left} height={bottom - top} fill="transparent" />
              <rect
                x={x}
                y={y}
                width={CELL}
                height={CELL}
                fill="var(--card)"
                stroke="var(--foreground)"
                strokeWidth={EMPTY_STROKE}
                strokeDasharray={EMPTY_DASH}
                pointerEvents="none"
              />
              {entry === null ? null : (
                <g
                  key={String(entry)}
                  pointerEvents="none"
                  className={cn(
                    "[transform-origin:center] animate-[play-pop_0.25s_ease-out] [transform-box:fill-box] motion-reduce:animate-none",
                    wrong && WRONG_SYMBOL_MOTION,
                  )}
                >
                  <Element item={entry} cx={center} cy={y + CELL / 2} card={card} colors={colors} />
                </g>
              )}
              {wrong ? <WrongCellMark x={x} y={y} side={CELL} /> : null}
              {selected ? (
                <rect
                  data-selected=""
                  x={x + 4}
                  y={y + 4}
                  width={CELL - 8}
                  height={CELL - 8}
                  rx={10}
                  fill="none"
                  stroke="var(--primary)"
                  strokeWidth={8}
                  pointerEvents="none"
                />
              ) : null}
            </g>
          );
        }),
      )}
    </svg>
  );
}

/** What a field holds, for assistive technology: the shape name, the number, or "puste". */
function itemName(language: LanguageId, item: SequenceItem | null): string {
  if (item === null) {
    return t(language, "play.empty");
  }
  return typeof item === "number" ? String(item) : sequenceShapeName(language, item);
}

/** A shape in the card's crayon (when colors are on) or a bold number, centered on (cx, cy). */
function Element({
  item,
  cx,
  cy,
  card,
  colors,
}: {
  item: SequenceItem;
  cx: number;
  cy: number;
  card: SequenceCard;
  colors: boolean;
}) {
  if (typeof item === "number") {
    return (
      <text
        x={cx}
        y={cy + NUMBER_SIZE * NUMBER_BASELINE_SHIFT}
        fill="var(--foreground)"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
        fontSize={NUMBER_SIZE}
        fontWeight={SEQUENCE_SHEET.numberFontWeight}
        textAnchor="middle"
      >
        {item}
      </text>
    );
  }
  return (
    <SequenceShapeGlyph
      shape={item}
      cx={cx}
      cy={cy}
      size={SHAPE_SIDE}
      ink={sequenceShapeInk(item, colors, card.shapeColors)}
      filled={colors}
      strokeWidth={SHAPE_STROKE}
    />
  );
}
