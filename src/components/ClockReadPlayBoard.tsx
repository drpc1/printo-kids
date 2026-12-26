import { useMemo, type PointerEvent } from "react";
import { ChevronLeft, ChevronRight, Volume2 } from "lucide-react";
import { ClockDialFace } from "@/components/ClockDialFace";
import { WRONG_SYMBOL_MOTION } from "@/components/WrongCellMark";
import { useLanguage } from "@/hooks/useLanguage";
import { usePlaySpeech } from "@/hooks/usePlaySpeech";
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
import { canTurn, type ClockReadEntry, type ClockReadPart, type ClockReadPlayState } from "@/lib/clock/read-play";
import { cn } from "@/lib/utils";

/** The radius both dials are drawn at, about the one of the printed card, and the room around them for the rim. */
const RADIUS = 30;
const DIAL_VIEW_BOX = `${-RADIUS - 1.5} ${-RADIUS - 1.5} ${2 * RADIUS + 3} ${2 * RADIUS + 3}`;

const QUARTERS = [0, 90, 180, 270];

/**
 * Upright: the room for the fields (and the part of the day) under the dial. Sideways the sizes come from the view
 * (`ClockReadPlay`), since the keypad and ✓ share the panel with the strip and the fields.
 */
const UNDER = "[--under:94px]";
const UNDER_H24 = "[--under:134px]";

/** Keeps the focus on the view, so Enter after a tap is "dalej" and does not press the tapped button again. */
function keepFocus(event: PointerEvent<HTMLButtonElement>): void {
  event.preventDefault();
}

/** A dial of the strip: too small for numbers and minute ticks, so only thick quarter ticks and hands. */
function SmallDialFace({ time }: { time: ClockTime }) {
  return (
    <svg viewBox={DIAL_VIEW_BOX} aria-hidden className={cn("play-roomy:size-[58px] size-10 flex-none")}>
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
        "play-wide:col-start-2 play-wide:row-start-1 play-wide:w-full",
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
              "play-roomy:h-[88px]",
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
                "text-primary play-roomy:text-sm text-[12.5px] leading-[14px] font-bold whitespace-nowrap",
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

/** An arrow at a bottom corner of the dial, where the circle leaves room: the previous (-1) or the next (1) dial. */
function TurnButton({ step, disabled, onTurn }: { step: -1 | 1; disabled: boolean; onTurn: (step: -1 | 1) => void }) {
  const language = useLanguage();
  const Chevron = step === -1 ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      aria-label={t(language, step === -1 ? "play.previousDial" : "play.nextDial")}
      data-turn={step}
      disabled={disabled}
      onPointerDown={keepFocus}
      onClick={(event) => {
        event.stopPropagation();
        onTurn(step);
      }}
      className={cn(
        "bg-card border-border absolute flex aspect-square w-[clamp(44px,16.4%,56px)] items-center justify-center rounded-full border-[3px] p-0 transition-transform outline-none [-webkit-tap-highlight-color:transparent]",
        "focus-visible:ring-ring/50 enabled:active:border-primary focus-visible:ring-[3px] enabled:active:scale-95 disabled:opacity-35",
        // Upright at the edges of the screen (at most 56 px from the dial) and a little lower, clear of the dial.
        // Sideways at the corners of the dial, lower beside a dial smaller than the block is tall.
        "play-wide:bottom-[calc(-1*clamp(0px,(var(--tall)_-_var(--size))/2,28px))] -bottom-2",
        step === -1
          ? "play-wide:left-0 left-[max(-56px,calc((100%_-_100cqw)/2))]"
          : "play-wide:right-0 right-[max(-56px,calc((100%_-_100cqw)/2))]",
      )}
    >
      <Chevron aria-hidden strokeWidth={2.5} className={cn("size-3/5")} />
    </button>
  );
}

/**
 * The part of the day over the fields, the one word of the view. With a voice of the page's language a tap on it (or on
 * its small speaker) reads the word, never the hour; without one it is plain text.
 */
function PartOfDayWord({ word }: { word: string }) {
  const language = useLanguage();
  const { available, reading, toggle } = usePlaySpeech();
  const text = (
    <span data-part-of-day="" className={cn("play-wide:text-[22px] play-roomy:text-[26px] text-2xl leading-[1.1]")}>
      {word}
    </span>
  );
  const box = "play-wide:h-9 play-roomy:h-11 flex h-10 items-center justify-center gap-2 px-3.5 whitespace-nowrap";
  if (!available) {
    return <div className={cn(box)}>{text}</div>;
  }
  const speaking = reading === word;
  return (
    <button
      type="button"
      data-speak-word=""
      aria-label={t(language, "play.readWord", { word })}
      aria-pressed={speaking}
      onPointerDown={keepFocus}
      onClick={(event) => {
        event.stopPropagation();
        toggle(word);
      }}
      className={cn(
        box,
        "focus-visible:ring-ring/50 rounded-full outline-none [-webkit-tap-highlight-color:transparent] focus-visible:ring-[3px]",
        speaking && "bg-muted text-primary",
      )}
    >
      {text}
      <Volume2 aria-hidden strokeWidth={2.5} className={cn("size-6 flex-none")} />
    </button>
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
        "play-wide:h-[60px] play-wide:text-[38px] play-roomy:h-[78px] play-roomy:w-[116px] play-roomy:text-[50px]",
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
 * view, as large as fits, with arrows to its neighbours, the part of the day (only with "24 h", the one text to read)
 * and the two fields: under the dial, sideways in the panel beside it. After a wrong check one burgundy frame goes round both fields and round the small dial, so it does not say which
 * field is wrong. A tap outside the fields and the strip ends the entry. `data-answer` is for the end-to-end tests; the
 * view never shows it.
 */
export function ClockReadPlayBoard({
  card,
  state,
  onField,
  onDial,
  onTurn,
  onOutside,
}: {
  card: ClockCard;
  state: ClockReadPlayState;
  onField: (part: ClockReadPart) => void;
  onDial: (dial: number) => void;
  /** An arrow beside the dial. */
  onTurn: (step: -1 | 1) => void;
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
        "absolute inset-0 flex flex-col items-center justify-center gap-2",
        "play-wide:grid play-wide:grid-cols-[var(--size)_var(--panel)] play-wide:grid-rows-[var(--strip)_minmax(0,1fr)_var(--keys)] play-wide:gap-x-(--gap) play-wide:gap-y-0",
        card.h24 ? UNDER_H24 : UNDER,
      )}
    >
      <ClockDialStrip card={card} state={state} onDial={onDial} />
      <div
        className={cn(
          "relative aspect-square w-[min(calc(100cqw_-_24px),460px,calc(100cqh_-_82px_-_var(--under)))] flex-none",
          "play-wide:col-start-1 play-wide:row-span-full play-wide:w-(--size)",
        )}
      >
        <svg viewBox={DIAL_VIEW_BOX} aria-hidden data-dial={state.dial} className={cn("size-full")}>
          {face}
        </svg>
        <TurnButton step={-1} disabled={!canTurn(state, -1)} onTurn={onTurn} />
        <TurnButton step={1} disabled={!canTurn(state, 1)} onTurn={onTurn} />
      </div>
      <div
        className={cn(
          "play-wide:col-start-2 play-wide:row-start-2 play-wide:justify-self-start flex flex-none flex-col items-center",
        )}
      >
        {card.h24 ? <PartOfDayWord word={t(language, partOfDayKey(partOfDay(time.h)))} /> : null}
        <div
          key={state.dial}
          data-answer-fields=""
          data-wrong={wrong || undefined}
          className={cn("play-wide:p-2 relative flex items-center justify-center gap-2.5 p-2.5")}
        >
          <AnswerField state={state} part="hours" onField={onField} />
          <span
            aria-hidden
            className={cn("play-wide:text-[38px] play-roomy:text-[50px] text-[40px] leading-none font-bold")}
          >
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
