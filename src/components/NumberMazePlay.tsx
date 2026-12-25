import { useState, type KeyboardEvent } from "react";
import { Check } from "lucide-react";
import { NumberMazePlayBoard, numberMazeBoardAspect } from "@/components/NumberMazePlayBoard";
import { RoundButton } from "@/components/PlayControls";
import { GAME_KEYS, PlayShell } from "@/components/PlayShell";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/i18n/t";
import { numberMazeCardKey, type NumberMazeCard } from "@/lib/number-maze/card";
import { numberMazeLevelById } from "@/lib/number-maze/levels";
import {
  canCheck,
  checkPlay,
  playInProgress,
  pressKey,
  startPlay,
  tapCell,
  type NumberMazePlayState,
} from "@/lib/number-maze/play";
import { instructionSpeech } from "@/lib/play/instruction-speech";
import { cn } from "@/lib/utils";

/**
 * The game view of a "Labirynt liczbowy" card (PRD US-51, Business Logic "Karty na ekranie"): the grid of numbers on
 * the whole screen, the child leads the path from the start by tapping the cells next to its end or by leading it with
 * a finger, cuts it back with a tap on an earlier cell, and ✓ checks it once it reaches the goal. There is no eraser and
 * no undo button. No bar, profile corner, footer or text to read; it never prints and saves nothing. The rules live in
 * `src/lib/number-maze/play.ts`; this view keeps the state. The way out (history entry, "Gra trwa. Wyjść?", praise) is
 * the shared `PlayShell`.
 */
export function NumberMazePlay({
  card,
  characterSrc,
  onNewCard,
  onClose,
}: {
  card: NumberMazeCard | null;
  /** The character that cheers on a solved card; `null` for "Brak" (stars only). */
  characterSrc: string | null;
  /** Lays out a new card with the same settings; it replaces the page's card. */
  onNewCard: () => void;
  /** Called once the view has left its history entry. */
  onClose: () => void;
}) {
  const language = useLanguage();
  const title = t(language, "play.title", { title: t(language, "card.liczby.title") });
  const cardKey = card === null ? null : numberMazeCardKey(card);
  const [state, setState] = useState<NumberMazePlayState | null>(() => (card === null ? null : startPlay(card)));
  const [shownKey, setShownKey] = useState(cardKey);

  // A new card (Nowa karta, or the page's card changed) starts a new game.
  if (cardKey !== shownKey) {
    setShownKey(cardKey);
    setState(card === null ? null : startPlay(card));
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
  const level = numberMazeLevelById(playCard.levelId);

  // Updates read the latest state (not `playState`): a finger leading the path moves quicker than a render.
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    if (!GAME_KEYS.has(event.key)) {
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
    setState((current) => (current === null ? current : pressKey(current, playCard, key)));
  }

  return (
    <PlayShell
      title={title}
      contentProps={{ "data-number-maze-play": "" }}
      closed={false}
      inProgress={playInProgress(playState)}
      praise={playState.solved}
      characterSrc={characterSrc}
      nextLabel={t(language, "play.newCard")}
      onClose={onClose}
      onNext={onNewCard}
      onGameKey={handleKeyDown}
      boardAspect={numberMazeBoardAspect(level)}
      board={
        <NumberMazePlayBoard
          card={playCard}
          state={playState}
          onCell={(cell) => {
            setState((current) => (current === null ? current : tapCell(current, playCard, cell)));
          }}
        />
      }
      controls={null}
      action={
        <RoundButton
          label={t(language, "play.check")}
          onPress={() => {
            setState((current) => (current === null ? current : checkPlay(current, playCard)));
          }}
          disabled={!canCheck(playState, playCard)}
        >
          <Check aria-hidden className={cn("size-1/2")} />
        </RoundButton>
      }
      speech={instructionSpeech(language, level.screenInstructionKey, numberMazeCardKey(playCard))}
    />
  );
}
