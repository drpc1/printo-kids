import { useState, type CSSProperties, type KeyboardEvent } from "react";
import { Check, Eraser } from "lucide-react";
import { PaletteButton, RoundButton } from "@/components/PlayControls";
import { GAME_KEYS, PlayShell } from "@/components/PlayShell";
import { SudokuPlayBoard } from "@/components/SudokuPlayBoard";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/i18n/t";
import { instructionSpeech } from "@/lib/play/instruction-speech";
import { sudokuShapeInk } from "@/lib/sudoku/colors";
import type { SudokuCard } from "@/lib/sudoku/generate";
import {
  canCheck,
  checkPlay,
  playInProgress,
  pressKey,
  startPlay,
  sudokuPaletteOrder,
  sudokuUsedSymbols,
  tapCell,
  tapTool,
  type PlayState,
  type PlayTool,
} from "@/lib/sudoku/play";
import { SUDOKU_SHAPE_KEYS, sudokuShapePath } from "@/lib/sudoku/shapes";
import { SUDOKU_SHEET } from "@/lib/sudoku/sheet";
import { cn } from "@/lib/utils";

/**
 * The game view of a sudoku card (PRD US-43, Business Logic "Karty na ekranie"): the board, the palette and ✓ on the
 * whole screen, with no bar, profile corner, footer or text to read. It never prints and saves nothing. The rules live
 * in `src/lib/sudoku/play.ts`; this view keeps the state and draws the board and palette. The way out (history entry,
 * "Gra trwa. Wyjść?", praise) is the shared `PlayShell`.
 */
export function SudokuPlay({
  card,
  colors,
  characterSrc,
  onNewBoard,
  onClose,
}: {
  card: SudokuCard | null;
  colors: boolean;
  /** The character that cheers on a solved board; `null` for "Brak" (stars only). */
  characterSrc: string | null;
  /** Lays out a new card with the same settings; it replaces the page's card. */
  onNewBoard: () => void;
  /** Called once the view has left its history entry. */
  onClose: () => void;
}) {
  const language = useLanguage();
  const title = t(language, "play.title", { title: t(language, "card.sudoku.title") });
  const [state, setState] = useState<PlayState | null>(() => (card === null ? null : startPlay(card)));
  const [shownKey, setShownKey] = useState(card?.key ?? null);
  const [flash, setFlash] = useState<{ index: number; count: number } | null>(null);

  // A new card (Nowa plansza, or the page's card changed) starts a new game.
  if ((card?.key ?? null) !== shownKey) {
    setShownKey(card?.key ?? null);
    setState(card === null ? null : startPlay(card));
    setFlash(null);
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
        nextLabel={t(language, "play.newBoard")}
        onClose={onClose}
        onNext={onNewBoard}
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
  const inProgress = playInProgress(playState, playCard);
  const palette = sudokuPaletteOrder(playCard);
  const used = sudokuUsedSymbols(playState, playCard);
  const shapeColors = colors && playCard.symbols === "shapes";

  function handleCell(index: number): void {
    const result = tapCell(playState, playCard, index);
    if (result.given) {
      setFlash((previous) => ({ index, count: (previous?.count ?? 0) + 1 }));
      return;
    }
    setState(result.state);
  }

  function handleTool(value: PlayTool): void {
    setState(tapTool(playState, playCard, value));
  }

  function handleCheck(): void {
    setState(checkPlay(playState, playCard));
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    const digit = /^[1-9]$/.test(event.key);
    if (!digit && !GAME_KEYS.has(event.key)) {
      return;
    }
    if (event.key === "Enter" && event.target !== event.currentTarget) {
      // Enter on a focused button presses that button.
      return;
    }
    event.preventDefault();
    if (event.key === "Enter" && playState.solved) {
      onNewBoard();
      return;
    }
    setState(pressKey(playState, playCard, event.key));
  }

  return (
    <PlayShell
      title={title}
      contentProps={{ "data-sudoku-play": "" }}
      closed={false}
      inProgress={inProgress}
      praise={playState.solved}
      characterSrc={characterSrc}
      nextLabel={t(language, "play.newBoard")}
      onClose={onClose}
      onNext={onNewBoard}
      onGameKey={handleKeyDown}
      boardAspect={1}
      board={
        <SudokuPlayBoard card={playCard} state={playState} colors={shapeColors} flash={flash} onCell={handleCell} />
      }
      controls={
        <div
          style={{ "--tools": palette.length + 1 } as CSSProperties}
          className={cn("flex flex-wrap justify-center gap-2")}
        >
          {palette.map((symbol) => (
            <PaletteButton
              key={symbol}
              label={
                playCard.symbols === "digits"
                  ? String(symbol + 1)
                  : t(language, SUDOKU_SHAPE_KEYS[playCard.shapes[symbol]])
              }
              symbol={symbol}
              active={playState.tool === symbol}
              used={used.has(symbol)}
              disabled={playState.solved || used.has(symbol)}
              onPress={() => {
                handleTool(symbol);
              }}
            >
              {playCard.symbols === "digits" ? (
                <span className={cn("text-foreground text-[min(9vmin,2.5rem)] leading-none font-semibold")}>
                  {symbol + 1}
                </span>
              ) : (
                <svg viewBox="0 0 100 100" aria-hidden className={cn("size-full")}>
                  <path
                    d={sudokuShapePath(playCard.shapes[symbol], 50, 50, 70)}
                    fill={shapeColors ? sudokuShapeInk(playCard.shapes[symbol], true) : "none"}
                    stroke={sudokuShapeInk(playCard.shapes[symbol], shapeColors)}
                    strokeWidth={7}
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </PaletteButton>
          ))}
          <PaletteButton
            label={t(language, "play.eraser")}
            active={playState.tool === "eraser"}
            used={false}
            disabled={playState.solved}
            onPress={() => {
              handleTool("eraser");
            }}
          >
            <Eraser aria-hidden className={cn("text-foreground size-3/5")} />
          </PaletteButton>
        </div>
      }
      action={
        <RoundButton label={t(language, "play.check")} onPress={handleCheck} disabled={!canCheck(playState)}>
          <Check aria-hidden className={cn("size-1/2")} />
        </RoundButton>
      }
      speech={instructionSpeech(language, SUDOKU_SHEET.instructionKey, playCard.key)}
    />
  );
}
