import { useRef, useState, type KeyboardEvent } from "react";
import { Check } from "lucide-react";
import { countFieldAspect, CountPlayBoard } from "@/components/CountPlayBoard";
import { DigitKeypad } from "@/components/DigitKeypad";
import { RoundButton } from "@/components/PlayControls";
import { GAME_KEYS, PlayShell, type PlayShellClassNames } from "@/components/PlayShell";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/i18n/t";
import { countCardKey, type CountCard } from "@/lib/count/card";
import { countLevelById, type CountAnswerMode } from "@/lib/count/levels";
import {
  acceptsDigit,
  canCheck,
  canErase,
  canGoOn,
  canTurn,
  checkPlay,
  chooseNumber,
  eraseDigit,
  goOn,
  playInProgress,
  pressKey,
  startPlay,
  tapDots,
  tapGroup,
  toggleMark,
  turnGroup,
  typeDigit,
  type CountPlayState,
} from "@/lib/count/play";
import { countScreenInstructionKey } from "@/lib/count/sheet";
import { instructionSpeech } from "@/lib/play/instruction-speech";
import { cn } from "@/lib/utils";

/**
 * The parts of the view stand on one grid, each in its own area, so the board and the controls of the shell have no box
 * of their own (`contents`). Upright: one column, the pictures take what the other parts leave. Sideways: the exit arrow
 * and the speaker, the pictures (`--tall` is the most they may be tall) and a panel (`--panel`) with everything the child
 * answers with, as one block in the middle of the screen. The first and the last row only centre the panel.
 */
const WIDE = [
  "play-wide:justify-center play-wide:gap-x-[clamp(8px,2vw,20px)] play-wide:gap-y-(--rows) play-wide:[--rows:clamp(6px,2.5vh,20px)]",
  "play-wide:[--panel:342px] play-roomy:[--panel:440px] play-wide:[--tall:min(100dvh_-_12px,900px)]",
  "play-wide:grid-cols-[44px_minmax(0,calc(var(--tall)_*_var(--board-aspect)))_var(--panel)]",
].join(" ");

const VIEW = {
  kropki: [
    `grid-rows-[auto_auto_minmax(0,1fr)_auto_auto] [grid-template-areas:"corner"_"strip"_"field"_"answer"_"check"]`,
    `play-wide:grid-rows-[minmax(0,1fr)_auto_auto_auto_minmax(0,1fr)] play-wide:[grid-template-areas:"corner_field_."_"corner_field_strip"_"corner_field_answer"_"corner_field_check"_"corner_field_."]`,
  ].join(" "),
  zakresl: [
    `grid-rows-[auto_auto_minmax(0,1fr)_auto_auto] [grid-template-areas:"corner"_"strip"_"field"_"answer"_"check"]`,
    `play-wide:grid-rows-[minmax(0,1fr)_auto_auto_minmax(0,1fr)] play-wide:[grid-template-areas:"corner_field_."_"corner_field_strip"_"corner_field_answer"_"corner_field_."]`,
  ].join(" "),
  wpisz: [
    `grid-rows-[auto_auto_minmax(0,1fr)_auto_auto_auto] [grid-template-areas:"corner"_"strip"_"field"_"answer"_"keys"_"check"]`,
    `play-wide:grid-rows-[minmax(0,1fr)_auto_auto_auto_minmax(0,1fr)] play-wide:[grid-template-areas:"corner_field_."_"corner_field_strip"_"corner_field_answer"_"corner_field_keys"_"corner_field_."]`,
  ].join(" "),
  /** On a short phone held upright ✓ stands beside the answer fields, so the pictures do not shrink. */
  mixed: [
    `grid-rows-[auto_minmax(0,1fr)_auto_auto_auto] [grid-template-areas:"corner"_"field"_"strip"_"keys"_"check"]`,
    `play-short:grid-cols-[minmax(0,1fr)_64px] play-short:grid-rows-[auto_minmax(0,1fr)_auto_auto] play-short:[grid-template-areas:"corner_corner"_"field_field"_"strip_check"_"keys_keys"]`,
    `play-wide:grid-rows-[minmax(0,1fr)_auto_auto_auto_minmax(0,1fr)] play-wide:[grid-template-areas:"corner_field_."_"corner_field_strip"_"corner_field_keys"_"corner_field_check"_"corner_field_."]`,
  ].join(" "),
} as const;

const PARTS: Omit<PlayShellClassNames, "view"> = {
  corner: "[grid-area:corner] play-wide:static",
  board: "contents",
  // The character cheers on the pictures, not over the answers.
  praise: "[container-type:size] [grid-area:field]",
  controls: "contents",
};

/** On a computer a row of a few pictures stays by its answer instead of filling a large screen. */
const ROW_TALL = "play-roomy:[--tall:min(100dvh_-_12px,560px)]";

/** ✓ and "Nowa karta". Sideways they stand at the end of the answer, unless the dots need its whole width. */
const ROUND = "[grid-area:check] self-center justify-self-center play-wide:size-16";
const ROUND_IN_ANSWER = "play-wide:[grid-area:answer] play-wide:justify-self-end";

/**
 * The game view of a "Policz" card (PRD US-56, Business Logic "Karty na ekranie"): the pictures of one row at a time, or
 * the whole mixed field, the groups with the child's answers, and the place to answer: a field for dots, three numbers
 * or the digit keypad. No bar, profile corner, footer or text to read; it never prints and saves nothing. The rules live
 * in `src/lib/count/play.ts`; this view keeps the state. The way out (history entry, "Gra trwa. Wyjść?", praise) is the
 * shared `PlayShell`.
 */
export function CountPlay({
  card,
  answerMode,
  colors,
  characterSrc,
  onNewCard,
  onClose,
}: {
  /** The card shown on the page, or `null` when the page has none. */
  card: CountCard | null;
  /** "Odpowiedź" of the page. The card does not hold it; on the mixed levels the child always types. */
  answerMode: CountAnswerMode;
  colors: boolean;
  /** The character that cheers on a solved card; `null` for "Brak" (stars only). */
  characterSrc: string | null;
  /** Lays out a new card with the same settings; it replaces the page's card. */
  onNewCard: () => void;
  /** Called once the view has left its history entry. */
  onClose: () => void;
}) {
  const language = useLanguage();
  const title = t(language, "play.title", { title: t(language, "card.policz.title") });
  const cardKey = card === null ? null : countCardKey(card);
  const [state, setState] = useState<CountPlayState | null>(() => (card === null ? null : startPlay(card, answerMode)));
  const [shownKey, setShownKey] = useState(cardKey);
  const boardRef = useRef<HTMLDivElement>(null);

  // A new card (Nowa karta, or the page's card changed) starts a new game.
  if (cardKey !== shownKey) {
    setShownKey(cardKey);
    setState(card === null ? null : startPlay(card, answerMode));
  }

  if (card === null || state === null) {
    // The shell stays mounted so it leaves its history entry; it renders nothing.
    return (
      <PlayShell
        title={title}
        closed
        inProgress={false}
        praise={false}
        characterSrc={characterSrc}
        nextLabel={t(language, "play.newCard")}
        onClose={onClose}
        onNext={onNewCard}
        onGameKey={() => undefined}
        boardAspect={1}
        board={null}
        controls={null}
        action={null}
      />
    );
  }
  const playCard = card;
  const playState = state;
  const level = countLevelById(playCard.levelId);
  const layout = level.mixed ? "mixed" : playState.mode;
  const roundClassName = cn(ROUND, (layout === "zakresl" || layout === "wpisz") && ROUND_IN_ANSWER);

  // Updates read the latest state (not `playState`), so two taps quicker than a render both count.
  function update(change: (current: CountPlayState) => CountPlayState): void {
    setState((current) => (current === null ? current : change(current)));
  }

  /** The view takes the keyboard back from a button that goes off: a browser drops the keys pressed on such a one. */
  function focusView(): void {
    boardRef.current?.closest<HTMLElement>("[data-count-play]")?.focus();
  }

  /** A press of a button that is on while `on` holds: the change, and the focus back when it turns the button off. */
  function press(change: (current: CountPlayState) => CountPlayState, on: (state: CountPlayState) => boolean): void {
    if (!on(change(playState))) {
      focusView();
    }
    update(change);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    const digit = /^[0-9]$/.test(event.key);
    if (!digit && !GAME_KEYS.has(event.key)) {
      return;
    }
    if (event.key === "Enter" && event.target !== event.currentTarget) {
      // Enter on a focused button presses that button.
      return;
    }
    event.preventDefault();
    if (event.key === "Enter" && playState.solved) {
      onNewCard();
      return;
    }
    const key = event.key;
    update((current) => pressKey(current, playCard, key));
  }

  return (
    <PlayShell
      title={title}
      contentProps={{ "data-count-play": "" }}
      closed={false}
      inProgress={playInProgress(playState)}
      praise={playState.solved}
      characterSrc={characterSrc}
      nextLabel={t(language, "play.newCard")}
      nextClassName={roundClassName}
      onClose={onClose}
      onNext={onNewCard}
      onGameKey={handleKeyDown}
      boardAspect={countFieldAspect(level)}
      layoutClassNames={{ ...PARTS, view: cn(WIDE, !level.mixed && ROW_TALL, VIEW[layout]) }}
      board={
        <CountPlayBoard
          ref={boardRef}
          card={playCard}
          state={playState}
          colors={colors}
          onGroup={(group) => {
            update((current) => tapGroup(current, group));
          }}
          onPicture={(group, picture) => {
            update((current) => toggleMark(current, group, picture));
          }}
          onTurn={(step) => {
            press(
              (current) => turnGroup(current, step),
              (next) => canTurn(next, step),
            );
          }}
          onDots={(tap) => {
            update((current) => tapDots(current, tap));
          }}
          onChoose={(value) => {
            update((current) => chooseNumber(current, value));
          }}
        />
      }
      controls={
        playState.mode === "wpisz" ? (
          <div className={cn("play-wide:w-full self-center justify-self-center [grid-area:keys]")}>
            <DigitKeypad
              disabled={playState.solved}
              digitDisabled={(digit) => !acceptsDigit(playState, digit)}
              eraseDisabled={!canErase(playState)}
              doneKey="next"
              doneDisabled={!canGoOn(playState)}
              wide="rows"
              onDigit={(digit) => {
                press(
                  (current) => typeDigit(current, digit),
                  (next) => acceptsDigit(next, digit),
                );
              }}
              onErase={() => {
                press(eraseDigit, canErase);
              }}
              onDone={() => {
                press(goOn, canGoOn);
              }}
            />
          </div>
        ) : null
      }
      action={
        <RoundButton
          label={t(language, "play.check")}
          onPress={() => {
            // ✓ goes off with a wrong check, and digits typed next have to reach the group on view.
            press((current) => checkPlay(current, playCard), canCheck);
          }}
          disabled={!canCheck(playState)}
          className={roundClassName}
        >
          <Check aria-hidden className={cn("size-1/2")} />
        </RoundButton>
      }
      speech={instructionSpeech(language, countScreenInstructionKey(level, playState.mode), countCardKey(playCard))}
    />
  );
}
