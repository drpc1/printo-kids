import { MoneyPile } from "@/components/MoneyPile";
import { WrongRowMark } from "@/components/WrongRowMark";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/i18n/t";
import type { MoneyCard } from "@/lib/money/generate";
import { layoutMoneySheet } from "@/lib/money/layout";
import type { MoneyPlayState } from "@/lib/money/play";
import type { MoneyAnswer } from "@/lib/money/rules";
import { MONEY_SHEET } from "@/lib/money/sheet";
import { cn } from "@/lib/utils";

/** Width of the board in sheet units (mm of the printed card): the piles and the sign field between them. */
const BOARD_WIDTH = MONEY_SHEET.pageWidth - 2 * MONEY_SHEET.inset;
/** The sign field is larger than the printed square, so a finger hits it on a phone (about 75 px at 360 px). */
const SIGN_FIELD = 43;
const ROW_HEIGHT = 45;
const ROW_GAP = 5;
const SIGN_STROKE = 5;

/** Width over height of the board, so the view can size the board's cell to it (see `PlayShell` `boardAspect`). */
export function moneyBoardAspect(rowCount: number): number {
  return (BOARD_WIDTH + 4) / (rowCount * ROW_HEIGHT + (rowCount - 1) * ROW_GAP + 4);
}

/** The sign drawn with strokes, not a font, so every phone draws it alike. Centred on (cx, cy). */
export function MoneySignGlyph({ sign, cx, cy, size }: { sign: MoneyAnswer; cx: number; cy: number; size: number }) {
  const half = size / 2;
  if (sign === "equal") {
    const gap = size * 0.26;
    return (
      <path
        d={`M${cx - half} ${cy - gap}H${cx + half}M${cx - half} ${cy + gap}H${cx + half}`}
        fill="none"
        stroke="currentColor"
        strokeWidth={SIGN_STROKE}
        strokeLinecap="round"
      />
    );
  }
  // "<" has its point on the left (the left pile is the smaller), ">" on the right.
  const tip = sign === "right" ? cx - half : cx + half;
  const open = sign === "right" ? cx + half : cx - half;
  return (
    <path
      d={`M${open} ${cy - half}L${tip} ${cy}L${open} ${cy + half}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={SIGN_STROKE}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

/**
 * The board of the game view (PRD US-44): the card's rows with the two piles and a sign field between them, the
 * selected row, the marks of a wrong check. It has no text to read; each sign field is a button for assistive
 * technology and carries data attributes for the end-to-end tests (`data-answer` is the row's answer, which the
 * view never shows). The board is one SVG that scales to the space the game view gives it.
 */
export function MoneyPlayBoard({
  card,
  state,
  colors,
  onRow,
}: {
  card: MoneyCard;
  state: MoneyPlayState;
  colors: boolean;
  onRow: (index: number) => void;
}) {
  const language = useLanguage();
  const rowCount = card.rows.length;
  const height = rowCount * ROW_HEIGHT + (rowCount - 1) * ROW_GAP;
  const layout = layoutMoneySheet({
    pageWidth: BOARD_WIDTH,
    pageHeight: height,
    inset: 0,
    rowCount,
    bandHeight: 0,
    bandGap: 0,
    rowGap: ROW_GAP,
    signSize: SIGN_FIELD,
    signGap: MONEY_SHEET.signGap,
    pilePadding: MONEY_SHEET.pilePadding,
  });
  const wrong = new Set(state.wrong);

  return (
    <svg
      viewBox={`-2 -2 ${BOARD_WIDTH + 4} ${height + 4}`}
      role="group"
      aria-label={t(language, "play.card")}
      data-card-key={card.key}
      className={cn("absolute inset-0 size-full overflow-visible")}
    >
      {card.rows.map((row, index) => {
        const rowLayout = layout.rows[index];
        const sign = state.signs[index];
        const field = rowLayout.sign;
        const cx = field.x + field.size / 2;
        const cy = field.y + field.size / 2;
        const selected = state.selected === index;
        return (
          <g
            key={index}
            data-row={index}
            data-answer={row.answer}
            data-sign={sign ?? undefined}
            data-wrong={wrong.has(index) || undefined}
          >
            <MoneyPile values={row.left} area={rowLayout.left} colors={colors} currency={card.currency} />
            <MoneyPile values={row.right} area={rowLayout.right} colors={colors} currency={card.currency} />
            <g
              role="button"
              aria-label={t(language, "play.row", { row: index + 1 })}
              aria-current={selected || undefined}
              data-sign-field={index}
              onClick={() => {
                onRow(index);
              }}
              className={cn("cursor-pointer")}
            >
              <rect
                x={field.x}
                y={field.y}
                width={field.size}
                height={field.size}
                rx={6}
                fill="var(--card)"
                stroke={selected ? "var(--primary)" : "var(--foreground)"}
                strokeWidth={selected ? 3 : 1.2}
              />
              {sign === null ? null : (
                <g
                  key={sign}
                  className={cn(
                    "text-foreground [transform-origin:center] animate-[play-pop_0.25s_ease-out] [transform-box:fill-box] motion-reduce:animate-none",
                  )}
                >
                  <MoneySignGlyph sign={sign} cx={cx} cy={cy} size={field.size * 0.4} />
                </g>
              )}
            </g>
            {wrong.has(index) ? (
              <WrongRowMark x={rowLayout.left.x} y={rowLayout.y} width={BOARD_WIDTH} height={rowLayout.height} />
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}
