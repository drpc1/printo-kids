import { useState, type KeyboardEvent } from "react";
import { Check } from "lucide-react";
import { ClockReadPlayBoard } from "@/components/ClockReadPlayBoard";
import { DigitKeypad } from "@/components/DigitKeypad";
import { RoundButton } from "@/components/PlayControls";
import { GAME_KEYS, PlayShell } from "@/components/PlayShell";
import { useLanguage } from "@/hooks/useLanguage";
import { useWideBoardAspect } from "@/hooks/useWideBoardAspect";
import { t } from "@/i18n/t";
import { clockKey, type ClockCard } from "@/lib/clock/card";
import { clockModeById } from "@/lib/clock/levels";
import {
  acceptsDigit,
  canCheck,
  checkPlay,
  eraseDigit,
  finishEntry,
  playInProgress,
  pressKey,
  startPlay,
  tapDial,
  tapField,
  tapOutside,
  typeDigit,
  type ClockReadPlayState,
} from "@/lib/clock/read-play";
import { instructionSpeech } from "@/lib/play/instruction-speech";
import { cn } from "@/lib/utils";

/**
 * Sideways the round button gives up height on a low screen (a phone with the browser's bars), so it stays on the screen
 * under the four rows of keys: 250 px are the keys at their lowest, the gaps and the margins of the view.
 */
const LOW_SCREEN_ROUND = "play-wide:size-[clamp(56px,calc(100dvh_-_250px),80px)]";

/**
 * The game view of a "Zegar" card in the Odczytaj mode (PRD US-53, Business Logic "Karty na ekranie"): one large dial at a
 * time with two fields under it, the six small dials of the card, the digit keypad and ✓ on the whole screen. No bar,
 * profile corner, footer or text to read besides the part of the day with "24 h"; it never prints and saves nothing. The
 * rules live in `src/lib/clock/read-play.ts`; this view keeps the state. The way out (history entry, "Gra trwa. Wyjść?",
 * praise) is the shared `PlayShell`.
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
  const [controls, setControls] = useState<HTMLDivElement | null>(null);
  // Sideways the board takes the whole middle between the side columns.
  const boardAspect = useWideBoardAspect(controls, 1);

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

  // Updates read the latest state (not `playState`), so two taps quicker than a render both count.
  function update(change: (current: ClockReadPlayState) => ClockReadPlayState): void {
    setState((current) => (current === null ? current : change(current)));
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
      nextClassName={LOW_SCREEN_ROUND}
      onClose={onClose}
      onNext={onNewCard}
      onGameKey={handleKeyDown}
      boardAspect={boardAspect}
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
          onOutside={() => {
            update(tapOutside);
          }}
        />
      }
      controls={
        <div ref={setControls}>
          <DigitKeypad
            disabled={playState.part === null}
            digitDisabled={(digit) => !acceptsDigit(playState, digit)}
            eraseDisabled={playState.part === null || playState.entries[playState.dial][playState.part] === ""}
            onDigit={(digit) => {
              update((current) => typeDigit(current, digit));
            }}
            onErase={() => {
              update(eraseDigit);
            }}
            onDone={() => {
              update(finishEntry);
            }}
          />
        </div>
      }
      action={
        <RoundButton
          label={t(language, "play.check")}
          onPress={() => {
            // ✓ goes off with a wrong check; the view takes the focus back, so digits typed next reach the selected field.
            controls?.closest<HTMLElement>("[data-clock-read-play]")?.focus();
            update((current) => checkPlay(current, playCard));
          }}
          disabled={!canCheck(playState)}
          className={LOW_SCREEN_ROUND}
        >
          <Check aria-hidden className={cn("size-1/2")} />
        </RoundButton>
      }
      speech={instructionSpeech(language, clockModeById(playCard.mode).instructionKey, clockKey(playCard))}
    />
  );
}
