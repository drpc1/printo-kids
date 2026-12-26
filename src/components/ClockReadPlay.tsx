import { useRef, useState, type KeyboardEvent } from "react";
import { Check } from "lucide-react";
import { ClockReadPlayBoard } from "@/components/ClockReadPlayBoard";
import { DigitKeypad } from "@/components/DigitKeypad";
import { RoundButton } from "@/components/PlayControls";
import { GAME_KEYS, PlayShell, type PlayShellClassNames } from "@/components/PlayShell";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/i18n/t";
import { clockKey, type ClockCard } from "@/lib/clock/card";
import { clockModeById } from "@/lib/clock/levels";
import {
  acceptsDigit,
  canCheck,
  canErase,
  canFinish,
  canTurn,
  checkPlay,
  eraseDigit,
  finishEntry,
  playInProgress,
  pressKey,
  startPlay,
  tapDial,
  tapField,
  tapOutside,
  turnDial,
  typeDigit,
  type ClockReadPlayState,
} from "@/lib/clock/read-play";
import { instructionSpeech } from "@/lib/play/instruction-speech";
import { cn } from "@/lib/utils";

/**
 * Sideways the whole view is one compact block in the middle of the screen: the exit arrow and the speaker, the dial
 * (`--size` square) right beside them, and a panel (`--panel`) with the strip, the fields with ✓ and the keypad. `--tall`
 * is the height of the block. The panel is as wide as a key of 52 px asks for and gives up a little on the smallest
 * phones, so the dial keeps its size. The board draws the strip, the dial and the fields; the keypad and ✓ lie over
 * their free places in the same cell (`relative`, so above the board), in the same three rows (`--strip`, the middle,
 * `--keys`).
 */
const WIDE_SIZES = [
  "play-wide:[--gap:clamp(8px,2vw,16px)] play-roomy:[--gap:32px]",
  "play-wide:[--strip:66px] play-roomy:[--strip:88px] play-wide:[--keys:110px] play-roomy:[--keys:142px]",
  "play-wide:[--tall:calc(100dvh_-_max(6px,env(safe-area-inset-top))_-_max(6px,env(safe-area-inset-bottom)))]",
  "play-roomy:[--tall:min(100dvh_-_64px,560px)]",
  "play-wide:[--free:calc(100vw_-_max(6px,env(safe-area-inset-left))_-_max(6px,env(safe-area-inset-right))_-_44px_-_2*var(--gap))]",
  "play-wide:[--panel:clamp(320px,var(--free)_-_var(--tall),342px)] play-roomy:[--panel:440px]",
  "play-wide:[--size:min(var(--tall),var(--free)_-_var(--panel))]",
].join(" ");
const LAYOUT: PlayShellClassNames = {
  view: `${WIDE_SIZES} play-wide:grid-cols-[44px_calc(var(--size)_+_var(--gap)_+_var(--panel))] play-wide:grid-rows-[var(--tall)] play-wide:content-center play-wide:justify-center play-wide:gap-(--gap)`,
  corner: "play-wide:static play-wide:col-start-1 play-wide:row-start-1",
  board: "play-wide:aspect-auto play-wide:row-start-1",
  // The character cheers on the dial, not in the middle of the block, over the fields.
  praise: "play-wide:right-auto play-wide:w-(--size)",
  controls:
    "gap-2 play-wide:pointer-events-none play-wide:relative play-wide:col-start-2 play-wide:row-start-1 play-wide:grid play-wide:w-(--panel) play-wide:grid-cols-[minmax(0,1fr)] play-wide:grid-rows-[var(--strip)_minmax(0,1fr)_var(--keys)] play-wide:gap-0 play-wide:self-stretch play-wide:justify-self-end",
};
/** ✓ and "Nowa karta" beside the fields; with the part of the day over them the fields stand lower. */
const ROUND =
  "play-wide:pointer-events-auto play-wide:row-start-2 play-wide:size-16 play-wide:self-center play-wide:justify-self-end play-roomy:size-[88px]";
const ROUND_H24 = "play-wide:mt-9 play-roomy:mt-11";

/**
 * The game view of a "Zegar" card in the Odczytaj mode (PRD US-53, Business Logic "Karty na ekranie"): one large dial at a
 * time with arrows to its neighbours and two fields, the six small dials of the card, the digit keypad and ✓ on the
 * whole screen. No bar, profile corner, footer or text to read besides the part of the day with "24 h"; it never prints
 * and saves nothing. The rules live in `src/lib/clock/read-play.ts`; this view keeps the state. The way out (history
 * entry, "Gra trwa. Wyjść?", praise) is the shared `PlayShell`.
 */
export function ClockReadPlay({
  card,
  characterSrc,
  onNewCard,
  onClose,
}: {
  /** The card shown on the page, or `null` when the page has none or it is not an Odczytaj card. */
  card: ClockCard | null;
  /** The character that cheers on a solved card; `null` for "Brak" (stars only). */
  characterSrc: string | null;
  /** Lays out a new card with the same settings; it replaces the page's card. */
  onNewCard: () => void;
  /** Called once the view has left its history entry. */
  onClose: () => void;
}) {
  const language = useLanguage();
  const title = t(language, "play.title", { title: t(language, "card.zegar.title") });
  const playable = card !== null && card.mode === "odczytaj" ? card : null;
  const cardKey = playable === null ? null : clockKey(playable);
  const [state, setState] = useState<ClockReadPlayState | null>(() => (playable === null ? null : startPlay(playable)));
  const [shownKey, setShownKey] = useState(cardKey);
  const controlsRef = useRef<HTMLDivElement>(null);

  // A new card (Nowa karta, or the page's card changed) starts a new game.
  if (cardKey !== shownKey) {
    setShownKey(cardKey);
    setState(playable === null ? null : startPlay(playable));
  }

  if (playable === null || state === null) {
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
  const playCard = playable;
  const playState = state;
  const roundClassName = cn(ROUND, playCard.h24 && ROUND_H24);

  // Updates read the latest state (not `playState`), so two taps quicker than a render both count.
  function update(change: (current: ClockReadPlayState) => ClockReadPlayState): void {
    setState((current) => (current === null ? current : change(current)));
  }

  /** The view takes the keyboard back from a button that goes off: a browser drops the keys pressed on such a one. */
  function focusView(): void {
    controlsRef.current?.closest<HTMLElement>("[data-clock-read-play]")?.focus();
  }

  /** A press of a button that is on while `on` holds: the change, and the focus back when it turns the button off. */
  function press(
    change: (current: ClockReadPlayState) => ClockReadPlayState,
    on: (state: ClockReadPlayState) => boolean,
  ): void {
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
      contentProps={{ "data-clock-read-play": "" }}
      closed={false}
      inProgress={playInProgress(playState)}
      praise={playState.solved}
      characterSrc={characterSrc}
      nextLabel={t(language, "play.newCard")}
      nextClassName={roundClassName}
      onClose={onClose}
      onNext={onNewCard}
      onGameKey={handleKeyDown}
      boardAspect={1}
      layoutClassNames={LAYOUT}
      board={
        <ClockReadPlayBoard
          card={playCard}
          state={playState}
          onField={(part) => {
            update((current) => tapField(current, part));
          }}
          onDial={(dial) => {
            update((current) => tapDial(current, dial));
          }}
          onTurn={(step) => {
            press(
              (current) => turnDial(current, step),
              (state) => canTurn(state, step),
            );
          }}
          onOutside={() => {
            update(tapOutside);
          }}
        />
      }
      controls={
        <div ref={controlsRef} className={cn("play-wide:pointer-events-auto play-wide:row-start-3")}>
          <DigitKeypad
            disabled={playState.part === null}
            digitDisabled={(digit) => !acceptsDigit(playState, digit)}
            eraseDisabled={!canErase(playState)}
            doneKey="next"
            doneDisabled={!canFinish(playState)}
            wide="rows"
            onDigit={(digit) => {
              press(
                (current) => typeDigit(current, digit),
                (state) => acceptsDigit(state, digit),
              );
            }}
            onErase={() => {
              press(eraseDigit, canErase);
            }}
            onDone={() => {
              press(finishEntry, canFinish);
            }}
          />
        </div>
      }
      action={
        <RoundButton
          label={t(language, "play.check")}
          onPress={() => {
            // ✓ goes off with a wrong check, and digits typed next have to reach the selected field.
            press((current) => checkPlay(current, playCard), canCheck);
          }}
          disabled={!canCheck(playState)}
          className={roundClassName}
        >
          <Check aria-hidden className={cn("size-1/2")} />
        </RoundButton>
      }
      speech={instructionSpeech(language, clockModeById(playCard.mode).instructionKey, clockKey(playCard))}
    />
  );
}
