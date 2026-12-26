import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { RoundButton } from "@/components/PlayControls";
import { PlayExitButton } from "@/components/PlayExitButton";
import { LeaveDialog } from "@/components/PlayLeaveDialog";
import { Praise } from "@/components/PlayPraise";
import { PlaySpeakButton } from "@/components/PlaySpeakButton";
import { useInstructionSpeech } from "@/hooks/useInstructionSpeech";
import { PlaySpeechContext, type PlaySpeech } from "@/hooks/usePlaySpeech";
import { DEFAULT_LANGUAGE, type LanguageId } from "@/i18n/languages";
import { cn } from "@/lib/utils";

/** Keys the game handles itself; their browser default (scrolling, a button's click on Enter) never runs. */
export const GAME_KEYS = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Backspace", "Delete", "Enter"]);
/**
 * Marks the history entry the game view adds, so Back closes the view instead of leaving the page. The value is a token
 * of this opening: an entry left marked by an earlier visit (a reload during a game) is not mistaken for this one.
 */
const HISTORY_MARK = "playView";

/** Extra classes of the shell's parts, merged after its own, for a view that lays them out in its own way. */
export interface PlayShellClassNames {
  view?: string;
  /** The exit arrow and the speaker. */
  corner?: string;
  board?: string;
  /** The place of the praise on the board: the whole of it by default. */
  praise?: string;
  /** The column of `controls` and `action`. */
  controls?: string;
}

/**
 * The shell of a game view (PRD US-43..48, Business Logic "Karty na ekranie"): the full-screen dialog with the exit
 * arrow, the board, the controls and the praise. The card supplies the board, the controls panel, the check button and
 * its own keys; the shell owns the way out:
 *
 * - opening adds a history entry, so Back (and the back gesture) leaves the view, not the page;
 * - every exit goes through `history.back()` and closes on the `popstate` it causes, so no dead entry is left;
 * - while a game is in progress the arrow and Back ask the parent first ("Gra trwa. Wyjść?"); an empty or solved
 *   board leaves at once;
 * - `closed` (the page has no card to show any more) leaves at once.
 *
 * One mount per opening: the history entry is added once on mount and `leavingRef` is never reset, so the parent must
 * unmount the shell after `onClose` (and mount a fresh one to open again), as `SudokuPlay` does.
 */
export function PlayShell({
  title,
  contentProps,
  closed,
  inProgress,
  praise,
  characterSrc,
  nextLabel,
  nextClassName,
  onClose,
  onNext,
  onGameKey,
  board,
  boardAspect,
  controlsBeside = false,
  layoutClassNames,
  controls,
  action,
  speech,
}: {
  /** Screen-reader title of the view (the view has no visible text). */
  title: string;
  /** Extra attributes of the dialog content, e.g. a `data-*` marker the e2e tests find the view by. */
  contentProps?: Record<`data-${string}`, string>;
  /** The page has no card any more: the view leaves at once and renders nothing. */
  closed: boolean;
  /** A game is in progress: the exit asks first. */
  inProgress: boolean;
  /** The card is solved: the praise shows and `onNext` replaces `action`. */
  praise: boolean;
  /** The character that cheers on a solved card; `null` for "Brak" (stars only). */
  characterSrc: string | null;
  /** Accessible name of the button shown after the praise, e.g. "Nowa plansza". */
  nextLabel: string;
  /** Extra classes of that button, for a view whose check button has another size than the shared one. */
  nextClassName?: string;
  /** Called once the view has left its history entry. */
  onClose: () => void;
  /** Lays out a new card with the same settings; it replaces the page's card. */
  onNext: () => void;
  /** The card's own keys. Receives the keydown (not while the leave dialog is open); `event.currentTarget` is the view. */
  onGameKey: (event: KeyboardEvent<HTMLDivElement>) => void;
  /** The board; the praise is laid over it. */
  board: ReactNode;
  /**
   * Width over height of the board. Landscape sizes the board's cell to it, keeps the board in the middle of the screen
   * and centers the controls in the free space to the right of the board.
   */
  boardAspect: number;
  /**
   * Landscape only: the board is as tall as the screen (narrower when the screen lacks width) and the controls column,
   * as wide as it is, stands in the middle of the space between the board and the screen's right edge. For a
   * view whose controls need more than half of what a centered board leaves. The board must fill its box itself (an
   * SVG with a `viewBox` keeps its shape).
   */
  controlsBeside?: boolean;
  /** Only for a view whose wide layout differs from both above ("Zegar" Odczytaj: one compact block). */
  layoutClassNames?: PlayShellClassNames;
  /** The controls panel (palette, buttons) shown above `action`. */
  controls: ReactNode;
  /** The card's check button, shown until the card is solved. */
  action: ReactNode;
  /**
   * The card's instruction for the speaker (GitHub 683): a button beside the exit arrow reads `text` aloud on a tap and
   * stops on a second one. `language` is the language of `text`: the voice is picked for it. Build both with
   * `instructionSpeech`, so they never part. The button is there only while the browser has a voice of that language,
   * and reads nothing by itself. The reading also stops when the leave dialog
   * opens, on leaving, and when `key` (the card's key) or `text` changes, so a new card never goes on reading the old
   * one; playing does not stop it. A card without `speech` has no button. The board can read a word of its own in the
   * same voice through `usePlaySpeech`.
   */
  speech?: { text: string; language: LanguageId; key: string };
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const leavingRef = useRef(false);
  const tokenRef = useRef<string | null>(null);
  const inProgressRef = useRef(false);
  const onCloseRef = useRef(onClose);
  const voice = useInstructionSpeech(speech?.language ?? DEFAULT_LANGUAGE);
  const stopSpeaking = voice.stop;
  const [spokenText, setSpokenText] = useState<string | null>(null);
  const reading = voice.speaking ? spokenText : null;
  const playSpeech: PlaySpeech = {
    available: speech !== undefined && voice.available,
    reading,
    toggle: (text) => {
      if (reading === text) {
        voice.stop();
        return;
      }
      setSpokenText(text);
      voice.speak(text);
    },
  };
  const speechText = speech?.text;
  const speechKey = speech?.key;

  useEffect(() => {
    // A new card or sentence, or the leave dialog: whatever is read stops.
    stopSpeaking();
  }, [stopSpeaking, speechText, speechKey, confirmOpen]);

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
    stopSpeaking();
    setConfirmOpen(false);
    window.history.back();
  }

  useEffect(() => {
    if (closed) {
      leave();
    }
  });

  // A solved card disables the controls; focus that sat on them would fall to the page, so the view takes it back.
  useEffect(() => {
    if (praise) {
      contentRef.current?.focus();
    }
  }, [praise]);

  function handleExit(): void {
    if (inProgress) {
      setConfirmOpen(true);
      return;
    }
    leave();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    if (confirmOpen) {
      return;
    }
    onGameKey(event);
  }

  if (closed) {
    return null;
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
          {...contentProps}
          style={{ "--board-aspect": boardAspect } as CSSProperties}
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
            controlsBeside
              ? // Free space, the board (as wide as its height allows, less when the screen is narrow), free space, the
                // controls, free space: the free spaces share what is left, so the controls stand in the middle between
                // the board and the screen's edge. The first one keeps the exit arrow clear of the board.
                "play-wide:grid-cols-[minmax(48px,1fr)_minmax(0,calc((100dvh_-_12px)*var(--board-aspect)))_minmax(0,1fr)_auto_minmax(0,1fr)] play-wide:grid-rows-[minmax(0,1fr)]"
              : "play-wide:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] play-wide:grid-rows-[minmax(0,1fr)]",
            layoutClassNames?.view,
          )}
        >
          <DialogPrimitive.Title className={cn("sr-only")}>{title}</DialogPrimitive.Title>
          <div
            className={cn(
              "flex items-center gap-4 self-start justify-self-start",
              "play-wide:absolute play-wide:flex-col play-wide:items-start play-wide:top-[max(6px,env(safe-area-inset-top))] play-wide:left-[max(6px,env(safe-area-inset-left))]",
              layoutClassNames?.corner,
            )}
          >
            <PlayExitButton onExit={handleExit} />
            {speech !== undefined && voice.available ? (
              <PlaySpeakButton
                speaking={reading === speech.text}
                onToggle={() => {
                  playSpeech.toggle(speech.text);
                }}
              />
            ) : null}
          </div>
          <div
            style={{ "--board-aspect": boardAspect } as CSSProperties}
            className={cn(
              "[container-type:size] relative min-h-0 min-w-0",
              controlsBeside
                ? "play-wide:col-start-2 play-wide:row-start-1 play-wide:h-full"
                : "play-wide:aspect-(--board-aspect) play-wide:col-start-2 play-wide:h-full",
              layoutClassNames?.board,
            )}
          >
            <PlaySpeechContext value={playSpeech}>{board}</PlaySpeechContext>
            {praise ? <Praise characterSrc={characterSrc} className={layoutClassNames?.praise} /> : null}
          </div>
          {/* `useWideBoardAspect` (the "Kodowanie" game) finds this column as the parent of `controls` and the view as
              the column's parent: keep `controls` a direct child here and this column a direct child of the view. */}
          <div
            className={cn(
              "play-wide:max-w-full play-wide:self-center play-wide:justify-self-center flex flex-col items-center justify-center gap-3",
              controlsBeside ? "play-wide:col-start-4 play-wide:row-start-1" : "play-wide:col-start-3",
              layoutClassNames?.controls,
            )}
          >
            {controls}
            {praise ? (
              <RoundButton
                label={nextLabel}
                onPress={onNext}
                className={cn("animate-[play-pop_0.4s_ease-out]", nextClassName)}
              >
                <ArrowRight aria-hidden className={cn("size-1/2")} />
              </RoundButton>
            ) : (
              action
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
