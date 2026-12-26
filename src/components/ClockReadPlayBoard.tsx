import { useMemo, type PointerEvent } from "react";
import { ClockDialFace } from "@/components/ClockDialFace";
import { WRONG_SYMBOL_MOTION } from "@/components/WrongCellMark";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/i18n/t";
import {
  clockKey,
  formatClockTime,
  hourAngle,
  minuteAngle,
  partOfDay,
  type ClockCard,
  type ClockTime,
} from "@/lib/clock/card";
import { clockLevelById, partOfDayKey } from "@/lib/clock/levels";
import type { ClockReadEntry, ClockReadPart, ClockReadPlayState } from "@/lib/clock/read-play";
import { cn } from "@/lib/utils";

/** The radius both dials are drawn at, about the one of the printed card, and the room around them for the rim. */
const RADIUS = 30;
const DIAL_VIEW_BOX = `${-RADIUS - 1.5} ${-RADIUS - 1.5} ${2 * RADIUS + 3} ${2 * RADIUS + 3}`;

const QUARTERS = [0, 90, 180, 270];

/**
 * The sizes of the board in the box `PlayShell` gives it (`cqw`, `cqh`). `--under` is the room for the fields (and the
 * part of the day) under the dial, `--strip` the room for the strip beside it on a wide screen. A wide screen too low
 * for six small dials of 52 px one above another gets them in two columns, when it is wide enough not to shrink the dial.
 */
const SIZES =
  "[--strip:70px] play-wide:[@media(max-height:343px)_and_(min-width:700px)]:[--strip:130px] [--under:94px] play-wide:[--under:86px]";
const SIZES_H24 = "[--under:126px] play-wide:[--under:116px]";

/** Keeps the focus on the view, so Enter after a tap is "gotowe" and does not press the tapped button again. */
function keepFocus(event: PointerEvent<HTMLButtonElement>): void {
  event.preventDefault();
}

/** A dial of the strip: too small for numbers and minute ticks, so only thick quarter ticks and hands. */
function SmallDialFace({ time }: { time: ClockTime }) {
  return (
    <svg
      viewBox={DIAL_VIEW_BOX}
      aria-hidden
      className={cn("size-10 flex-none", "play-wide:h-auto play-wide:min-h-0 play-wide:w-full play-wide:flex-1")}
    >
      <g stroke="var(--foreground)">
        <circle r={RADIUS} fill="var(--card)" strokeWidth={2.2} />
        {QUARTERS.map((angle) => (
          <line key={angle} y1={-0.83 * RADIUS} y2={-0.985 * RADIUS} strokeWidth={2.4} transform={`rotate(${angle})`} />
        ))}
        <g strokeLinecap="round">
          <line y2={-0.5 * RADIUS} strokeWidth={5} transform={`rotate(${hourAngle(time)})`} />
          <line y2={-0.78 * RADIUS} strokeWidth={2.6} transform={`rotate(${minuteAngle(time)})`} />
        </g>
      </g>
    </svg>
  );
}

/** What the child has written at a dial, for the strip: "7:30", "7:––" half way, "– : –" while empty. */
function entryText({ hours, minutes }: ClockReadEntry): string {
  return hours === "" && minutes === "" ? "– : –" : `${hours || "–"}:${minutes || "––"}`;
}

/** The six small dials of the card with the child's times (glossary "Pasek tarcz"); a tap shows a dial. */
function ClockDialStrip({
  card,
  state,
  onDial,
}: {
  card: ClockCard;
  state: ClockReadPlayState;
  onDial: (dial: number) => void;
}) {
  const language = useLanguage();
  const faces = useMemo(() => card.times.map((time, dial) => <SmallDialFace key={dial} time={time} />), [card]);
  return (
    <div
      className={cn(
        "grid w-[min(100%,480px)] flex-none grid-cols-6 gap-1.5",
        "play-wide:h-[min(100%,440px)] play-wide:w-[calc(var(--strip)-14px)] play-wide:grid-cols-1 play-wide:grid-rows-[repeat(6,minmax(0,1fr))] play-wide:gap-1",
        "play-wide:[@media(max-height:343px)_and_(min-width:700px)]:grid-cols-2 play-wide:[@media(max-height:343px)_and_(min-width:700px)]:grid-rows-[repeat(3,minmax(0,1fr))]",
      )}
    >
      {card.times.map((time, dial) => {
        const shown = dial === state.dial;
        const wrong = state.wrong.includes(dial);
        const text = entryText(state.entries[dial]);
        return (
          <button
            key={dial}
            type="button"
            aria-label={t(language, "play.dial", { number: dial + 1 })}
            aria-pressed={shown}
            data-dial-thumb={dial}
            data-answer={formatClockTime(time)}
            data-wrong={wrong || undefined}
            onPointerDown={keepFocus}
            onClick={(event) => {
              event.stopPropagation();
              onDial(dial);
            }}
            className={cn(
              "flex h-[66px] min-w-0 flex-col items-center justify-between rounded-[14px] border-[3px] border-transparent p-0 pt-[3px] pb-0.5 outline-none [-webkit-tap-highlight-color:transparent]",
              "play-wide:h-auto play-wide:min-h-0 play-wide:border-[2.5px] play-wide:py-px",
              "focus-visible:ring-ring/50 focus-visible:ring-[3px]",
              shown && "border-primary bg-card",
              wrong && "border-destructive",
              // The dial on view keeps its own ring outside the burgundy frame.
              wrong && shown && "ring-primary ring-[3px]",
            )}
          >
            {faces[dial]}
            <span
              className={cn(
                "text-primary play-wide:text-[11.5px] play-wide:leading-3 text-[12.5px] leading-[14px] font-bold whitespace-nowrap",
                text === "– : –" && "text-border",
              )}
            >
              {text}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** One field under the dial: the child's digits, and while selected the caret or the ground of a number to replace. */
function AnswerField({
  state,
  part,
  onField,
}: {
  state: ClockReadPlayState;
  part: ClockReadPart;
  onField: (part: ClockReadPart) => void;
}) {
  const language = useLanguage();
  const text = state.entries[state.dial][part];
  const selected = state.part === part;
  return (
    <button
      type="button"
      aria-label={t(language, part === "hours" ? "play.clockHours" : "play.clockMinutes", {
        number: state.dial + 1,
        value: text === "" ? t(language, "play.empty") : text,
      })}
      aria-pressed={selected}
      data-field={part}
      data-entry={text}
      data-selected={selected || undefined}
      onPointerDown={keepFocus}
      onClick={(event) => {
        event.stopPropagation();
        onField(part);
      }}
      className={cn(
        "bg-card border-foreground text-primary flex h-[66px] w-[92px] items-center justify-center rounded-[10px] border-[2.5px] p-0 text-[42px] leading-none font-semibold outline-none [-webkit-tap-highlight-color:transparent]",
        "play-wide:h-[60px] play-wide:w-[min(92px,calc((100cqw_-_var(--strip)_-_52px)/2))] play-wide:text-[38px]",
        "focus-visible:ring-ring/50 focus-visible:ring-[3px]",
        selected && "border-primary ring-primary focus-visible:ring-primary ring-4 focus-visible:ring-4",
        selected && state.replace && "bg-primary/15",
      )}
    >
      <span className={cn(state.wrong.includes(state.dial) && `${WRONG_SYMBOL_MOTION} motion-reduce:animate-none`)}>
        {text}
      </span>
      {selected && !state.replace ? (
        <span
          aria-hidden
          className={cn(
            "bg-primary ml-[3px] h-[58%] w-[3px] animate-[play-caret_1s_step-end_infinite] motion-reduce:animate-none",
          )}
        />
      ) : null}
    </button>
  );
}

/**
 * The board of the Odczytaj game view (PRD US-53): the strip of six small dials with the child's times, and the dial on
 * view, as large as fits, with the part of the day (only with "24 h", the one text to read) and the two fields under
 * it. After a wrong check one burgundy frame goes round both fields and round the small dial, so it does not say which
 * field is wrong. A tap outside the fields and the strip ends the entry. `data-answer` is for the end-to-end tests; the
 * view never shows it.
 */
export function ClockReadPlayBoard({
  card,
  state,
  onField,
  onDial,
  onOutside,
}: {
  card: ClockCard;
  state: ClockReadPlayState;
  onField: (part: ClockReadPart) => void;
  onDial: (dial: number) => void;
  onOutside: () => void;
}) {
  const language = useLanguage();
  const time = card.times[state.dial];
  const minuteTicks = clockLevelById(card.level).minuteTicks;
  const face = useMemo(
    () => <ClockDialFace cx={0} cy={0} radius={RADIUS} minuteTicks={minuteTicks} time={time} />,
    [minuteTicks, time],
  );
  const wrong = state.wrong.includes(state.dial);

  return (
    <div
      role="group"
      aria-label={t(language, "play.card")}
      data-card-key={clockKey(card)}
      onClick={onOutside}
      className={cn(
        "play-wide:flex-row play-wide:gap-3.5 absolute inset-0 flex flex-col items-center justify-center gap-2",
        SIZES,
        card.h24 && SIZES_H24,
      )}
    >
      <ClockDialStrip card={card} state={state} onDial={onDial} />
      <div className={cn("flex flex-none flex-col items-center gap-1.5")}>
        <svg
          viewBox={DIAL_VIEW_BOX}
          aria-hidden
          data-dial={state.dial}
          className={cn(
            "aspect-square w-[min(100cqw,460px,calc(100cqh_-_74px_-_var(--under)))] flex-none",
            "play-wide:w-[min(calc(100cqw_-_var(--strip)),460px,calc(100cqh_-_var(--under)))]",
          )}
        >
          {face}
        </svg>
        {card.h24 ? (
          <div
            data-part-of-day=""
            className={cn("play-wide:text-[22px] text-center text-2xl leading-[1.1] whitespace-nowrap")}
          >
            {t(language, partOfDayKey(partOfDay(time.h)))}
          </div>
        ) : null}
        <div
          key={state.dial}
          data-answer-fields=""
          data-wrong={wrong || undefined}
          className={cn("relative flex items-center justify-center gap-2.5 p-2.5")}
        >
          <AnswerField state={state} part="hours" onField={onField} />
          <span aria-hidden className={cn("play-wide:text-[38px] text-[40px] leading-none font-bold")}>
            :
          </span>
          <AnswerField state={state} part="minutes" onField={onField} />
          {wrong ? (
            <div
              className={cn(
                "border-destructive pointer-events-none absolute inset-0 animate-[play-fade-in_0.2s_ease-out] rounded-[18px] border-4 motion-reduce:animate-none",
              )}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
