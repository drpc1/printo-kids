import { useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { Check, Eraser } from "lucide-react";
import { Arrow } from "@/components/CodingDrawings";
import { CodingPlayBoard, codingBoardAspect } from "@/components/CodingPlayBoard";
import { PaletteButton, RoundButton } from "@/components/PlayControls";
import { GAME_KEYS, PlayShell } from "@/components/PlayShell";
import { useWalkReplay } from "@/hooks/useWalkReplay";
import { codingKey, type CodingCard, type Dir } from "@/lib/coding/card";
import { codingLevelById } from "@/lib/coding/levels";
import {
  canCheck,
  checkPlay,
  CODING_MAX_COUNT,
  playInProgress,
  pressKey,
  sameTool,
  startPlay,
  tapField,
  tapPicture,
  tapTool,
  type CodingPlayState,
  type CodingTool,
} from "@/lib/coding/play";
import { cn } from "@/lib/utils";

const TITLE = "Kodowanie na ekranie";

/** The arrows of the palette in the order of the PRD (→ ← ↑ ↓), each with its name for assistive technology. */
const ARROW_TOOLS: readonly { dir: Dir; label: string }[] = [
  { dir: "R", label: "Strzałka w prawo" },
  { dir: "L", label: "Strzałka w lewo" },
  { dir: "U", label: "Strzałka w górę" },
  { dir: "D", label: "Strzałka w dół" },
];
const NUMBERS = Array.from({ length: CODING_MAX_COUNT }, (_, index) => index + 1);
/** Font size of a palette number in its 100-unit button. */
const NUMBER_SIZE = 56;
const NUMBER_BASELINE_SHIFT = 0.36;

/**
 * The game view of a "Kodowanie" card (PRD US-50, Business Logic "Karty na ekranie"): the grid with the character on
 * the start and the fields under it on the whole screen. Zapisz: the child puts arrows from the palette into the fields
 * (on Poziom 4 a number from the row 1–9 and an arrow), like symbols in sudoku: a stamp, or a field, then a symbol,
 * after which the selection moves on to the next empty field; ✓ checks and the character walks where the arrows lead.
 * Wykonaj: every field is given and the child taps the picture the arrows lead to; there is no palette; after a right
 * pick the character walks to it. No bar, profile corner, footer or text to read; it never prints and saves nothing.
 * The rules live in `src/lib/coding/play.ts`; this view keeps the state and replays each check in time
 * (`useWalkReplay`): while the character walks the fields, the palette, ✓ and the keys rest, and the frame or the
 * praise come once it has arrived. The way out (history entry, "Gra trwa. Wyjść?", praise) is the shared `PlayShell`;
 * leaving asks only while the game is in progress, so not during the walk to a solved card.
 */
export function CodingPlay({
  card,
  characterSrc,
  onNewCard,
  onClose,
}: {
  card: CodingCard | null;
  /** The character on the start and the one that cheers on a solved card; `null` for "Brak". */
  characterSrc: string | null;
  /** Lays out a new card with the same settings; it replaces the page's card. */
  onNewCard: () => void;
  /** Called once the view has left its history entry. */
  onClose: () => void;
}) {
  const cardKey = card === null ? null : codingKey(card);
  const [state, setState] = useState<CodingPlayState | null>(() => (card === null ? null : startPlay(card)));
  const [shownKey, setShownKey] = useState(cardKey);

  // A new card (Nowa karta, or the page's card changed) starts a new game.
  if (cardKey !== shownKey) {
    setShownKey(cardKey);
    setState(card === null ? null : startPlay(card));
  }
  // The new game's state has no check, so a new card also stops the walk.
  const replay = useWalkReplay(state?.check ?? null);
  const { walking, done } = replay;

  if (card === null || state === null) {
    // The shell stays mounted so it leaves its history entry; it renders nothing.
    return (
      <PlayShell
        title={TITLE}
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
  const level = codingLevelById(playCard.level);

  // Updates read the latest state (not `playState`), so two taps quicker than a render both count.
  function update(change: (current: CodingPlayState) => CodingPlayState): void {
    setState((current) => (current === null ? current : change(current)));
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
    if (walking) {
      // The keys rest while the character walks.
      return;
    }
    if (event.key === "Enter" && playState.solved) {
      onNewCard();
      return;
    }
    const key = event.key;
    update((current) => pressKey(current, playCard, key));
  }

  function toolButton(tool: CodingTool, label: string, symbol: number, glyph: ReactNode): ReactNode {
    return (
      <PaletteButton
        key={label}
        label={label}
        symbol={symbol}
        active={sameTool(playState.tool, tool)}
        used={false}
        disabled={playState.solved || walking}
        onPress={() => {
          update((current) => tapTool(current, playCard, tool));
        }}
      >
        {glyph}
      </PaletteButton>
    );
  }

  const palette =
    playCard.mode === "zapisz" ? (
      <div
        style={{ "--tools": ARROW_TOOLS.length + 1 } as CSSProperties}
        className={cn("flex flex-col items-center gap-2")}
      >
        {level.grouped ? (
          <div data-numbers="" className={cn("flex flex-wrap justify-center gap-2")}>
            {NUMBERS.map((count) =>
              toolButton(
                { kind: "count", count },
                String(count),
                count,
                <svg viewBox="0 0 100 100" aria-hidden className={cn("size-full")}>
                  <text
                    x={50}
                    y={50 + NUMBER_SIZE * NUMBER_BASELINE_SHIFT}
                    fill="var(--foreground)"
                    fontFamily="ui-sans-serif, system-ui, sans-serif"
                    fontSize={NUMBER_SIZE}
                    fontWeight="bold"
                    textAnchor="middle"
                  >
                    {count}
                  </text>
                </svg>,
              ),
            )}
          </div>
        ) : null}
        <div data-arrows="" className={cn("flex flex-wrap justify-center gap-2")}>
          {ARROW_TOOLS.map(({ dir, label }, index) =>
            toolButton(
              { kind: "dir", dir },
              label,
              index,
              <svg viewBox="-4 -4 8 8" aria-hidden className={cn("size-3/5")}>
                <Arrow cx={0} cy={0} length={6.4} dir={dir} color="var(--foreground)" strokeWidth={1.3} />
              </svg>,
            ),
          )}
          {toolButton(
            { kind: "eraser" },
            "Gumka",
            ARROW_TOOLS.length,
            <Eraser aria-hidden className={cn("text-foreground size-3/5")} />,
          )}
        </div>
      </div>
    ) : null;

  return (
    <PlayShell
      title={TITLE}
      contentProps={{
        "data-coding-play": "",
        ...(walking ? { "data-walking": "" } : {}),
        ...(done ? { "data-walk-done": "" } : {}),
      }}
      closed={false}
      inProgress={playInProgress(playState, playCard)}
      praise={playState.solved && done}
      characterSrc={characterSrc}
      nextLabel="Nowa karta"
      onClose={onClose}
      onNext={onNewCard}
      onGameKey={handleKeyDown}
      boardAspect={codingBoardAspect(playCard)}
      board={
        <CodingPlayBoard
          card={playCard}
          state={playState}
          replay={replay}
          characterSrc={characterSrc}
          onField={(index) => {
            if (!walking) {
              update((current) => tapField(current, playCard, index));
            }
          }}
          onPicture={(index) => {
            if (!walking) {
              update((current) => tapPicture(current, playCard, index));
            }
          }}
        />
      }
      controls={palette}
      action={
        <RoundButton
          label="Sprawdź"
          onPress={() => {
            update((current) => checkPlay(current, playCard));
          }}
          disabled={walking || !canCheck(playState, playCard)}
        >
          <Check aria-hidden className={cn("size-1/2")} />
        </RoundButton>
      }
    />
  );
}
