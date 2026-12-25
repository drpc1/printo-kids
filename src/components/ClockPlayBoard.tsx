import { useMemo, type MouseEvent } from "react";
import { CentredText, ClockDialFace } from "@/components/ClockDialFace";
import { useLanguage } from "@/hooks/useLanguage";
import type { LanguageId } from "@/i18n/languages";
import { t } from "@/i18n/t";
import { clockAnswerOf, clockKey, formatClockTime, partOfDay, type ClockCard } from "@/lib/clock/card";
import { clockLevelById, partOfDayKey } from "@/lib/clock/levels";
import { linkedDial, type ClockDot, type ClockPlayState, type ClockSide } from "@/lib/clock/play";
import { CLOCK_SHEET } from "@/lib/clock/sheet";
import { nearestLinkedFrom, type LineHitGeometry, type LineHitPoint } from "@/lib/connect-play/line-hit";
import { cn } from "@/lib/utils";

/**
 * Board units: a dial of `DIAL_RADIUS` with its dot `DOT_GAP` right of it, a digital clock of `DIGITAL_WIDTH` with its
 * dot `DOT_GAP` left of it, `MIDDLE` between the two dots for the lines, rows of `ROW` without gaps. The dial is drawn at
 * the radius of the printed card and scaled, so it looks as it does on paper.
 */
const DIAL_RADIUS = 15;
const DOT_GAP = 5;
const MIDDLE = 30;
const ROW = 40;
const DIGITAL_WIDTH = 32;
const DIGITAL_HEIGHT = 14;
const DIGITAL_TEXT = 7.5;
const PART_OF_DAY_TEXT = 3.4;
/** Room around the board for the selection and cursor rings, which reach past the fields. */
const MARGIN = 3;
const DIAL_DOT_X = 2 * DIAL_RADIUS + DOT_GAP;
const DIGITAL_DOT_X = DIAL_DOT_X + MIDDLE;
const DIGITAL_X = DIGITAL_DOT_X + DOT_GAP;
const WIDTH = DIGITAL_X + DIGITAL_WIDTH;
const DOT_RADIUS = 2.4;
const LINE_WIDTH = 2.6;
/** How far the tap field of a half row reaches past its dot towards the middle. */
const HIT_PAST_DOT = 9;
/** With the eraser picked, how far from a line a tap still takes it off. Wider than the line, for a finger. */
const LINE_HIT_RADIUS = 8;
/** The printed dial radius the face is laid out at; the game scales it to `DIAL_RADIUS`. */
const FACE_RADIUS = 23;

/** Width over height of the board, so the view can size the board to it (see `PlayShell` `boardAspect`). */
export function clockBoardAspect(dialCount: number): number {
  return (WIDTH + 2 * MARGIN) / (dialCount * ROW + 2 * MARGIN);
}

function rowCenter(row: number): number {
  return row * ROW + ROW / 2;
}

const LINE_HIT_GEOMETRY: LineHitGeometry = {
  fromX: DIAL_DOT_X,
  toX: DIGITAL_DOT_X,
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

function dotX(side: ClockSide): number {
  return side === "dial" ? DIAL_DOT_X : DIGITAL_DOT_X;
}

/** The tap field of a half row: the dial or the digital clock with its dot, the whole row high. */
function halfRow(side: ClockSide, row: number): { x: number; y: number; width: number; height: number } {
  const x = side === "dial" ? -MARGIN : DIGITAL_DOT_X - HIT_PAST_DOT;
  const width = side === "dial" ? DIAL_DOT_X + HIT_PAST_DOT + MARGIN : WIDTH - x + MARGIN;
  return { x, y: row * ROW, width, height: ROW };
}

/** The selection ring round a dial or a digital clock. */
function fieldBox(side: ClockSide, row: number): { x: number; y: number; width: number; height: number } {
  const cy = rowCenter(row);
  return side === "dial"
    ? { x: -1.5, y: cy - DIAL_RADIUS - 1.5, width: 2 * DIAL_RADIUS + 3, height: 2 * DIAL_RADIUS + 3 }
    : { x: DIGITAL_X - 1.5, y: cy - DIGITAL_HEIGHT / 2 - 1.5, width: DIGITAL_WIDTH + 3, height: DIGITAL_HEIGHT + 3 };
}

/**
 * The dials and digital clocks of a card, as on paper: the dials on the left, the digital clocks on the right in the
 * card's order, with the part of the day under a dial when the card has "24 h". Drawn once per card, so a tap never
 * redraws a face.
 */
function BoardFaces({ card, language }: { card: ClockCard; language: LanguageId }) {
  const minuteTicks = clockLevelById(card.level).minuteTicks;
  const scale = DIAL_RADIUS / FACE_RADIUS;
  return (
    <g>
      {card.times.map((time, row) => {
        const cy = rowCenter(row);
        const shown = card.times[card.order[row]];
        return (
          <g key={row}>
            <g data-dial transform={`translate(${DIAL_RADIUS} ${cy}) scale(${scale})`}>
              <ClockDialFace cx={0} cy={0} radius={FACE_RADIUS} minuteTicks={minuteTicks} time={time} />
            </g>
            {card.h24 ? (
              <g data-part-of-day>
                <CentredText x={DIAL_RADIUS} y={cy + DIAL_RADIUS + PART_OF_DAY_TEXT * 0.7} size={PART_OF_DAY_TEXT}>
                  {t(language, partOfDayKey(partOfDay(time.h)))}
                </CentredText>
              </g>
            ) : null}
            <g data-digital>
              <rect
                x={DIGITAL_X}
                y={cy - DIGITAL_HEIGHT / 2}
                width={DIGITAL_WIDTH}
                height={DIGITAL_HEIGHT}
                rx={CLOCK_SHEET.digital.radius}
                fill="var(--card)"
                stroke="var(--foreground)"
                strokeWidth={0.8}
              />
              <CentredText x={DIGITAL_X + DIGITAL_WIDTH / 2} y={cy} size={DIGITAL_TEXT} bold>
                {formatClockTime(shown)}
              </CentredText>
            </g>
          </g>
        );
      })}
    </g>
  );
}

/**
 * The board of the game view (PRD US-49): the card's dials and digital clocks, a dot on the inner side of each, the lines
 * the child drew between dots, and a tap field on every half row. It has no text to read besides the part of the day
 * under a dial; each half row is a button for assistive technology and carries data attributes for the end-to-end tests
 * (`data-answer` is the row of the dial's digital clock, which the view never shows). The board is one SVG that scales to
 * the space the game view gives it.
 */
export function ClockPlayBoard({
  card,
  state,
  onTap,
}: {
  card: ClockCard;
  state: ClockPlayState;
  onTap: (dot: ClockDot) => void;
}) {
  const language = useLanguage();
  const count = card.times.length;
  const height = count * ROW;
  const answer = clockAnswerOf(card);
  const wrong = new Set(state.wrong);
  const faces = useMemo(() => <BoardFaces card={card} language={language} />, [card, language]);
  const rows = Array.from({ length: count }, (_, row) => row);
  const sides: readonly ClockSide[] = ["dial", "digital"];

  /** With the eraser picked, a tap that is not on a dot with a line takes off the line nearest to it. */
  function eraseNearest(event: MouseEvent<SVGElement>): void {
    const point = boardPoint(event);
    const dial = point === null ? null : nearestLinkedFrom(state.links, point, LINE_HIT_GEOMETRY);
    if (dial !== null) {
      onTap({ side: "dial", row: dial });
    }
  }

  return (
    <svg
      viewBox={`${-MARGIN} ${-MARGIN} ${WIDTH + 2 * MARGIN} ${height + 2 * MARGIN}`}
      role="group"
      aria-label={t(language, "play.card")}
      data-card-key={clockKey(card)}
      className={cn("absolute inset-0 size-full overflow-visible")}
    >
      {faces}
      {state.links.map((digital, dial) =>
        digital === null ? null : (
          <line
            key={dial}
            data-line={dial}
            data-wrong={wrong.has(dial) || undefined}
            x1={DIAL_DOT_X}
            y1={rowCenter(dial)}
            x2={DIGITAL_DOT_X}
            y2={rowCenter(digital)}
            stroke={wrong.has(dial) ? "var(--destructive)" : "var(--primary)"}
            strokeWidth={LINE_WIDTH}
            strokeLinecap="round"
            pointerEvents="none"
          />
        ),
      )}
      {sides.map((side) =>
        rows.map((row) => {
          const selected = state.selected?.side === side && state.selected.row === row;
          const lined = linkedDial(state, { side, row }) !== null;
          const cy = rowCenter(row);
          const box = fieldBox(side, row);
          return (
            <g key={`${side}-${row}`} pointerEvents="none">
              {selected ? (
                <g data-selected="" className={cn("animate-[play-fade-in_0.15s_ease-out] motion-reduce:animate-none")}>
                  <rect {...box} rx={4} fill="none" stroke="var(--primary)" strokeWidth={1.2} />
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
              aria-label={t(language, side === "dial" ? "play.dial" : "play.digitalClock", { number: row + 1 })}
              aria-pressed={selected}
              data-dot={`${side}-${row}`}
              data-link={side === "dial" ? (state.links[row] ?? undefined) : undefined}
              data-answer={side === "dial" ? answer[row] : undefined}
              onClick={(event) => {
                if (state.eraser && linkedDial(state, { side, row }) === null) {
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
