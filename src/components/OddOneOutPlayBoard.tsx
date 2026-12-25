import { OddOneOutPicture } from "@/components/OddOneOutPicture";
import { WrongRowMark } from "@/components/WrongRowMark";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/i18n/t";
import { oddOneOutLevelById } from "@/lib/odd-one-out/levels";
import type { OddOneOutPlayState } from "@/lib/odd-one-out/play";
import type { OddOneOutCard } from "@/lib/odd-one-out/rules";
import { ODD_ONE_OUT_SHEET } from "@/lib/odd-one-out/sheet";
import { cn } from "@/lib/utils";

/**
 * One picture's field in board units. The units are the card's own (mm on the printed sheet): a picture is drawn in a
 * slot of `CELL - slotPadding`, as on paper, and the whole field is the tap target.
 */
const CELL = 34;
const FRAME_STROKE = ODD_ONE_OUT_SHEET.rowFrameStroke;
const FRAME_RADIUS = ODD_ONE_OUT_SHEET.rowFrameRadius;
const RING_STROKE = 1.8;
/** Room around the board for the rings and the wrong-row marks, which reach past the frames. */
const MARGIN = 2;

/** Width over height of the board, so the view can size the board's cell to it (see `PlayShell` `boardAspect`). */
export function oddOneOutBoardAspect(rowCount: number, itemCount: number): number {
  return (itemCount * CELL + 2 * MARGIN) / (rowCount * CELL + 2 * MARGIN);
}

/**
 * The board of the game view (PRD US-45): the card's rows of pictures, each picture a tap field, the ring round the
 * picked picture and the marks of a wrong check. It has no text to read; each field is a button for assistive
 * technology and carries data attributes for the end-to-end tests (`data-answer` is the row's answer, which the view
 * never shows). The board is one SVG that scales to the space the game view gives it; rows stand without gaps, so the
 * fields are as tall as the space allows.
 */
export function OddOneOutPlayBoard({
  card,
  state,
  onPick,
}: {
  card: OddOneOutCard;
  state: OddOneOutPlayState;
  onPick: (row: number, col: number) => void;
}) {
  const language = useLanguage();
  const rowCount = card.rows.length;
  const itemCount = card.rows[0].items.length;
  const width = itemCount * CELL;
  const height = rowCount * CELL;
  const slot = CELL - ODD_ONE_OUT_SHEET.slotPadding;
  const smallScale = oddOneOutLevelById(card.levelId).smallRatio;
  const wrong = new Set(state.wrong);

  return (
    <svg
      viewBox={`${-MARGIN} ${-MARGIN} ${width + 2 * MARGIN} ${height + 2 * MARGIN}`}
      role="group"
      aria-label={t(language, "play.card")}
      data-card-key={card.key}
      className={cn("absolute inset-0 size-full overflow-visible")}
    >
      {card.rows.map((row, rowIndex) => {
        const top = rowIndex * CELL;
        const pick = state.picks[rowIndex];
        return (
          <g
            key={rowIndex}
            data-row={rowIndex}
            data-answer={row.answer}
            data-pick={pick ?? undefined}
            data-wrong={wrong.has(rowIndex) || undefined}
          >
            <rect
              x={FRAME_STROKE}
              y={top + FRAME_STROKE}
              width={width - 2 * FRAME_STROKE}
              height={CELL - 2 * FRAME_STROKE}
              rx={FRAME_RADIUS}
              fill="var(--card)"
              stroke="var(--foreground)"
              strokeWidth={FRAME_STROKE}
            />
            {row.items.map((item, col) => {
              const picked = pick === col;
              const left = col * CELL;
              return (
                <g
                  key={col}
                  role="button"
                  aria-label={t(language, "play.pictureInRow", { row: rowIndex + 1, position: col + 1 })}
                  aria-pressed={picked}
                  data-picture-field={`${rowIndex}-${col}`}
                  onClick={() => {
                    onPick(rowIndex, col);
                  }}
                  className={cn("cursor-pointer")}
                >
                  <rect x={left} y={top} width={CELL} height={CELL} fill="transparent" />
                  <OddOneOutPicture
                    item={item}
                    cx={left + CELL / 2}
                    cy={top + CELL / 2}
                    slot={slot}
                    scale={item.size === "small" ? smallScale : 1}
                    colors={card.colors}
                  />
                  {picked ? (
                    <rect
                      data-ring=""
                      x={left + 1.5}
                      y={top + 1.5}
                      width={CELL - 3}
                      height={CELL - 3}
                      rx={FRAME_RADIUS + 2}
                      fill="none"
                      stroke="var(--primary)"
                      strokeWidth={RING_STROKE}
                      pointerEvents="none"
                      className={cn("animate-[play-fade-in_0.15s_ease-out] motion-reduce:animate-none")}
                    />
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
