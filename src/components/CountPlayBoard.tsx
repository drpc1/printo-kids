import { memo, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode, type Ref } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CountDrawing } from "@/components/CountDrawing";
import { WRONG_SYMBOL_MOTION } from "@/components/WrongCellMark";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/i18n/t";
import { countCardKey, pictureSize, type CountCard, type CountSpot } from "@/lib/count/card";
import { pictureField } from "@/lib/count/layout";
import { countLevelById, type CountLevel, type CountSize } from "@/lib/count/levels";
import { canTurn, COUNT_DOT, type CountDot, type CountPlayEntry, type CountPlayState } from "@/lib/count/play";
import { cn } from "@/lib/utils";

/** The frame of the picture field, in millimetres of the card; its half lies outside the field's own edge. */
const FRAME = 0.8;

/** The picture field with its frame: the card's field and half a gap around it, so a picture at the edge is tapped whole. */
function framedField({ field, gapMm }: CountLevel): CountSize & { x: number; y: number } {
  const room = gapMm / 2 + FRAME / 2;
  return { x: -room, y: -room, width: field.width + 2 * room, height: field.height + 2 * room };
}

/** Width over height of the drawn picture field, for the layout of the view. */
export function countFieldAspect(level: CountLevel): number {
  const { width, height } = framedField(level);
  return width / height;
}

/** The dots field is as wide as its place allows, unless it would be too tall for a phone held sideways. */
const DOTS_WIDTH =
  "[--dots-width:100%] play-wide:[--dots-width:min(100%,calc((100dvh_-_12px_-_68px_-_64px_-_4*var(--rows))*var(--dots-aspect)))]";

/** Keeps the focus on the view, so Enter after a tap checks the card and does not press the tapped button again. */
function keepFocus(event: PointerEvent<HTMLButtonElement>): void {
  event.preventDefault();
}

/** One picture of the field, faint once the child has counted it. Only the marked one redraws after a tap. */
const FieldPicture = memo(function FieldPicture({
  pictureId,
  spot,
  side,
  colors,
  marked,
}: {
  pictureId: string;
  spot: CountSpot;
  side: number;
  colors: boolean;
  marked: boolean;
}) {
  const size = pictureSize(pictureId, side);
  if (size === null) {
    return null;
  }
  return (
    <g className={cn("transition-opacity duration-100 motion-reduce:transition-none", marked && "opacity-30")}>
      <CountDrawing
        pictureId={pictureId}
        field={pictureField({ pictureId, group: 0, ...spot, ...size })}
        colors={colors}
      />
    </g>
  );
});

/** Room around the drawing in the strip (its side is 10), so the outline is not cut at the edge. */
const STRIP_PAD = 0.2;

/** The picture of a group alone, for its place in the strip. */
const GroupPicture = memo(function GroupPicture({
  pictureId,
  colors,
  mixed,
}: {
  pictureId: string;
  colors: boolean;
  mixed: boolean;
}) {
  const size = pictureSize(pictureId, 10);
  if (size === null) {
    return null;
  }
  return (
    <svg
      viewBox={`${-STRIP_PAD} ${-STRIP_PAD} ${size.width + 2 * STRIP_PAD} ${size.height + 2 * STRIP_PAD}`}
      aria-hidden
      className={cn("play-upright-roomy:size-11 size-8 flex-none", mixed && "play-short:size-[26px]")}
    >
      <CountDrawing
        pictureId={pictureId}
        field={pictureField({ pictureId, group: 0, x: 0, y: 0, ...size })}
        colors={colors}
      />
    </svg>
  );
});

/** The dots of an answer small, in their places, for the strip: larger than to scale, or they could not be counted. */
function SmallDots({ field, dots }: { field: CountSize; dots: readonly CountDot[] }) {
  return (
    <svg viewBox="0 0 34 34" aria-hidden className={cn("size-full")}>
      {dots.map((dot) => (
        <circle
          key={`${dot.x} ${dot.y}`}
          cx={1 + (32 * dot.x) / field.width}
          cy={1 + (32 * dot.y) / field.height}
          r={2.6}
          fill="var(--primary)"
        />
      ))}
    </svg>
  );
}

/** What the child has answered in a group, as a number: its digits or how many dots there are. */
function answered(state: CountPlayState, { text, dots }: CountPlayEntry): string {
  if (state.mode === "kropki") {
    return dots.length === 0 ? "" : String(dots.length);
  }
  return text;
}

function Caret() {
  return (
    <span
      aria-hidden
      className={cn(
        "bg-primary ml-[3px] h-[55%] w-[3px] flex-none animate-[play-caret_1s_step-end_infinite] motion-reduce:animate-none",
      )}
    />
  );
}

/**
 * The groups of the card with the child's answers: on the levels with rows the strip that leads to a row (glossary
 * "Pasek rzędów"), on the mixed ones the answer fields themselves.
 */
function CountPlayStrip({
  card,
  state,
  colors,
  onGroup,
}: {
  card: CountCard;
  state: CountPlayState;
  colors: boolean;
  onGroup: (group: number) => void;
}) {
  const language = useLanguage();
  const { mixed } = countLevelById(card.levelId);
  return (
    <div
      className={cn(
        "grid w-full max-w-[440px] auto-cols-[minmax(0,1fr)] grid-flow-col gap-1.5 self-center justify-self-center [grid-area:strip]",
        "play-wide:max-w-none play-upright-roomy:max-w-[600px]",
      )}
    >
      {card.groups.map(({ pictureId }, group) => {
        const entry = state.entries[group];
        const value = answered(state, entry);
        const shown = group === state.group && !state.solved;
        const wrong = state.wrong.includes(group);
        const typing = mixed && shown;
        return (
          <button
            key={group}
            type="button"
            aria-label={t(language, mixed ? "play.count.kind" : "play.count.row", {
              number: group + 1,
              value: value === "" ? t(language, "play.empty") : value,
            })}
            aria-pressed={shown}
            data-group={group}
            data-entry={value}
            data-wrong={wrong || undefined}
            disabled={state.solved}
            onPointerDown={keepFocus}
            onClick={() => {
              onGroup(group);
            }}
            className={cn(
              "flex h-[68px] min-w-0 items-center justify-center gap-1.5 rounded-[14px] border-[3px] border-transparent p-0 outline-none [-webkit-tap-highlight-color:transparent]",
              "play-upright-roomy:h-[84px] focus-visible:ring-ring/50 focus-visible:ring-[3px]",
              mixed && "border-border bg-card play-short:h-[72px] play-short:gap-0.5 h-[76px]",
              shown && "border-primary bg-card",
              typing && state.replace && "bg-primary/15",
              wrong && "border-destructive",
              // The group on view keeps its own ring outside the burgundy frame.
              wrong && shown && "ring-primary ring-[3px]",
            )}
          >
            <GroupPicture pictureId={pictureId} colors={colors} mixed={mixed} />
            <span
              className={cn(
                "text-primary flex size-[34px] flex-none items-center justify-center rounded-lg text-[21px] leading-none font-bold",
                mixed && "play-short:w-[30px] play-short:text-2xl h-12 text-[27px]",
                !mixed && value === "" && "border-border border-2 border-dashed",
              )}
            >
              {state.dotsField !== null ? <SmallDots field={state.dotsField} dots={entry.dots} /> : value}
              {typing && !state.replace && value.length < 2 ? <Caret /> : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * The pictures to count: those of the row on view, or the whole mixed field. A tap marks a picture as counted (faint),
 * another takes the mark off; the view never says how many are marked. The pictures are buttons, but no stop of the
 * Tab key: a card can have over forty.
 */
function PictureField({
  card,
  state,
  colors,
  onPicture,
}: {
  card: CountCard;
  state: CountPlayState;
  colors: boolean;
  onPicture: (group: number, picture: number) => void;
}) {
  const language = useLanguage();
  const level = countLevelById(card.levelId);
  const box = framedField(level);
  const pad = level.gapMm / 2;
  const pictures = card.groups.flatMap(({ pictureId, spots }, group) =>
    level.mixed || group === state.group ? spots.map((spot, picture) => ({ pictureId, spot, group, picture })) : [],
  );
  const percent = (part: number, whole: number) => `${(100 * part) / whole}%`;
  return (
    <div
      className={cn(
        "[container-type:size] flex min-h-0 min-w-0 items-center justify-center self-stretch [grid-area:field]",
      )}
    >
      <div
        data-picture-field=""
        className={cn("relative aspect-(--board-aspect) w-[min(100cqw,calc(100cqh_*_var(--board-aspect)))] flex-none")}
      >
        <svg
          viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`}
          aria-hidden
          className={cn("absolute inset-0 size-full")}
        >
          <rect
            x={-pad}
            y={-pad}
            width={level.field.width + 2 * pad}
            height={level.field.height + 2 * pad}
            rx={4}
            fill="var(--card)"
            stroke="var(--border)"
            strokeWidth={FRAME}
          />
          {pictures.map(({ pictureId, spot, group, picture }) => (
            <FieldPicture
              key={`${group}-${picture}`}
              pictureId={pictureId}
              spot={spot}
              side={level.pictureMm}
              colors={colors}
              marked={state.marks[group][picture]}
            />
          ))}
        </svg>
        {pictures.map(({ pictureId, spot, group, picture }, index) => {
          const size = pictureSize(pictureId, level.pictureMm);
          return size === null ? null : (
            <button
              key={`${group}-${picture}`}
              type="button"
              tabIndex={-1}
              aria-label={t(language, "play.picture", { number: index + 1 })}
              aria-pressed={state.marks[group][picture]}
              data-mark={`${group}-${picture}`}
              disabled={state.solved}
              onPointerDown={keepFocus}
              onClick={() => {
                onPicture(group, picture);
              }}
              style={{
                left: percent(spot.x - pad - box.x, box.width),
                top: percent(spot.y - pad - box.y, box.height),
                width: percent(size.width + 2 * pad, box.width),
                height: percent(size.height + 2 * pad, box.height),
              }}
              className={cn("absolute p-0 outline-none [-webkit-tap-highlight-color:transparent]")}
            />
          );
        })}
      </div>
    </div>
  );
}

/** An arrow beside the answer: the previous (-1) or the next (1) row. */
function TurnButton({ step, disabled, onTurn }: { step: -1 | 1; disabled: boolean; onTurn: (step: -1 | 1) => void }) {
  const language = useLanguage();
  const Chevron = step === -1 ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      aria-label={t(language, step === -1 ? "play.count.previousRow" : "play.count.nextRow")}
      data-turn={step}
      disabled={disabled}
      onPointerDown={keepFocus}
      onClick={() => {
        onTurn(step);
      }}
      className={cn(
        "bg-card border-border flex size-11 flex-none items-center justify-center rounded-full border-[3px] p-0 transition-transform outline-none [-webkit-tap-highlight-color:transparent]",
        "play-roomy:size-14 play-upright-roomy:size-14",
        "focus-visible:ring-ring/50 enabled:active:border-primary focus-visible:ring-[3px] enabled:active:scale-95 disabled:opacity-35",
      )}
    >
      <Chevron aria-hidden strokeWidth={2.5} className={cn("size-3/5")} />
    </button>
  );
}

/** The empty field for the dots ("Narysuj kropki"), always in the proportions of the card's own box. */
function DotsField({
  field,
  dots,
  solved,
  onDots,
}: {
  field: CountSize;
  dots: readonly CountDot[];
  solved: boolean;
  onDots: (tap: CountDot) => void;
}) {
  const language = useLanguage();

  function handleClick(event: MouseEvent<HTMLButtonElement>): void {
    if (event.detail === 0) {
      // Pressed from the keyboard, so there is no place: a tap past the corner puts a dot at the first free one from it.
      onDots({ x: -field.width, y: -field.height });
      return;
    }
    const box = event.currentTarget.getBoundingClientRect();
    onDots({
      x: ((event.clientX - box.left) / box.width) * field.width,
      y: ((event.clientY - box.top) / box.height) * field.height,
    });
  }

  return (
    <button
      type="button"
      aria-label={t(language, "play.count.dots")}
      data-dots-field=""
      disabled={solved}
      onPointerDown={keepFocus}
      onClick={handleClick}
      style={{ aspectRatio: `${field.width} / ${field.height}` }}
      className={cn(
        "focus-visible:ring-ring/50 block w-full rounded-[10px] p-0 outline-none [-webkit-tap-highlight-color:transparent] focus-visible:ring-[3px]",
      )}
    >
      <svg viewBox={`0 0 ${field.width} ${field.height}`} aria-hidden className={cn("block size-full")}>
        <rect
          x={0.4}
          y={0.4}
          width={field.width - 0.8}
          height={field.height - 0.8}
          rx={3}
          fill="var(--card)"
          stroke="var(--foreground)"
          strokeWidth={0.8}
        />
        {dots.map((dot) => (
          <circle
            key={`${dot.x} ${dot.y}`}
            data-dot=""
            cx={dot.x}
            cy={dot.y}
            r={COUNT_DOT.radius}
            fill="var(--primary)"
          />
        ))}
      </svg>
    </button>
  );
}

/** One of the three numbers of the card ("Zakreśl liczbę"). */
function ChoiceButton({
  value,
  chosen,
  solved,
  onChoose,
}: {
  value: number;
  chosen: boolean;
  solved: boolean;
  onChoose: (value: number) => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={chosen}
      data-choice={value}
      disabled={solved}
      onPointerDown={keepFocus}
      onClick={() => {
        onChoose(value);
      }}
      className={cn(
        "bg-card border-border h-[84px] max-w-24 min-w-0 flex-1 rounded-[18px] border-[3px] p-0 text-[42px] leading-none font-bold transition-transform outline-none [-webkit-tap-highlight-color:transparent]",
        "play-wide:h-[72px] play-wide:text-[36px] play-roomy:h-[92px] play-roomy:text-[46px]",
        "play-upright-roomy:h-[110px] play-upright-roomy:max-w-[140px] play-upright-roomy:text-[56px]",
        "focus-visible:ring-ring/50 focus-visible:ring-[3px] enabled:active:scale-95",
        chosen && "border-primary ring-primary text-primary ring-2",
      )}
    >
      {value}
    </button>
  );
}

/** The answer of the row on view, with an arrow on either side, and the burgundy frame after a wrong check. */
function RowAnswer({
  card,
  state,
  onTurn,
  onDots,
  onChoose,
}: {
  card: CountCard;
  state: CountPlayState;
  onTurn: (step: -1 | 1) => void;
  onDots: (tap: CountDot) => void;
  onChoose: (value: number) => void;
}) {
  const { text, dots } = state.entries[state.group];
  const wrong = state.wrong.includes(state.group);
  const dotsStyle =
    state.dotsField === null
      ? undefined
      : ({ "--dots-aspect": state.dotsField.width / state.dotsField.height } as CSSProperties);

  function field(): ReactNode {
    if (state.dotsField !== null) {
      return <DotsField field={state.dotsField} dots={dots} solved={state.solved} onDots={onDots} />;
    }
    if (state.mode === "zakresl") {
      return card.groups[state.group].choices?.map((value) => (
        <ChoiceButton
          key={value}
          value={value}
          chosen={text === String(value)}
          solved={state.solved}
          onChoose={onChoose}
        />
      ));
    }
    return (
      <div
        data-number-field=""
        className={cn(
          "bg-card border-primary ring-primary text-primary flex h-[72px] w-[108px] items-center justify-center rounded-xl border-[3px] text-[44px] leading-none font-bold ring-2",
          state.replace && "bg-primary/15",
        )}
      >
        <span className={cn(wrong && `${WRONG_SYMBOL_MOTION} motion-reduce:animate-none`)}>{text}</span>
        {state.solved || state.replace ? null : <Caret />}
      </div>
    );
  }

  return (
    <div
      style={dotsStyle}
      className={cn(
        DOTS_WIDTH,
        "play-wide:gap-1.5 flex w-full max-w-[440px] items-center justify-center gap-2 self-center justify-self-center [grid-area:answer]",
        "play-wide:max-w-none play-upright-roomy:max-w-[600px]",
        // Sideways ✓ stands at the end of this row; with the dots it stands under them, so they keep their size.
        state.mode !== "kropki" && "play-wide:pr-[70px]",
      )}
    >
      <TurnButton step={-1} disabled={!canTurn(state, -1)} onTurn={onTurn} />
      <div className={cn("flex min-w-0 flex-1 justify-center")}>
        <div
          key={state.group}
          data-answer=""
          data-wrong={wrong || undefined}
          className={cn(
            "play-wide:gap-1.5 relative flex min-w-0 justify-center gap-2",
            state.mode === "zakresl" && "w-full",
            state.mode === "kropki" && "w-(--dots-width)",
          )}
        >
          {field()}
          {wrong ? (
            <div
              className={cn(
                "border-destructive pointer-events-none absolute -inset-1.5 animate-[play-fade-in_0.2s_ease-out] rounded-[20px] border-4 motion-reduce:animate-none",
              )}
            />
          ) : null}
        </div>
      </div>
      <TurnButton step={1} disabled={!canTurn(state, 1)} onTurn={onTurn} />
    </div>
  );
}

/**
 * The board of the "Policz" game view (PRD US-56): the strip of the groups, the pictures to count and, on the levels
 * with rows, the answer of the row on view. It has no box of its own (`contents`): `CountPlay` places the parts on the
 * grid of the whole view, together with the keypad and ✓.
 */
export function CountPlayBoard({
  ref,
  card,
  state,
  colors,
  onGroup,
  onPicture,
  onTurn,
  onDots,
  onChoose,
}: {
  ref?: Ref<HTMLDivElement>;
  card: CountCard;
  state: CountPlayState;
  colors: boolean;
  onGroup: (group: number) => void;
  onPicture: (group: number, picture: number) => void;
  /** An arrow beside the answer. */
  onTurn: (step: -1 | 1) => void;
  /** A tap in the dots field, in its own units. */
  onDots: (tap: CountDot) => void;
  onChoose: (value: number) => void;
}) {
  const language = useLanguage();
  return (
    <div
      ref={ref}
      role="group"
      aria-label={t(language, "play.card")}
      data-card-key={countCardKey(card)}
      className={cn("contents")}
    >
      <CountPlayStrip card={card} state={state} colors={colors} onGroup={onGroup} />
      <PictureField card={card} state={state} colors={colors} onPicture={onPicture} />
      {countLevelById(card.levelId).mixed ? null : (
        <RowAnswer card={card} state={state} onTurn={onTurn} onDots={onDots} onChoose={onChoose} />
      )}
    </div>
  );
}
