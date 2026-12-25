import { useMemo, type MouseEvent } from "react";
import { PictureInField } from "@/components/ShadowPicture";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/i18n/t";
import { answerOf, shadowsCardKey, type ShadowsCard } from "@/lib/shadows/card";
import { shadowPictureById } from "@/lib/shadows/families";
import { nearestLinkedFrom, type LineHitGeometry, type LineHitPoint } from "@/lib/connect-play/line-hit";
import { linkedPicture, type ShadowsDot, type ShadowsPlayState, type ShadowsSide } from "@/lib/shadows/play";
import { cn } from "@/lib/utils";

/**
 * Board units: a picture (and a shadow) in a square field of `FIELD`, its dot `DOT_GAP` from the field on the inner
 * side, `MIDDLE` between the two dots for the lines, rows of `ROW` without gaps (values from the mockup, PRD US-48).
 */
const FIELD = 30;
const DOT_GAP = 5;
const MIDDLE = 44;
const ROW = 34;
/** Room around the board for the selection and cursor rings, which reach past the fields. */
const MARGIN = 3;
const WIDTH = FIELD + DOT_GAP + MIDDLE + DOT_GAP + FIELD;
const PICTURE_DOT_X = FIELD + DOT_GAP;
const SHADOW_DOT_X = WIDTH - FIELD - DOT_GAP;
const DOT_RADIUS = 2.6;
const LINE_WIDTH = 2.8;
/** How far the tap field of a half row reaches past its dot towards the middle. */
const HIT_PAST_DOT = 11;
/** With the eraser picked, how far from a line a tap still takes it off (GitHub 603). Wider than the line, for a finger. */
const LINE_HIT_RADIUS = 8;

/** Width over height of the board, so the view can size the board to it (see `PlayShell` `boardAspect`). */
export function shadowsBoardAspect(pairCount: number): number {
  return (WIDTH + 2 * MARGIN) / (pairCount * ROW + 2 * MARGIN);
}

function rowCenter(row: number): number {
  return row * ROW + ROW / 2;
}

const LINE_HIT_GEOMETRY: LineHitGeometry = {
  fromX: PICTURE_DOT_X,
  toX: SHADOW_DOT_X,
  rowCenter,
  radius: LINE_HIT_RADIUS,
};

/** A tap on the board as a point in board units, whatever the size the board is scaled to. */
function boardPoint(event: MouseEvent<SVGElement>): LineHitPoint | null {
  const matrix = event.currentTarget.ownerSVGElement?.getScreenCTM();
  if (matrix === null || matrix === undefined) {
    return null;
  }
  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
  return { x: point.x, y: point.y };
}

function dotX(side: ShadowsSide): number {
  return side === "picture" ? PICTURE_DOT_X : SHADOW_DOT_X;
}

/** The tap field of a half row: the picture or the shadow with its dot, the whole row high. */
function halfRow(side: ShadowsSide, row: number): { x: number; y: number; width: number; height: number } {
  const x = side === "picture" ? -MARGIN : SHADOW_DOT_X - HIT_PAST_DOT;
  const width = side === "picture" ? PICTURE_DOT_X + HIT_PAST_DOT + MARGIN : WIDTH - x + MARGIN;
  return { x, y: row * ROW, width, height: ROW };
}

/**
 * The pictures and shadows of a card, as on paper: the picture in color on the left, the shadows in black on the
 * right in the card's order. Drawn once per card, so a tap never redraws an image.
 */
function BoardPictures({ card }: { card: ShadowsCard }) {
  return (
    <g>
      {card.pictures.map((id, row) => {
        const picture = shadowPictureById(id);
        const shadow = shadowPictureById(card.pictures[card.shadowOrder[row]]);
        const y = rowCenter(row) - FIELD / 2;
        return (
          <g key={row}>
            {picture !== undefined ? (
              <PictureInField picture={picture} field={{ x: 0, y, size: FIELD }} shadow={false} marked={false} />
            ) : null}
            {shadow !== undefined ? (
              <PictureInField picture={shadow} field={{ x: WIDTH - FIELD, y, size: FIELD }} shadow marked={false} />
            ) : null}
          </g>
        );
      })}
    </g>
  );
}

/**
 * The board of the game view (PRD US-48): the card's pictures and shadows, a dot on the inner side of each, the lines
 * the child drew between dots, and a tap field on every half row. It has no text to read; each half row is a button
 * for assistive technology and carries data attributes for the end-to-end tests (`data-answer` is the row of the
 * picture's shadow, which the view never shows). The board is one SVG that scales to the space the game view gives it.
 */
export function ShadowsPlayBoard({
  card,
  state,
  onTap,
}: {
  card: ShadowsCard;
  state: ShadowsPlayState;
  onTap: (dot: ShadowsDot) => void;
}) {
  const language = useLanguage();
  const pairCount = card.pictures.length;
  const height = pairCount * ROW;
  const answer = answerOf(card);
  const wrong = new Set(state.wrong);
  const pictures = useMemo(() => <BoardPictures card={card} />, [card]);
  const rows = Array.from({ length: pairCount }, (_, row) => row);
  const sides: readonly ShadowsSide[] = ["picture", "shadow"];

  /**
   * With the eraser picked, a tap that is not on a dot with a line takes off the line nearest to it (within
   * `LINE_HIT_RADIUS`), so a line goes wherever it is touched. A dot with a line still takes its own line off.
   */
  function eraseNearest(event: MouseEvent<SVGElement>): void {
    const point = boardPoint(event);
    const picture = point === null ? null : nearestLinkedFrom(state.links, point, LINE_HIT_GEOMETRY);
    if (picture !== null) {
      onTap({ side: "picture", row: picture });
    }
  }

  return (
    <svg
      viewBox={`${-MARGIN} ${-MARGIN} ${WIDTH + 2 * MARGIN} ${height + 2 * MARGIN}`}
      role="group"
      aria-label={t(language, "play.card")}
      data-card-key={shadowsCardKey(card)}
      className={cn("absolute inset-0 size-full overflow-visible")}
    >
      {pictures}
      {state.links.map((shadow, picture) =>
        shadow === null ? null : (
          <line
            key={picture}
            data-line={picture}
            data-wrong={wrong.has(picture) || undefined}
            x1={PICTURE_DOT_X}
            y1={rowCenter(picture)}
            x2={SHADOW_DOT_X}
            y2={rowCenter(shadow)}
            stroke={wrong.has(picture) ? "var(--destructive)" : "var(--primary)"}
            strokeWidth={LINE_WIDTH}
            strokeLinecap="round"
            pointerEvents="none"
          />
        ),
      )}
      {sides.map((side) =>
        rows.map((row) => {
          const selected = state.selected?.side === side && state.selected.row === row;
          const lined = linkedPicture(state, { side, row }) !== null;
          const cy = rowCenter(row);
          return (
            <g key={`${side}-${row}`} pointerEvents="none">
              {selected ? (
                <g data-selected="" className={cn("animate-[play-fade-in_0.15s_ease-out] motion-reduce:animate-none")}>
                  <rect
                    x={(side === "picture" ? 0 : WIDTH - FIELD) - 1.5}
                    y={cy - FIELD / 2 - 1.5}
                    width={FIELD + 3}
                    height={FIELD + 3}
                    rx={4}
                    fill="none"
                    stroke="var(--primary)"
                    strokeWidth={1.2}
                  />
                  <circle cx={dotX(side)} cy={cy} r={5.5} fill="none" stroke="var(--primary)" strokeWidth={1.6} />
                </g>
              ) : null}
              <circle
                cx={dotX(side)}
                cy={cy}
                r={DOT_RADIUS}
                fill={lined || selected ? "var(--primary)" : "var(--foreground)"}
              />
            </g>
          );
        }),
      )}
      {state.cursor !== null ? (
        <rect
          data-cursor=""
          {...halfRow(state.cursor.side, state.cursor.row)}
          rx={3}
          fill="none"
          stroke="var(--ring)"
          strokeWidth={1}
          strokeDasharray="3 2"
          pointerEvents="none"
        />
      ) : null}
      {state.eraser ? (
        <rect
          data-line-hit=""
          x={-MARGIN}
          y={0}
          width={WIDTH + 2 * MARGIN}
          height={height}
          fill="transparent"
          onClick={eraseNearest}
        />
      ) : null}
      {sides.map((side) =>
        rows.map((row) => {
          const selected = state.selected?.side === side && state.selected.row === row;
          return (
            <g
              key={`${side}-${row}`}
              role="button"
              aria-label={t(language, side === "picture" ? "play.picture" : "play.shadow", { number: row + 1 })}
              aria-pressed={selected}
              data-dot={`${side}-${row}`}
              data-link={side === "picture" ? (state.links[row] ?? undefined) : undefined}
              data-answer={side === "picture" ? answer[row] : undefined}
              onClick={(event) => {
                if (state.eraser && linkedPicture(state, { side, row }) === null) {
                  eraseNearest(event);
                  return;
                }
                onTap({ side, row });
              }}
              className={cn("cursor-pointer")}
            >
              <rect {...halfRow(side, row)} fill="transparent" />
            </g>
          );
        }),
      )}
    </svg>
  );
}
