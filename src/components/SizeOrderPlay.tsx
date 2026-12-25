import { useState, type KeyboardEvent } from "react";
import { Check } from "lucide-react";
import { RoundButton } from "@/components/PlayControls";
import { GAME_KEYS, PlayShell } from "@/components/PlayShell";
import { SizeOrderPlayBoard, sizeOrderBoardAspect } from "@/components/SizeOrderPlayBoard";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/i18n/t";
import { instructionSpeech } from "@/lib/play/instruction-speech";
import type { SizeOrderCard } from "@/lib/size-order/card";
import {
  canCheck,
  checkPlay,
  moveInRow,
  playInProgress,
  pressKey,
  startPlay,
  type SizeOrderPlayState,
} from "@/lib/size-order/play";
import { SIZE_ORDER_SHEET } from "@/lib/size-order/sheet";
import { cn } from "@/lib/utils";

/**
 * The game view of an "Od najmniejszego" card (PRD US-46, Business Logic "Karty na ekranie"): the rows of pictures on
 * the whole screen, the child drags the pictures of each row until they stand from the smallest (the others shift to make room), ✓ checks.
 * No bar, profile corner, footer or text to read; it never prints and saves nothing. The rules live in
 * `src/lib/size-order/play.ts`; this view keeps the state. The way out (history entry, "Gra trwa. Wyjść?", praise) is
 * the shared `PlayShell`. The colors come from the page's switch: the card has none of its own, and the bar is not in the
 * view, so they cannot change during a game.
 */
export function SizeOrderPlay({
  card,
  cardKey,
  colors,
  characterSrc,
  onNewCard,
  onClose,
}: {
  card: SizeOrderCard | null;
  /** Identifies the card; a new key starts a new game. */
  cardKey: string | null;
  colors: boolean;
  /** The character that cheers on a solved card; `null` for "Brak" (stars only). */
  characterSrc: string | null;
  /** Lays out a new card with the same settings; it replaces the page's card. */
  onNewCard: () => void;
  /** Called once the view has left its history entry. */
  onClose: () => void;
}) {
  const language = useLanguage();
  const title = t(language, "play.title", { title: t(language, "card.odnajmniejszego.title") });
  const [state, setState] = useState<SizeOrderPlayState | null>(() => (card === null ? null : startPlay(card)));
  const [shownKey, setShownKey] = useState(cardKey);
  /** The child touched the board or pressed a key: the hand that shows how to drag is gone for this game. */
  const [touched, setTouched] = useState(false);

  // A new card (Nowa karta, or the page's card changed) starts a new game.
  if (cardKey !== shownKey) {
    setShownKey(cardKey);
    setTouched(false);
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

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    if (event.key !== " " && !GAME_KEYS.has(event.key)) {
      return;
    }
    if ((event.key === "Enter" || event.key === " ") && event.target !== event.currentTarget) {
      // Enter and Space on a focused button press that button.
      return;
    }
    event.preventDefault();
    setTouched(true);
    if (event.key === "Enter" && playState.solved) {
      onNewCard();
      return;
    }
    setState(pressKey(playState, playCard, event.key));
  }

  return (
    <PlayShell
      title={title}
      contentProps={{ "data-size-order-play": "" }}
      closed={false}
      inProgress={playInProgress(playState)}
      praise={playState.solved}
      characterSrc={characterSrc}
      nextLabel={t(language, "play.newCard")}
      onClose={onClose}
      onNext={onNewCard}
      onGameKey={handleKeyDown}
      boardAspect={sizeOrderBoardAspect(playCard.rows.length, playState.itemCount)}
      board={
        <SizeOrderPlayBoard
          card={playCard}
          cardKey={cardKey}
          colors={colors}
          state={playState}
          hint={!touched && !playState.solved && !playState.moved.some(Boolean)}
          onTouch={() => {
            setTouched(true);
          }}
          onMove={(row, from, to) => {
            setState(moveInRow(playState, row, from, to));
          }}
        />
      }
      controls={null}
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
      speech={instructionSpeech(language, SIZE_ORDER_SHEET.screenInstructionKey, cardKey)}
    />
  );
}
