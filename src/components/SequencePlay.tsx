import { useState, type CSSProperties, type KeyboardEvent } from "react";
import { Check, Eraser } from "lucide-react";
import { PaletteButton, RoundButton } from "@/components/PlayControls";
import { GAME_KEYS, PlayShell } from "@/components/PlayShell";
import {
  NUMBER_BASELINE_SHIFT,
  SEQUENCE_SHAPE_NAMES,
  SequencePlayBoard,
  sequenceBoardAspect,
} from "@/components/SequencePlayBoard";
import { SequenceShapeGlyph } from "@/components/SequenceShapeGlyph";
import { sequenceShapeInk } from "@/lib/sequence/colors";
import type { SequenceCard } from "@/lib/sequence/generate";
import {
  canCheck,
  checkPlay,
  playInProgress,
  pressKey,
  selectedNumberStrip,
  SEQUENCE_STRIP_LENGTH,
  sequencePalette,
  startPlay,
  tapField,
  tapNumber,
  tapTool,
  type SequencePlayState,
  type SequencePlayTool,
} from "@/lib/sequence/play";
import { SEQUENCE_SHEET } from "@/lib/sequence/sheet";
import { cn } from "@/lib/utils";

/** Font size of a strip number in its 100-unit button, so it reads like the numbers on the board. */
const STRIP_NUMBER_SIZE = 56;

/**
 * The game view of a sequence card (PRD US-47, Business Logic "Karty na ekranie"): the rows with their empty fields,
 * the palette (the card's shapes and the eraser), the number strip under it while a field whose answer is a number is
 * selected, and ✓ on the whole screen, with no bar, profile corner, footer or text to read. It never prints and saves
 * nothing. The rules live in `src/lib/sequence/play.ts`; this view keeps the state. The way out (history entry,
 * "Gra trwa. Wyjść?", praise) is the shared `PlayShell`.
 */
export function SequencePlay({
  card,
  colors,
  characterSrc,
  onNewCard,
  onClose,
}: {
  card: SequenceCard | null;
  colors: boolean;
  /** The character that cheers on a solved card; `null` for "Brak" (stars only). */
  characterSrc: string | null;
  /** Lays out a new card with the same settings; it replaces the page's card. */
  onNewCard: () => void;
  /** Called once the view has left its history entry. */
  onClose: () => void;
}) {
  const [state, setState] = useState<SequencePlayState | null>(() =>
    card === null ? null : startPlay(card, Math.random),
  );
  const [shownKey, setShownKey] = useState(card?.key ?? null);

  // A new card (Nowa karta, or the page's card changed) starts a new game.
  if ((card?.key ?? null) !== shownKey) {
    setShownKey(card?.key ?? null);
    setState(card === null ? null : startPlay(card, Math.random));
  }

  if (card === null || state === null) {
    // The shell stays mounted so it leaves its history entry; it renders nothing.
    return (
      <PlayShell
        title="Sekwencje na ekranie"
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
  const palette = sequencePalette(playCard);
  const strip = selectedNumberStrip(playState);
  // The strip keeps its room on a card with number fields, so the board does not jump when it shows.
  const hasNumbers = playState.numberStrips.some((numbers) => numbers !== null);
  const shownStrip = strip ?? Array.from({ length: SEQUENCE_STRIP_LENGTH }, (_, index) => index + 1);
  const tools = Math.max(palette.length + 1, hasNumbers ? SEQUENCE_STRIP_LENGTH : 0);

  function checkButton(className: string): React.ReactNode {
    return (
      <RoundButton
        label="Sprawdź"
        onPress={() => {
          setState(checkPlay(playState, playCard));
        }}
        disabled={!canCheck(playState)}
        className={className}
      >
        <Check aria-hidden className={cn("size-1/2")} />
      </RoundButton>
    );
  }

  function handleTool(tool: SequencePlayTool): void {
    setState(tapTool(playState, tool));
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
      onNewCard();
      return;
    }
    setState(pressKey(playState, playCard, event.key));
  }

  return (
    <PlayShell
      title="Sekwencje na ekranie"
      contentProps={{ "data-sequence-play": "" }}
      closed={false}
      inProgress={playInProgress(playState)}
      praise={playState.solved}
      characterSrc={characterSrc}
      nextLabel="Nowa karta"
      onClose={onClose}
      onNext={onNewCard}
      onGameKey={handleKeyDown}
      boardAspect={sequenceBoardAspect(playCard.fieldsPerRow, playCard.rows.length)}
      board={
        <SequencePlayBoard
          card={playCard}
          state={playState}
          colors={colors}
          onField={(row, gap) => {
            setState(tapField(playState, { row, gap }));
          }}
        />
      }
      controls={
        <div style={{ "--tools": tools } as CSSProperties} className={cn("flex flex-col items-center gap-2")}>
          <div data-palette="" className={cn("flex flex-wrap justify-center gap-2")}>
            {palette.map((shape, index) => (
              <PaletteButton
                key={shape}
                label={SEQUENCE_SHAPE_NAMES[shape]}
                symbol={index}
                active={playState.tool === shape}
                used={false}
                disabled={playState.solved}
                onPress={() => {
                  handleTool(shape);
                }}
              >
                <svg viewBox="0 0 100 100" aria-hidden className={cn("size-full")}>
                  <SequenceShapeGlyph
                    shape={shape}
                    cx={50}
                    cy={50}
                    size={70}
                    ink={sequenceShapeInk(shape, colors, playCard.shapeColors)}
                    filled={colors}
                    strokeWidth={7}
                  />
                </svg>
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
          {hasNumbers ? (
            <div className={cn("flex flex-wrap justify-center gap-2")}>
              <div
                data-number-strip=""
                aria-hidden={strip === null || undefined}
                className={cn("contents", strip === null && "invisible")}
              >
                {shownStrip.map((value) => (
                  <PaletteButton
                    key={value}
                    label={String(value)}
                    symbol={value}
                    active={false}
                    used={false}
                    disabled={strip === null || playState.solved}
                    onPress={() => {
                      setState(tapNumber(playState, value));
                    }}
                  >
                    {/* Drawn like the numbers on the board, so the strip matches the fields it fills. */}
                    <svg viewBox="0 0 100 100" aria-hidden className={cn("size-full")}>
                      <text
                        x={50}
                        y={50 + STRIP_NUMBER_SIZE * NUMBER_BASELINE_SHIFT}
                        fill="var(--foreground)"
                        fontFamily="ui-sans-serif, system-ui, sans-serif"
                        fontSize={STRIP_NUMBER_SIZE}
                        fontWeight={SEQUENCE_SHEET.numberFontWeight}
                        textAnchor="middle"
                      >
                        {value}
                      </text>
                    </svg>
                  </PaletteButton>
                ))}
              </div>
              {/* A phone on its side has no room for ✓ under three palette rows and two strip rows, so on a wide screen
                  ✓ takes the free place in the strip's second row; the one under the controls is hidden there. */}
              {checkButton(cn("hidden play-wide:flex play-wide:size-14"))}
            </div>
          ) : null}
        </div>
      }
      action={checkButton(cn(hasNumbers && "play-wide:hidden"))}
    />
  );
}
