import { useState } from "react";
import { CharacterChoiceControl } from "@/components/CharacterChoiceControl";
import { PlainInstruction } from "@/components/PlainInstruction";
import { CharacterInstruction } from "@/components/SpeechBand";
import { CardPage } from "@/components/CardPage";
import { SettingToggle } from "@/components/SettingToggle";
import { useCardPage } from "@/hooks/useCardPage";
import { useCardSettings } from "@/hooks/useCardSettings";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/i18n/t";
import type { SudokuCardSettings } from "@/lib/card-settings";
import {
  applySettings,
  failureReason,
  generateSheet,
  markPrinted,
  sheetView,
  type SheetState,
} from "@/lib/sheet-state";
import { SudokuChoice } from "@/components/SudokuChoice";
import { SudokuPlay } from "@/components/SudokuPlay";
import { SudokuSymbolsChoice } from "@/components/SudokuSymbolsChoice";
import { cardTitle } from "@/lib/cards";
import { sudokuShapeInk } from "@/lib/sudoku/colors";
import { sudokuBlock } from "@/lib/sudoku/block";
import { sudokuEngine, sudokuSpec } from "@/lib/sudoku/engine";
import type { SudokuCard } from "@/lib/sudoku/generate";
import { layoutSudokuSheet, sudokuDigitBaselineY } from "@/lib/sudoku/layout";
import { layoutSudokuShapeList } from "@/lib/sudoku/shape-list";
import { levelBarLabel, levelLabel } from "@/lib/level-text";
import {
  SUDOKU_LEVELS,
  SUDOKU_SIZES,
  sudokuHasLevels,
  sudokuHasSymbolChoice,
  sudokuLevelDescription,
  type SudokuSettings,
} from "@/lib/sudoku/levels";
import { SUDOKU_SHEET } from "@/lib/sudoku/sheet";
import { sudokuShapePath } from "@/lib/sudoku/shapes";
import { sudokuPlainInstruction } from "@/lib/sheet/card-instructions";
import { layoutPlainInstruction } from "@/lib/sheet/plain-instruction";
import { SPEECH_BAND } from "@/lib/sheet/speech";
import { cn } from "@/lib/utils";

/**
 * The sudoku card page: Generuj, the character, size, level and shapes-or-digits choices, the card, Drukuj, and the shared profile
 * corner. The chosen character stands by the instruction on the card and says it. The settings and the colors come from `useCardSettings` (the active profile's, or
 * the device's) and every change is remembered at once; the page never touches the maze's last-used parameters, it
 * only keeps the bar values the profile corner shows. A profile switch with a card shown draws a new card when the
 * size, level or symbols changed.
 * Changing a setting while a card is shown generates a new card for the new settings; the Kolory switch (shapes only) redraws the same card in crayon colors and never generates a new one.
 * "Rozwiąż na ekranie" opens the game view on the shown card (PRD US-43); its "Nowa plansza" is Generuj, so the new
 * card replaces the page's card. When the page has no card to show any more, the game view leaves on its own.
 */
export default function SudokuGenerator() {
  const language = useLanguage();
  const { visit, bar, favorite } = useCardPage();
  const { profiles, activeId, ask, waitingForChild } = visit;
  const [sizeOpen, setSizeOpen] = useState(false);
  const [levelOpen, setLevelOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [sheet, setSheet] = useState<SheetState<SudokuCard>>({ kind: "idle", failure: null });
  const memory = useCardSettings("sudoku", visit, handleProfileSwitch);
  const { colors, ...settings } = memory.settings;
  const view = sheetView(sheet, sudokuSpec.contentKey(memory.settings));

  function handleGenerate(): void {
    setSheet(generateSheet(sheet, sudokuEngine, memory.settings, Math.random));
  }

  function handleSettingChange(change: Partial<SudokuSettings>): void {
    if (waitingForChild) {
      return;
    }
    const next = memory.remember(change);
    setSheet(applySettings(sheet, sudokuEngine, next, Math.random));
  }

  function handleProfileSwitch(next: SudokuCardSettings): void {
    setSheet(applySettings(sheet, sudokuEngine, next, Math.random));
  }

  // The level rows say how many cells are empty for the current size.
  const levelChoices = SUDOKU_LEVELS.map((option) => ({
    id: option.id,
    label: levelLabel(language, option.name),
    barLabel: levelBarLabel(language, option.name),
    description: settings.size === 4 ? undefined : sudokuLevelDescription(language, settings.size, option.id),
  }));
  const characterControl = (
    <CharacterChoiceControl
      character={bar.character}
      label={bar.label}
      thumbSrc={bar.thumbSrc}
      choiceOpen={bar.choiceOpen}
      onOpenChange={bar.setChoiceOpen}
      onSelect={bar.select}
      onCopied={bar.setOwnImage}
      favorite={favorite.offer}
    />
  );
  const settingsControls = (
    <>
      {characterControl}
      <SudokuChoice
        label={t(language, "bar.size")}
        dialogTitle={t(language, "bar.chooseSize")}
        options={SUDOKU_SIZES}
        value={settings.size}
        open={sizeOpen}
        onOpenChange={setSizeOpen}
        onSelect={(size) => {
          handleSettingChange({ size });
        }}
      />
      {sudokuHasLevels(settings.size) ? (
        <SudokuChoice
          label={t(language, "bar.level")}
          dialogTitle={t(language, "bar.chooseLevel")}
          options={levelChoices}
          value={settings.level}
          open={levelOpen}
          onOpenChange={setLevelOpen}
          onSelect={(level) => {
            handleSettingChange({ level });
          }}
        />
      ) : null}
      {sudokuHasSymbolChoice(settings.size) ? (
        <SudokuSymbolsChoice
          symbols={settings.symbols}
          onSelect={(symbols) => {
            handleSettingChange({ symbols });
          }}
        />
      ) : null}
      {settings.symbols === "shapes" ? (
        <SettingToggle
          label={t(language, "bar.colors")}
          checked={colors}
          onCheckedChange={(next) => {
            memory.remember({ colors: next });
          }}
        />
      ) : null}
    </>
  );
  return (
    <>
      <CardPage
        profiles={profiles}
        activeId={activeId}
        ask={ask}
        waitingForChild={waitingForChild}
        barCharacter={bar.character}
        corner={memory.corner}
        newProfileCards={memory.newProfileCards}
        note={memory.note ?? favorite.note}
        sheetShown={view.kind !== "idle"}
        generateFailed={view.failure !== null}
        failedText={
          view.failure === null
            ? undefined
            : failureReason(language, view.failure, {
                levelLabel: sudokuHasLevels(settings.size)
                  ? (levelChoices.find((option) => option.id === settings.level)?.label ?? settings.level)
                  : `${settings.size}×${settings.size}`,
              })
        }
        onGenerate={handleGenerate}
        printDisabled={view.kind !== "showing"}
        printedBefore={view.printed}
        onRegenerate={handleGenerate}
        onPrinted={() => {
          setSheet(markPrinted);
        }}
        onPlay={() => {
          setPlaying(true);
        }}
        playDisabled={view.kind !== "showing" || waitingForChild}
        controls={<>{settingsControls}</>}
        sheet={
          <>
            {view.verified !== null ? (
              <SudokuSheet
                card={view.verified.card}
                colors={colors}
                characterId={bar.character}
                characterSrc={bar.characterSrc}
              />
            ) : null}
          </>
        }
      />
      {playing ? (
        <SudokuPlay
          card={view.kind === "showing" && view.verified !== null ? view.verified.card : null}
          colors={colors}
          characterSrc={bar.characterSrc}
          onNewBoard={handleGenerate}
          onClose={() => {
            setPlaying(false);
          }}
        />
      ) : null}
    </>
  );
}

function SudokuSheet({
  card,
  colors,
  characterId,
  characterSrc,
}: {
  card: SudokuCard;
  colors: boolean;
  characterId: string;
  characterSrc: string | null;
}) {
  const language = useLanguage();
  const block = sudokuBlock(card.size);
  const cellSize = SUDOKU_SHEET.cellSize[card.size];
  const plain = layoutPlainInstruction(sudokuPlainInstruction(language));
  const sheet = layoutSudokuSheet({
    pageWidth: SUDOKU_SHEET.pageWidth,
    pageHeight: SUDOKU_SHEET.pageHeight,
    inset: SUDOKU_SHEET.inset,
    size: card.size,
    blockRows: block.rows,
    blockColumns: block.columns,
    cellSize,
    instructionLineCount: plain.lines.length,
    instructionSize: SUDOKU_SHEET.instructionSize,
    instructionLineGap: SUDOKU_SHEET.instructionLineGap,
    instructionGap: SUDOKU_SHEET.instructionGap,
    ...(characterSrc !== null ? { instructionBoxHeight: SPEECH_BAND.characterSize } : {}),
  });
  const grid = sheet.grid;
  const shapeSize = cellSize * SUDOKU_SHEET.shapeScale;
  const digitSize = cellSize * SUDOKU_SHEET.digitScale;
  const shapeList = layoutSudokuShapeList({
    grid: sheet.grid,
    symbols: card.symbols,
    shapes: card.shapes,
  });

  return (
    <svg
      viewBox={`0 0 ${sheet.page.width} ${sheet.page.height}`}
      className={cn(
        "aspect-[210/297] h-auto w-full ring-1 ring-[var(--foreground)] print:block print:h-[297mm] print:max-h-[297mm] print:w-[210mm] print:overflow-hidden print:ring-0",
      )}
      style={{ printColorAdjust: "exact", WebkitPrintColorAdjust: "exact" }}
      role="img"
      aria-label={cardTitle(language, "sudoku")}
      data-card-key={card.key}
    >
      <rect width={sheet.page.width} height={sheet.page.height} fill="var(--card)" />
      {characterSrc !== null ? (
        <CharacterInstruction
          pageWidth={sheet.page.width}
          inset={SUDOKU_SHEET.inset}
          top={sheet.instruction.top}
          characterId={characterId}
          characterSrc={characterSrc}
          text={t(language, SUDOKU_SHEET.instructionKey)}
        />
      ) : (
        <PlainInstruction layout={plain} centerX={sheet.instruction.x} top={sheet.instruction.top} />
      )}
      {card.symbols === "digits" ? (
        <g
          fill="var(--foreground)"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
          fontSize={digitSize}
          textAnchor="middle"
        >
          {card.givens.flatMap((row, r) =>
            row.map((symbol, c) => {
              if (symbol === null) {
                return null;
              }
              const center = sheet.cellCenter(r, c);
              return (
                <text
                  key={`${r},${c}`}
                  x={center.x}
                  y={sudokuDigitBaselineY(center.y, digitSize, SUDOKU_SHEET.digitBaselineShift)}
                >
                  {symbol + 1}
                </text>
              );
            }),
          )}
        </g>
      ) : (
        <g strokeWidth={SUDOKU_SHEET.shapeStroke} strokeLinejoin="round">
          {card.givens.flatMap((row, r) =>
            row.map((symbol, c) => {
              if (symbol === null) {
                return null;
              }
              const center = sheet.cellCenter(r, c);
              const shape = card.shapes[symbol];
              const ink = sudokuShapeInk(shape, colors);
              return (
                <path
                  key={`${r},${c}`}
                  d={sudokuShapePath(shape, center.x, center.y, shapeSize)}
                  fill={colors ? ink : "none"}
                  stroke={ink}
                />
              );
            }),
          )}
        </g>
      )}
      <g stroke="var(--foreground)" strokeWidth={SUDOKU_SHEET.cellStroke}>
        {sheet.cellLines.map((line) => (
          <line key={`${line.x1},${line.y1}`} x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2} />
        ))}
      </g>
      <g stroke="var(--foreground)" strokeWidth={SUDOKU_SHEET.blockStroke}>
        {sheet.blockLines.map((line) => (
          <line key={`${line.x1},${line.y1}`} x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2} />
        ))}
      </g>
      <rect
        x={grid.x}
        y={grid.y}
        width={grid.width}
        height={grid.height}
        fill="none"
        stroke="var(--foreground)"
        strokeWidth={SUDOKU_SHEET.frameStroke}
        strokeLinejoin="miter"
      />
      {shapeList.panel !== null && shapeList.label !== null ? (
        <g data-shape-list="">
          <rect
            x={shapeList.panel.x}
            y={shapeList.panel.y}
            width={shapeList.panel.width}
            height={shapeList.panel.height}
            rx={SUDOKU_SHEET.shapeListRadius}
            fill="none"
            stroke="var(--foreground)"
            strokeWidth={SUDOKU_SHEET.shapeListStroke}
          />
          <text
            x={shapeList.label.x}
            y={shapeList.label.y}
            fill="var(--foreground)"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
            fontSize={shapeList.label.size}
          >
            {t(language, "sheet.sudoku.use")}
          </text>
          {shapeList.items.map((item) => {
            const ink = sudokuShapeInk(item.id, colors);
            return (
              <path
                key={item.id}
                d={sudokuShapePath(item.id, item.drawing.x, item.drawing.y, item.drawing.size)}
                fill={colors ? ink : "none"}
                stroke={ink}
                strokeWidth={SUDOKU_SHEET.shapeStroke}
                strokeLinejoin="round"
              />
            );
          })}
        </g>
      ) : null}
    </svg>
  );
}
