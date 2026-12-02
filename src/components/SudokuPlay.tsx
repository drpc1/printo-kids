import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { ArrowRight, Check, Eraser } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { PlayExitButton } from "@/components/PlayExitButton";
import { SudokuPlayBoard } from "@/components/SudokuPlayBoard";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { SUDOKU_SHAPE_NAMES, sudokuShapePath } from "@/lib/sudoku/shapes";
import { cn } from "@/lib/utils";

/** Keys the game handles itself; their browser default (scrolling, a button's click on Enter) never runs. */
const GAME_KEYS = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Backspace", "Delete", "Enter"]);
/** Crayons the praise stars cycle through: the sudoku shape colors (`--symmetry-*`). */
const STAR_CRAYONS = ["red", "blue", "green", "orange", "purple", "yellow"];
const STAR_COUNT = 16;
const STAR_PATH = sudokuShapePath("star", 50, 50, 90);
/**
 * Marks the history entry the game view adds, so Back closes the view instead of leaving the page. The value is a token
 * of this opening: an entry left marked by an earlier visit (a reload during a game) is not mistaken for this one.
 */
const HISTORY_MARK = "sudokuPlay";

/**
 * The game view of a sudoku card (PRD US-43, Business Logic "Karty na ekranie"): the board, the palette and ✓ on the
 * whole screen, with no bar, profile corner, footer or text to read. It never prints and saves nothing. The rules live
 * in `src/lib/sudoku/play.ts`; this view keeps the state, draws it and handles the way out:
 *
 * - opening adds a history entry, so Back (and the back gesture) leaves the view, not the page;
 * - every exit goes through `history.back()` and closes on the `popstate` it causes, so no dead entry is left;
 * - while a game is in progress the arrow and Back ask the parent first ("Gra trwa. Wyjść?"); an empty or solved
 *   board leaves at once;
 * - `card === null` (the page has no card to show any more) leaves at once.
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
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [state, setState] = useState<PlayState | null>(() => (card === null ? null : startPlay(card)));
  const [shownKey, setShownKey] = useState(card?.key ?? null);
  const [flash, setFlash] = useState<{ index: number; count: number } | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const leavingRef = useRef(false);
  const tokenRef = useRef<string | null>(null);
  const inProgressRef = useRef(false);
  const onCloseRef = useRef(onClose);

  // A new card (Nowa plansza, or the page's card changed) starts a new game.
  if ((card?.key ?? null) !== shownKey) {
    setShownKey(card?.key ?? null);
    setState(card === null ? null : startPlay(card));
    setFlash(null);
  }

  const inProgress = card !== null && state !== null && playInProgress(state, card);

  useEffect(() => {
    onCloseRef.current = onClose;
    inProgressRef.current = inProgress;
  });

  useEffect(() => {
    // The token also keeps a second effect run (StrictMode) from adding a second entry. Closing is only ever onClose
    // after the popstate of our own entry, so unmounting never strands it.
    tokenRef.current ??= `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
    const token = tokenRef.current;
    if ((window.history.state as Record<string, unknown> | null)?.[HISTORY_MARK] !== token) {
      window.history.pushState({ [HISTORY_MARK]: token }, "");
    }
    const handlePop = (): void => {
      if (!leavingRef.current && inProgressRef.current) {
        // Back during a game: the entry is already gone, so put it back and ask first.
        window.history.pushState({ [HISTORY_MARK]: token }, "");
        setConfirmOpen(true);
        return;
      }
      onCloseRef.current();
    };
    window.addEventListener("popstate", handlePop);
    return () => {
      window.removeEventListener("popstate", handlePop);
    };
  }, []);

  function leave(): void {
    if (leavingRef.current) {
      return;
    }
    leavingRef.current = true;
    setConfirmOpen(false);
    window.history.back();
  }

  useEffect(() => {
    if (card === null) {
      leave();
    }
  });

  // A solved board disables the palette; focus that sat on it would fall to the page, so the view takes it back.
  const solved = state?.solved === true;
  useEffect(() => {
    if (solved) {
      contentRef.current?.focus();
    }
  }, [solved]);

  function handleExit(): void {
    if (inProgress) {
      setConfirmOpen(true);
      return;
    }
    leave();
  }

  if (card === null || state === null) {
    return null;
  }
  const playCard = card;
  const playState = state;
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
    if (confirmOpen) {
      return;
    }
    const digit = /^[1-9]$/.test(event.key);
    if (!digit && !GAME_KEYS.has(event.key)) {
      return;
    }
    if (event.key === "Enter" && event.target !== contentRef.current) {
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
    <DialogPrimitive.Root open modal>
      <DialogPrimitive.Portal>
        {/* Transparent, but it carries radix's scroll lock: without it a drag on the board scrolls the page beneath on iOS. */}
        <DialogPrimitive.Overlay className={cn("fixed inset-0 z-50 print:hidden")} />
        <DialogPrimitive.Content
          ref={contentRef}
          aria-describedby={undefined}
          tabIndex={-1}
          data-sudoku-play=""
          onEscapeKeyDown={(event) => {
            event.preventDefault();
          }}
          onOpenAutoFocus={(event) => {
            // The arrow is the first focusable control; Enter on it would leave. The board takes the keyboard instead.
            event.preventDefault();
            contentRef.current?.focus();
          }}
          onKeyDown={handleKeyDown}
          onContextMenu={(event) => {
            event.preventDefault();
          }}
          className={cn(
            "bg-background fixed inset-0 z-50 grid touch-manipulation gap-2 overscroll-none outline-none select-none [-webkit-touch-callout:none] print:hidden",
            "pt-[max(6px,env(safe-area-inset-top))] pr-[max(6px,env(safe-area-inset-right))] pb-[max(6px,env(safe-area-inset-bottom))] pl-[max(6px,env(safe-area-inset-left))]",
            "grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)_auto]",
            "play-wide:grid-cols-[auto_minmax(0,1fr)_auto] play-wide:grid-rows-[minmax(0,1fr)]",
          )}
        >
          <DialogPrimitive.Title className={cn("sr-only")}>Sudoku na ekranie</DialogPrimitive.Title>
          <div className={cn("self-start justify-self-start")}>
            <PlayExitButton onExit={handleExit} />
          </div>
          <div className={cn("[container-type:size] relative min-h-0 min-w-0")}>
            <SudokuPlayBoard card={playCard} state={playState} colors={shapeColors} flash={flash} onCell={handleCell} />
            {playState.solved ? <Praise key={playCard.key} characterSrc={characterSrc} /> : null}
          </div>
          <div
            className={cn(
              "play-wide:max-w-[min(40vw,30rem)] play-wide:self-center flex flex-col items-center justify-center gap-3",
            )}
          >
            <div
              style={{ "--tools": palette.length + 1 } as CSSProperties}
              className={cn("flex flex-wrap justify-center gap-2")}
            >
              {palette.map((symbol) => (
                <PaletteButton
                  key={symbol}
                  label={
                    playCard.symbols === "digits" ? String(symbol + 1) : SUDOKU_SHAPE_NAMES[playCard.shapes[symbol]]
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
                label="Gumka"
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
            {playState.solved ? (
              <RoundButton label="Nowa plansza" onPress={onNewBoard} className="animate-[play-pop_0.4s_ease-out]">
                <ArrowRight aria-hidden className={cn("size-1/2")} />
              </RoundButton>
            ) : (
              <RoundButton label="Sprawdź" onPress={handleCheck} disabled={!canCheck(playState)}>
                <Check aria-hidden className={cn("size-1/2")} />
              </RoundButton>
            )}
          </div>
          <LeaveDialog
            open={confirmOpen}
            onStay={() => {
              setConfirmOpen(false);
            }}
            onLeave={leave}
          />
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

function PaletteButton({
  label,
  symbol,
  active,
  used,
  disabled,
  onPress,
  children,
}: {
  label: string;
  symbol?: number;
  active: boolean;
  /**
   * A row's worth of this symbol is on the board and it cannot be picked. The button turns into a hollow dashed slot
   * with a faint symbol instead of graying out: some symbols (the moon) are gray themselves, and a gray symbol on a
   * solid button looked blocked to a child (test 2026-12-02).
   */
  used: boolean;
  disabled: boolean;
  onPress: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      data-symbol={symbol}
      data-used={used || undefined}
      disabled={disabled}
      onClick={onPress}
      className={cn(
        "bg-card border-border flex aspect-square items-center justify-center rounded-2xl border-[3px] p-1.5 transition-transform outline-none [-webkit-tap-highlight-color:transparent]",
        "play-wide:size-[clamp(56px,13vh,80px)] size-[clamp(56px,calc((100vw_-_12px_-_(var(--tools)_-_1)_*_8px)_/_var(--tools)),88px)]",
        "focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:opacity-40",
        active && "border-primary ring-primary/40 scale-105 ring-4",
        used && "scale-90 border-dashed bg-transparent disabled:opacity-100 [&>*]:opacity-25",
      )}
    >
      {children}
    </button>
  );
}

function RoundButton({
  label,
  onPress,
  disabled = false,
  className,
  children,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onPress}
      disabled={disabled}
      className={cn(
        "bg-primary text-primary-foreground play-wide:size-20 flex size-16 items-center justify-center rounded-full shadow-md outline-none [-webkit-tap-highlight-color:transparent]",
        "focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:opacity-25 motion-reduce:animate-none",
        className,
      )}
    >
      {children}
    </button>
  );
}

/**
 * The praise on a solved board: the character jumps onto the board, hops and stays there; stars fly out from the
 * middle. With "Brak" only the stars. Nothing here catches taps. Reduced motion shows the character at rest and no stars.
 */
function Praise({ characterSrc }: { characterSrc: string | null }) {
  return (
    <div aria-hidden data-praise="" className={cn("pointer-events-none absolute inset-0")}>
      {characterSrc !== null ? (
        <img
          src={characterSrc}
          alt=""
          className={cn(
            "absolute top-1/2 left-1/2 size-[55cqmin] [transform-origin:50%_90%] -translate-x-1/2 -translate-y-1/2 object-contain drop-shadow-lg",
            "animate-[play-cheer_2.2s_ease-out_both] motion-reduce:animate-none",
          )}
        />
      ) : null}
      {Array.from({ length: STAR_COUNT }, (_, index) => {
        const angle = (2 * Math.PI * index) / STAR_COUNT + (index % 3) * 0.1;
        const reach = 30 + (index % 4) * 6;
        const style = {
          "--dx": `${Math.cos(angle) * reach}cqmin`,
          "--dy": `${Math.sin(angle) * reach}cqmin`,
          animationDelay: `${(index % 5) * 0.05}s`,
        } as CSSProperties;
        const crayon = STAR_CRAYONS[index % STAR_CRAYONS.length];
        return (
          <svg
            key={index}
            viewBox="0 0 100 100"
            style={style}
            className={cn(
              "absolute top-1/2 left-1/2 size-[9cqmin] -translate-x-1/2 -translate-y-1/2 opacity-0",
              "animate-[play-star_1.1s_ease-out_both] motion-reduce:hidden",
            )}
          >
            <path d={STAR_PATH} fill={`var(--symmetry-${crayon})`} />
          </svg>
        );
      })}
    </div>
  );
}

/** Asked before leaving a game in progress. The only text in the game view: the parent reads it, not the child. */
function LeaveDialog({ open, onStay, onLeave }: { open: boolean; onStay: () => void; onLeave: () => void }) {
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          onStay();
        }
      }}
    >
      <DialogContent showCloseButton={false} className={cn("pb-4 print:hidden")}>
        <DialogHeader>
          <DialogTitle>Gra trwa. Wyjść?</DialogTitle>
          <DialogDescription>Plansza nie zostanie zapisana.</DialogDescription>
        </DialogHeader>
        <DialogFooter className={cn("mt-2 items-center gap-3 sm:items-center")}>
          <Button type="button" variant="ghost" size="sm" onClick={onLeave}>
            Wyjdź
          </Button>
          <Button type="button" autoFocus onClick={onStay} className={cn("h-14 w-full text-lg sm:w-auto sm:px-10")}>
            Zostań
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
