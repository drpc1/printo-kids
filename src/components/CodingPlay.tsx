import { useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { Check, Eraser } from "lucide-react";
import { Arrow } from "@/components/CodingDrawings";
import { CodingPlayBoard } from "@/components/CodingPlayBoard";
import { PaletteButton, RoundButton } from "@/components/PlayControls";
import { GAME_KEYS, PlayShell } from "@/components/PlayShell";
import { useWalkReplay } from "@/hooks/useWalkReplay";
import { useWideBoardAspect } from "@/hooks/useWideBoardAspect";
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
/** The rows of numbers upright: 1–5 and 6–9. */
const NUMBER_ROWS = [NUMBERS.slice(0, 5), NUMBERS.slice(5)];
/**
 * Poziom 4 has 14 tools, so its palette buttons are smaller than the 56 px of every other palette, but at least 44 px
 * (decision 2026-12-16): upright three rows (1–5, 6–9, the arrows with the eraser) by the screen's height; sideways one
 * grid three buttons wide (the numbers 3 × 3, then the arrows, the eraser and ✓), as narrow as the 44 px floor allows
 * on a phone, so the board keeps the width.
 */
const GROUPED_TOOL = "size-[clamp(44px,6.5vh,56px)] play-wide:size-[clamp(44px,9vh,56px)]";

/**
 * The game view of a "Kodowanie" card (PRD US-50, Business Logic "Karty na ekranie"): the grid with the character on
 * the start and the fields under it on the whole screen. Zapisz: the child puts arrows from the palette into the fields
 * (on Poziom 4 a number from the row 1–9 and an arrow), like symbols in sudoku: a stamp, or a field, then a symbol,
 * after which the selection moves on to the next empty field; ✓ checks, the character stays on the start and every
 * field unlike the card's command gets the frame (GitHub 659). Wykonaj: every field is given and the child taps the
 * picture the arrows lead to; there is no palette; after a right pick the character walks to it. No bar, profile corner, footer or text to read; it never prints and saves nothing.
 * The rules live in `src/lib/coding/play.ts`; this view keeps the state and replays a Wykonaj check in
 * time (`useWalkReplay`): while the character walks the fields, the palette, ✓ and the keys rest, and the frame or the
 * praise come once it has arrived; a Zapisz check has no walk, so the frames and the praise show at once. The way out (history entry, "Gra trwa. Wyjść?", praise) is the shared `PlayShell`;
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
  const [controls, setControls] = useState<HTMLDivElement | null>(null);
  // Sideways the board takes the whole middle between the side columns and lays its fields out in it.
  const boardAspect = useWideBoardAspect(controls, 1);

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

  const grouped = level.grouped && playCard.mode === "zapisz";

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
        className={cn(grouped && GROUPED_TOOL)}
      >
        {glyph}
      </PaletteButton>
    );
  }

  function checkButton(className?: string): ReactNode {
    return (
      <RoundButton
        label="Sprawdź"
        onPress={() => {
          update((current) => checkPlay(current, playCard));
        }}
        disabled={walking || !canCheck(playState, playCard)}
        className={className}
      >
        <Check aria-hidden className={cn("size-1/2")} />
      </RoundButton>
    );
  }

  const numberRows = NUMBER_ROWS.map((row, index) => (
    <div key={index} data-numbers="" className={cn("play-wide:contents flex justify-center gap-1.5")}>
      {row.map((count) =>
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
  ));
  const arrowTools = [
    ...ARROW_TOOLS.map(({ dir, label }, index) =>
      toolButton(
        { kind: "dir", dir },
        label,
        index,
        <svg viewBox="-4 -4 8 8" aria-hidden className={cn("size-3/5")}>
          <Arrow cx={0} cy={0} length={6.4} dir={dir} color="var(--foreground)" strokeWidth={1.3} />
        </svg>,
      ),
    ),
    toolButton(
      { kind: "eraser" },
      "Gumka",
      ARROW_TOOLS.length,
      <Eraser aria-hidden className={cn("text-foreground size-3/5")} />,
    ),
  ];

  // The element passed as `controls` is always there (hidden in Wykonaj), so the wide board can measure the column.
  const palette =
    playCard.mode === "wykonaj" ? (
      <div ref={setControls} className={cn("hidden")} />
    ) : grouped ? (
      // Upright three rows; sideways the rows dissolve into one grid three buttons wide, with ✓ in its last place.
      <div ref={setControls} className={cn("play-wide:grid play-wide:grid-cols-3 flex flex-col items-center gap-1.5")}>
        {numberRows}
        <div data-arrows="" className={cn("play-wide:contents flex justify-center gap-1.5")}>
          {arrowTools}
          {checkButton(cn("hidden play-wide:flex play-wide:size-[clamp(44px,9vh,56px)]"))}
        </div>
      </div>
    ) : (
      // Upright one row; sideways two columns, so the board keeps the width, with the eraser alone in the middle.
      <div
        ref={setControls}
        data-arrows=""
        style={{ "--tools": ARROW_TOOLS.length + 1 } as CSSProperties}
        className={cn(
          "flex flex-wrap justify-center gap-2",
          "play-wide:grid play-wide:grid-cols-2 play-wide:[&>:last-child]:col-span-2 play-wide:[&>:last-child]:justify-self-center",
        )}
      >
        {arrowTools}
      </div>
    );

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
      boardAspect={boardAspect}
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
      action={checkButton(cn(grouped && "play-wide:hidden"))}
    />
  );
}
