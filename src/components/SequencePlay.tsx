import { useState, type CSSProperties, type KeyboardEvent } from "react";
import { Check, Eraser } from "lucide-react";
import { PaletteButton, RoundButton } from "@/components/PlayControls";
import { GAME_KEYS, PlayShell } from "@/components/PlayShell";
import {
  NUMBER_BASELINE_SHIFT,
  SequencePlayBoard,
  sequenceBoardAspect,
  sequenceFieldPerBoardHeight,
  sequenceFieldPerBoardWidth,
  sequenceShapeName,
} from "@/components/SequencePlayBoard";
import { SequenceShapeGlyph } from "@/components/SequenceShapeGlyph";
import { useLanguage } from "@/hooks/useLanguage";
import { usePaletteColumns } from "@/hooks/usePaletteColumns";
import { t } from "@/i18n/t";
import { instructionSpeech } from "@/lib/play/instruction-speech";
import { sequenceShapeInk } from "@/lib/sequence/colors";
import type { SequenceCard } from "@/lib/sequence/generate";
import {
  canCheck,
  checkPlay,
  playInProgress,
  pressKey,
  sequencePalette,
  startPlay,
  tapField,
  tapTool,
  type SequencePlayState,
  type SequencePlayTool,
} from "@/lib/sequence/play";
import { SEQUENCE_SHEET } from "@/lib/sequence/sheet";
import { cn } from "@/lib/utils";

/** Font size of a number in its 100-unit palette button, so it reads like the numbers on the board. */
const PALETTE_NUMBER_SIZE = 56;

/**
 * The game view of a sequence card (PRD US-47, Business Logic "Karty na ekranie"): the rows with their empty fields,
 * the palette (the card's shapes, its numbers and the eraser) and ✓ on the whole screen, with no bar, profile corner,
 * footer or text to read. It never prints and saves nothing. The rules live in `src/lib/sequence/play.ts`; this view keeps the state. The way out (history entry,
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
  const language = useLanguage();
  const title = t(language, "play.title", { title: t(language, "card.sekwencje.title") });
  const [state, setState] = useState<SequencePlayState | null>(() =>
    card === null ? null : startPlay(card, Math.random),
  );
  const [shownKey, setShownKey] = useState(card?.key ?? null);
  // Sideways the palette stands in rows, as many buttons in a row as it takes to fit the panel's height.
  // The panel is kept in state (a callback ref), so the columns are measured once the dialog has mounted it.
  const [paletteElement, setPaletteElement] = useState<HTMLDivElement | null>(null);
  const paletteColumnCount = usePaletteColumns(
    paletteElement,
    card === null || state === null ? 0 : sequencePalette(card).length + state.numbers.length,
  );

  // A new card (Nowa karta, or the page's card changed) starts a new game.
  if ((card?.key ?? null) !== shownKey) {
    setShownKey(card?.key ?? null);
    setState(card === null ? null : startPlay(card, Math.random));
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
  const palette = sequencePalette(playCard);
  const numbers = playState.numbers;
  // A palette button is about as large as a field of the board (but 44 px at least), so answers and fields look alike
  // and both can be tapped. The sizes are CSS of the window, so they always agree with the layout: in portrait a field
  // is its share of the screen's width (the buttons at most 56 px and as many as fit in a row up to eight); sideways the
  // board is as tall as the screen, a field is its share of that height, and the palette stands in rows that fit the height.
  const fieldW = sequenceFieldPerBoardWidth(playCard.fieldsPerRow);
  const fieldH = sequenceFieldPerBoardHeight(playCard.rows.length);
  const tools = Math.min(palette.length + numbers.length + 1, 8);
  const sizes = {
    "--button": `clamp(44px, min(calc(${fieldW} * (100vw - 12px)), calc((100vw - 36px - ${tools - 1} * 8px) / ${tools})), 56px)`,
    "--wide-button": `clamp(44px, min(calc(${fieldH} * (100dvh - 12px)), calc(${fieldW} * (100vw - 360px))), 128px)`,
  } as CSSProperties;
  const buttonSize = cn("size-(--button) play-wide:size-(--wide-button)");

  function checkButton(className: string): React.ReactNode {
    return (
      <RoundButton
        label={t(language, "play.check")}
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

  function eraserButton(className: string): React.ReactNode {
    return (
      <PaletteButton
        label={t(language, "play.eraser")}
        className={cn(buttonSize, className)}
        active={playState.tool === "eraser"}
        used={false}
        disabled={playState.solved}
        onPress={() => {
          handleTool("eraser");
        }}
      >
        <Eraser aria-hidden className={cn("text-foreground size-3/5")} />
      </PaletteButton>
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
      title={title}
      contentProps={{ "data-sequence-play": "" }}
      closed={false}
      inProgress={playInProgress(playState)}
      praise={playState.solved}
      characterSrc={characterSrc}
      nextLabel={t(language, "play.newCard")}
      onClose={onClose}
      onNext={onNewCard}
      onGameKey={handleKeyDown}
      boardAspect={sequenceBoardAspect(playCard.fieldsPerRow, playCard.rows.length)}
      controlsBeside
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
        <div style={sizes} className={cn("flex max-h-full flex-col items-center gap-2")}>
          {/* The palette stands on its own panel, so the answers are told apart from the board (decision 2026-12-19);
              sideways it stands in rows that fit the height, the last one short, with the eraser and ✓ under it. */}
          <div
            ref={setPaletteElement}
            data-palette=""
            style={{ "--columns": paletteColumnCount } as CSSProperties}
            className={cn(
              "bg-muted flex max-w-full flex-wrap justify-center gap-2 rounded-3xl p-3",
              "play-wide:grid play-wide:grid-cols-[repeat(var(--columns),auto)] play-wide:max-h-[calc(100dvh_-_24px_-_max(80px,var(--wide-button)))]",
            )}
          >
            {palette.map((shape, index) => (
              <PaletteButton
                key={shape}
                className={buttonSize}
                label={sequenceShapeName(language, shape)}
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
            {numbers.map((value) => (
              <PaletteButton
                key={value}
                className={buttonSize}
                label={String(value)}
                symbol={palette.length + numbers.indexOf(value)}
                active={playState.tool === value}
                used={false}
                disabled={playState.solved}
                onPress={() => {
                  handleTool(value);
                }}
              >
                {/* Drawn like the numbers on the board, so the palette matches the fields it fills. */}
                <svg viewBox="0 0 100 100" aria-hidden className={cn("size-full")}>
                  <text
                    x={50}
                    y={50 + PALETTE_NUMBER_SIZE * NUMBER_BASELINE_SHIFT}
                    fill="var(--foreground)"
                    fontFamily="ui-sans-serif, system-ui, sans-serif"
                    fontSize={PALETTE_NUMBER_SIZE}
                    fontWeight={SEQUENCE_SHEET.numberFontWeight}
                    textAnchor="middle"
                  >
                    {value}
                  </text>
                </svg>
              </PaletteButton>
            ))}
            {eraserButton(cn("play-wide:hidden"))}
          </div>
        </div>
      }
      action={
        // Sideways the palette stands in rows next to the board; the eraser is a tool, not an answer, so it stands next to ✓ (and
        // leaves with it when the card is solved). The palette leaves room under it for this row (a button, or 80 px for "Nowa karta").
        <div style={sizes} className={cn("flex items-center gap-3")}>
          {eraserButton(cn("play-wide:flex hidden"))}
          {checkButton(cn("play-wide:size-[max(56px,var(--wide-button))]"))}
        </div>
      }
      speech={instructionSpeech(language, SEQUENCE_SHEET.instructionKey, playCard.key)}
    />
  );
}
