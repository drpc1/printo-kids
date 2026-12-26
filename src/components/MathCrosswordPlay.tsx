import { useState, type KeyboardEvent } from "react";
import { Check } from "lucide-react";
import { DigitKeypad } from "@/components/DigitKeypad";
import { MathCrosswordPlayBoard, mathCrosswordBoardAspect } from "@/components/MathCrosswordPlayBoard";
import { RoundButton } from "@/components/PlayControls";
import { GAME_KEYS, PlayShell } from "@/components/PlayShell";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/i18n/t";
import type { MathCrosswordCard } from "@/lib/math-crossword/card";
import {
  canCheck,
  checkPlay,
  entryOf,
  eraseDigit,
  finishEntry,
  playInProgress,
  pressKey,
  startPlay,
  tapBlank,
  tapOutside,
  typeDigit,
  type MathCrosswordPlayState,
} from "@/lib/math-crossword/play";
import { MATH_CROSSWORD_SHEET } from "@/lib/math-crossword/sheet";
import { canType } from "@/lib/play/digit-entry";
import { instructionSpeech } from "@/lib/play/instruction-speech";
import { cn } from "@/lib/utils";

/**
 * The game view of a math crossword (PRD US-52, Business Logic "Karty na ekranie"): the crossword as on paper, the
 * digit keypad under it (beside it on a wide screen) and ✓, on the whole screen, with no bar, profile corner, footer or
 * text to read. It never prints and saves nothing; "Pokaż rozwiązanie" of the page does not reach it. The rules live in
 * `src/lib/math-crossword/play.ts`; this view keeps the state. The way out (history entry, "Gra trwa. Wyjść?", praise)
 * is the shared `PlayShell`.
 */
export function MathCrosswordPlay({
  card,
  cardKey,
  characterSrc,
  onNewCard,
  onClose,
}: {
  card: MathCrosswordCard | null;
  /** The key of the page's card; a new key starts a new game. */
  cardKey: string | null;
  /** The character that cheers on a solved card; `null` for "Brak" (stars only). */
  characterSrc: string | null;
  /** Lays out a new card with the same settings; it replaces the page's card. */
  onNewCard: () => void;
  /** Called once the view has left its history entry. */
  onClose: () => void;
}) {
  const language = useLanguage();
  const title = t(language, "play.title", { title: t(language, "card.krzyzowka.title") });
  const [state, setState] = useState<MathCrosswordPlayState | null>(() => (card === null ? null : startPlay(card)));
  const [shownKey, setShownKey] = useState(cardKey);

  // A new card (Nowa karta, or the page's card changed) starts a new game.
  if (cardKey !== shownKey) {
    setShownKey(cardKey);
    setState(card === null ? null : startPlay(card));
  }

  if (card === null || cardKey === null || state === null) {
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
  const entry = playState.selected === null ? "" : entryOf(playState, playState.selected);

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
    setState(pressKey(playState, playCard, event.key));
  }

  return (
    <PlayShell
      title={title}
      contentProps={{ "data-math-crossword-play": "" }}
      closed={false}
      inProgress={playInProgress(playState)}
      praise={playState.solved}
      characterSrc={characterSrc}
      nextLabel={t(language, "play.newCard")}
      onClose={onClose}
      onNext={onNewCard}
      onGameKey={handleKeyDown}
      boardAspect={mathCrosswordBoardAspect(playCard)}
      board={
        <MathCrosswordPlayBoard
          card={playCard}
          cardKey={cardKey}
          state={playState}
          onBlank={(id) => {
            setState(tapBlank(playState, id));
          }}
          onOutside={() => {
            setState(tapOutside(playState));
          }}
        />
      }
      controls={
        <DigitKeypad
          disabled={playState.selected === null || playState.solved}
          digitDisabled={() => !canType(entry, playState.replace)}
          eraseDisabled={entry === ""}
          onDigit={(digit) => {
            setState(typeDigit(playState, digit));
          }}
          onErase={() => {
            setState(eraseDigit(playState));
          }}
          onDone={() => {
            setState(finishEntry(playState));
          }}
        />
      }
      action={
        <RoundButton
          label={t(language, "play.check")}
          onPress={() => {
            setState(checkPlay(playState, playCard));
          }}
          disabled={!canCheck(playState)}
        >
          <Check aria-hidden className={cn("size-1/2")} />
        </RoundButton>
      }
      speech={instructionSpeech(language, MATH_CROSSWORD_SHEET.instructionKey, cardKey)}
    />
  );
}
