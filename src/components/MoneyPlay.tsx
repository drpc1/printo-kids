import { useState, type CSSProperties, type KeyboardEvent } from "react";
import { Check, Eraser } from "lucide-react";
import { MoneyPlayBoard, moneyBoardAspect, MoneySignGlyph } from "@/components/MoneyPlayBoard";
import { PaletteButton, RoundButton } from "@/components/PlayControls";
import { GAME_KEYS, PlayShell } from "@/components/PlayShell";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/i18n/t";
import type { MoneyCard } from "@/lib/money/generate";
import {
  canCheck,
  checkPlay,
  MONEY_SIGNS,
  playInProgress,
  pressKey,
  startPlay,
  tapRow,
  tapSign,
  type MoneyPlayState,
} from "@/lib/money/play";
import { MONEY_SHEET } from "@/lib/money/sheet";
import { instructionSpeech } from "@/lib/play/instruction-speech";
import { cn } from "@/lib/utils";

const SIGN_KEYS = { right: "play.sign.less", equal: "play.sign.equal", left: "play.sign.greater" } as const;

/**
 * The game view of a "Kto ma więcej" card (PRD US-44, Business Logic "Karty na ekranie"): the rows with their piles and
 * sign fields, three sign buttons, the eraser and ✓ on the whole screen, with no bar, profile corner, footer or text to read. It
 * never prints and saves nothing. The rules live in `src/lib/money/play.ts`; this view keeps the state. The way out
 * (history entry, "Gra trwa. Wyjść?", praise) is the shared `PlayShell`. The piles carry the card's currency, so the
 * view needs only the page's color setting to look like the card on the page.
 */
export function MoneyPlay({
  card,
  colors,
  characterSrc,
  onNewCard,
  onClose,
}: {
  card: MoneyCard | null;
  colors: boolean;
  /** The character that cheers on a solved card; `null` for "Brak" (stars only). */
  characterSrc: string | null;
  /** Lays out a new card with the same settings; it replaces the page's card. */
  onNewCard: () => void;
  /** Called once the view has left its history entry. */
  onClose: () => void;
}) {
  const language = useLanguage();
  const title = t(language, "play.title", { title: t(language, "card.pieniadze.title") });
  const [state, setState] = useState<MoneyPlayState | null>(() => (card === null ? null : startPlay(card)));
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
    const sign = /^[1-3]$/.test(event.key);
    if (!sign && !GAME_KEYS.has(event.key)) {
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
      contentProps={{ "data-money-play": "" }}
      closed={false}
      inProgress={playInProgress(playState)}
      praise={playState.solved}
      characterSrc={characterSrc}
      nextLabel={t(language, "play.newCard")}
      onClose={onClose}
      onNext={onNewCard}
      onGameKey={handleKeyDown}
      boardAspect={moneyBoardAspect(playCard.rows.length)}
      board={
        <MoneyPlayBoard
          card={playCard}
          state={playState}
          colors={colors}
          onRow={(index) => {
            setState(tapRow(playState, index));
          }}
        />
      }
      controls={
        <div
          style={{ "--tools": MONEY_SIGNS.length + 1 } as CSSProperties}
          className={cn("flex flex-wrap justify-center gap-2")}
        >
          {MONEY_SIGNS.map((sign, index) => (
            <PaletteButton
              key={sign}
              label={t(language, SIGN_KEYS[sign])}
              symbol={index}
              active={playState.tool === sign}
              used={false}
              disabled={playState.solved}
              onPress={() => {
                setState(tapSign(playState, sign));
              }}
            >
              <svg viewBox="0 0 100 100" aria-hidden className={cn("text-foreground size-full")}>
                <MoneySignGlyph sign={sign} cx={50} cy={50} size={44} />
              </svg>
            </PaletteButton>
          ))}
          <PaletteButton
            label={t(language, "play.eraser")}
            active={playState.tool === "eraser"}
            used={false}
            disabled={playState.solved}
            onPress={() => {
              setState(tapSign(playState, "eraser"));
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
            setState(checkPlay(playState, playCard));
          }}
          disabled={!canCheck(playState)}
        >
          <Check aria-hidden className={cn("size-1/2")} />
        </RoundButton>
      }
      speech={instructionSpeech(language, MONEY_SHEET.screenInstructionKey, playCard.key)}
    />
  );
}
