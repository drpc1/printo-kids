import { useState, type CSSProperties, type KeyboardEvent } from "react";
import { Check, Eraser } from "lucide-react";
import { PaletteButton, RoundButton } from "@/components/PlayControls";
import { GAME_KEYS, PlayShell } from "@/components/PlayShell";
import { ShopPlayBoard } from "@/components/ShopPlayBoard";
import { useLanguage } from "@/hooks/useLanguage";
import { usePlayWide } from "@/hooks/usePlayWide";
import { t } from "@/i18n/t";
import { instructionSpeech } from "@/lib/play/instruction-speech";
import { shopCardKey, type ShopCard } from "@/lib/shop/card";
import { shopLevelById } from "@/lib/shop/levels";
import {
  canCheck,
  canErase,
  checkPlay,
  playInProgress,
  pressKey,
  startPlay,
  tapDot,
  tapEraser,
  type ShopPlayState,
} from "@/lib/shop/play";
import { shopPlayBoard } from "@/lib/shop/play-board";
import { SHOP_SHEET } from "@/lib/shop/sheet";
import { cn } from "@/lib/utils";

/**
 * The game view of a "Sklepik" card (PRD US-62, Business Logic "Karty na ekranie"): the goods and the piles of money on
 * the whole screen, the child taps a good and then the pile worth its price (or the other way round) and a line joins
 * their dots, the eraser takes a line off, ✓ checks. No bar, profile corner, footer or text to read besides the prices;
 * it never prints and saves nothing. The rules live in `src/lib/shop/play.ts`; this view keeps the state. The way out
 * (history entry, "Gra trwa. Wyjść?", praise) is the shared `PlayShell`.
 */
export function ShopPlay({
  card,
  colors,
  characterSrc,
  onNewCard,
  onClose,
}: {
  /** The card shown on the page, or `null` when the page has none. */
  card: ShopCard | null;
  /** The "Kolory" switch of the page: colored money or its black drawing. The goods are always in color. */
  colors: boolean;
  /** The character that cheers on a solved card; `null` for "Brak" (stars only). */
  characterSrc: string | null;
  /** Lays out a new card with the same settings; it replaces the page's card. */
  onNewCard: () => void;
  /** Called once the view has left its history entry. */
  onClose: () => void;
}) {
  const language = useLanguage();
  const wide = usePlayWide();
  const title = t(language, "play.title", { title: t(language, "card.sklepik.title") });
  const cardKey = card === null ? null : shopCardKey(card);
  const [state, setState] = useState<ShopPlayState | null>(() => (card === null ? null : startPlay(card)));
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

  // Updates read the latest state (not `playState`), so two taps quicker than a render both count.
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    const space = event.key === " ";
    if (!space && !GAME_KEYS.has(event.key)) {
      return;
    }
    if ((space || event.key === "Enter") && event.target !== event.currentTarget) {
      // Space and Enter on a focused button press that button.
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
      contentProps={{ "data-shop-play": "" }}
      closed={false}
      inProgress={playInProgress(playState)}
      praise={playState.solved}
      characterSrc={characterSrc}
      nextLabel={t(language, "play.newCard")}
      onClose={onClose}
      onNext={onNewCard}
      onGameKey={handleKeyDown}
      boardAspect={shopPlayBoard(shopLevelById(playCard.levelId), wide).aspect}
      board={
        <ShopPlayBoard
          card={playCard}
          colors={colors}
          wide={wide}
          state={playState}
          onTap={(dot) => {
            setState((current) => (current === null ? current : tapDot(current, dot)));
          }}
        />
      }
      controls={
        <div style={{ "--tools": 1 } as CSSProperties} className={cn("flex justify-center")}>
          <PaletteButton
            label={t(language, "play.eraser")}
            active={playState.eraser}
            used={false}
            disabled={!canErase(playState) && !playState.eraser}
            onPress={() => {
              setState((current) => (current === null ? current : tapEraser(current)));
            }}
          >
            <Eraser aria-hidden className={cn("text-foreground size-3/5")} />
          </PaletteButton>
        </div>
      }
      action={
        <RoundButton
          label={t(language, "play.check")}
          onPress={() => {
            setState((current) => (current === null ? current : checkPlay(current, playCard)));
          }}
          disabled={!canCheck(playState)}
        >
          <Check aria-hidden className={cn("size-1/2")} />
        </RoundButton>
      }
      speech={instructionSpeech(language, SHOP_SHEET.instructionKey, shopCardKey(playCard))}
    />
  );
}
