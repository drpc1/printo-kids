import { useState, type CSSProperties, type KeyboardEvent } from "react";
import { Check, Eraser } from "lucide-react";
import { OddOneOutPlayBoard, oddOneOutBoardAspect } from "@/components/OddOneOutPlayBoard";
import { PaletteButton, RoundButton } from "@/components/PlayControls";
import { GAME_KEYS, PlayShell } from "@/components/PlayShell";
import {
  canCheck,
  checkPlay,
  playInProgress,
  pressKey,
  startPlay,
  tapEraser,
  tapPicture,
  type OddOneOutPlayState,
} from "@/lib/odd-one-out/play";
import type { OddOneOutCard } from "@/lib/odd-one-out/rules";
import { cn } from "@/lib/utils";

/**
 * The game view of a "Który nie pasuje" card (PRD US-45, Business Logic "Karty na ekranie"): the rows of pictures on
 * the whole screen, the child taps the one that does not fit, the eraser takes the pick off, ✓ checks. No bar, profile corner,
 * footer or text to read;
 * it never prints and saves nothing. The rules live in `src/lib/odd-one-out/play.ts`; this view keeps the state. The
 * way out (history entry, "Gra trwa. Wyjść?", praise) is the shared `PlayShell`. The card carries its own colors, so
 * the view looks exactly like the card on the page.
 */
export function OddOneOutPlay({
  card,
  characterSrc,
  onNewCard,
  onClose,
}: {
  card: OddOneOutCard | null;
  /** The character that cheers on a solved card; `null` for "Brak" (stars only). */
  characterSrc: string | null;
  /** Lays out a new card with the same settings; it replaces the page's card. */
  onNewCard: () => void;
  /** Called once the view has left its history entry. */
  onClose: () => void;
}) {
  const [state, setState] = useState<OddOneOutPlayState | null>(() => (card === null ? null : startPlay(card)));
  const [shownKey, setShownKey] = useState(card?.key ?? null);

  // A new card (Nowa karta, or the page's card changed) starts a new game.
  if ((card?.key ?? null) !== shownKey) {
    setShownKey(card?.key ?? null);
    setState(card === null ? null : startPlay(card));
  }

  if (card === null || state === null) {
    // The shell stays mounted so it leaves its history entry; it renders nothing.
    return (
      <PlayShell
        title="Który nie pasuje na ekranie"
        closed
        inProgress={false}
        praise={false}
        characterSrc={characterSrc}
        nextLabel="Nowa karta"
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
  const itemCount = playCard.rows[0].items.length;

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    const pick = /^[1-9]$/.test(event.key);
    if (!pick && !GAME_KEYS.has(event.key)) {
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
    setState(pressKey(playState, playCard, event.key, itemCount));
  }

  return (
    <PlayShell
      title="Który nie pasuje na ekranie"
      contentProps={{ "data-odd-one-out-play": "" }}
      closed={false}
      inProgress={playInProgress(playState)}
      praise={playState.solved}
      characterSrc={characterSrc}
      nextLabel="Nowa karta"
      onClose={onClose}
      onNext={onNewCard}
      onGameKey={handleKeyDown}
      boardAspect={oddOneOutBoardAspect(playCard.rows.length, itemCount)}
      board={
        <OddOneOutPlayBoard
          card={playCard}
          state={playState}
          onPick={(row, col) => {
            setState(tapPicture(playState, row, col));
          }}
        />
      }
      controls={
        <div style={{ "--tools": 1 } as CSSProperties} className={cn("flex justify-center")}>
          <PaletteButton
            label="Gumka"
            active={playState.eraser}
            used={false}
            disabled={playState.solved}
            onPress={() => {
              setState(tapEraser(playState));
            }}
          >
            <Eraser aria-hidden className={cn("text-foreground size-3/5")} />
          </PaletteButton>
        </div>
      }
      action={
        <RoundButton
          label="Sprawdź"
          onPress={() => {
            setState(checkPlay(playState, playCard));
          }}
          disabled={!canCheck(playState)}
        >
          <Check aria-hidden className={cn("size-1/2")} />
        </RoundButton>
      }
    />
  );
}
