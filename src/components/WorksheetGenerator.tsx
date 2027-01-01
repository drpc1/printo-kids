import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { CardPage } from "@/components/CardPage";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { CharacterChoiceControl } from "@/components/CharacterChoiceControl";
import { LevelChoiceRows } from "@/components/LevelChoiceRows";
import { MazeShapeChoice } from "@/components/MazeShapeChoice";
import { ShapedMazeSheet } from "@/components/ShapedMazeSheet";
import { useCardSettings } from "@/hooks/useCardSettings";
import { useChildProfileVisit, type ProfileBar } from "@/hooks/useChildProfileVisit";
import { useFavoriteCharacter } from "@/hooks/useFavoriteCharacter";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/i18n/t";
import type { LabiryntSettings } from "@/lib/card-settings";
import { cardTitle } from "@/lib/cards";
import { levelBarLabel, levelLabel } from "@/lib/level-text";
import { mazeEngine, mazeSpec } from "@/lib/maze/engine";
import type { Maze } from "@/lib/maze/generate";
import { levelById, type Level, type LevelId } from "@/lib/maze/levels";
import { isShapedMaze, type MazeCard } from "@/lib/maze/shaped";
import type { MazeShapeId } from "@/lib/maze/shapes";
import { MAZE_SHEET } from "@/lib/maze/sheet";
import {
  characterContentLeft,
  characterName,
  characterRow,
  characterSheetSrc,
  OWN_IMAGE_ID,
  type SheetCharacterId,
} from "@/lib/sheet/character";
import { layoutSheet } from "@/lib/sheet/layout";
import { readOwnImage, recordBarCharacter } from "@/lib/sheet/own-image-store";
import {
  applySettings,
  failureReason,
  generateSheet,
  markPrinted,
  sheetView,
  type SheetState,
} from "@/lib/sheet-state";
import { collectWalls } from "@/lib/sheet/walls";
import { cn } from "@/lib/utils";

export default function WorksheetGenerator() {
  const language = useLanguage();
  const visit = useChildProfileVisit({ onApply: applyProfileBar });
  const { profiles, activeId, ask, waitingForChild, visitStart } = visit;
  const memory = useCardSettings("labirynt", visit, handleProfileSwitch);
  const level = memory.settings.level;
  const [character, setCharacter] = useState(visitStart.character);
  const [ownImageHref, setOwnImageHref] = useState(visitStart.ownImageHref ?? null);
  const favorite = useFavoriteCharacter(visit, { character, ownImageHref });
  const [sheet, setSheet] = useState<SheetState<MazeCard>>({ kind: "idle", failure: null });
  const [choiceOpen, setChoiceOpen] = useState(false);
  const [levelOpen, setLevelOpen] = useState(false);
  const [shapeOpen, setShapeOpen] = useState(false);
  const catalogChoice = characterRow(character === OWN_IMAGE_ID ? "none" : character);
  const barLabel = characterName(language, character);
  const barThumb = character === OWN_IMAGE_ID ? ownImageHref : catalogChoice.src;

  function handleGenerate(): void {
    setSheet(generateSheet(sheet, mazeEngine, memory.settings, Math.random));
  }

  function handleProfileSwitch(next: LabiryntSettings): void {
    setSheet(applySettings(sheet, mazeEngine, next, Math.random));
  }

  function handleCharacterSelect(id: SheetCharacterId): void {
    if (id === OWN_IMAGE_ID) {
      const href = readOwnImage(localStorage);
      if (href === null) {
        return;
      }
      setOwnImageHref(href);
    } else {
      setOwnImageHref(null);
    }
    setCharacter(id);
    recordBarCharacter(localStorage, activeId, id);
  }

  function handleOwnImage(href: string): void {
    setCharacter(OWN_IMAGE_ID);
    setOwnImageHref(href);
    recordBarCharacter(localStorage, activeId, OWN_IMAGE_ID);
  }

  function handleLevelSelect(id: LevelId): void {
    setSheet(applySettings(sheet, mazeEngine, memory.remember({ level: id }), Math.random));
  }

  function handleShapeSelect(id: MazeShapeId): void {
    setSheet(applySettings(sheet, mazeEngine, memory.remember({ shape: id }), Math.random));
  }

  function applyProfileBar(bar: ProfileBar): void {
    setCharacter(bar.character);
    if (bar.ownImageHref !== undefined) {
      setOwnImageHref(bar.character === OWN_IMAGE_ID ? bar.ownImageHref : null);
    } else if (bar.character !== OWN_IMAGE_ID) {
      setOwnImageHref(null);
    }
  }

  const sheetLevel = levelById(level);
  const view = sheetView(sheet, mazeSpec.contentKey(memory.settings));
  const card = view.verified?.card ?? null;
  const levelControl = (
    <LevelChoiceControl
      level={sheetLevel}
      shape={memory.settings.shape}
      open={levelOpen}
      onOpenChange={setLevelOpen}
      onSelect={handleLevelSelect}
    />
  );
  return (
    <CardPage
      profiles={profiles}
      activeId={activeId}
      ask={ask}
      waitingForChild={waitingForChild}
      barCharacter={character}
      corner={memory.corner}
      note={memory.note ?? favorite.note}
      sheetShown={view.kind !== "idle"}
      generateFailed={view.failure !== null}
      failedText={
        view.failure === null
          ? undefined
          : failureReason(language, view.failure, { levelLabel: levelLabel(language, sheetLevel.name) })
      }
      onGenerate={handleGenerate}
      printDisabled={view.kind !== "showing"}
      printedBefore={view.printed}
      onRegenerate={handleGenerate}
      onPrinted={() => {
        setSheet(markPrinted);
      }}
      controls={
        <>
          <CharacterChoiceControl
            character={character}
            label={barLabel}
            thumbSrc={barThumb}
            choiceOpen={choiceOpen}
            onOpenChange={setChoiceOpen}
            onSelect={handleCharacterSelect}
            onCopied={handleOwnImage}
            favorite={favorite.offer}
          />
          {levelControl}
          <MazeShapeChoice
            levelId={level}
            shapeId={memory.settings.shape}
            open={shapeOpen}
            onOpenChange={setShapeOpen}
            onSelect={handleShapeSelect}
          />
        </>
      }
      sheet={
        card === null ? null : isShapedMaze(card) ? (
          <ShapedMazeSheet maze={card} characterId={character} ownImageHref={ownImageHref} />
        ) : (
          <MazeSheet maze={card} characterId={character} level={sheetLevel} ownImageHref={ownImageHref} />
        )
      }
    />
  );
}

function LevelChoiceControl({
  level,
  shape,
  open,
  onOpenChange,
  onSelect,
}: {
  level: Level;
  shape: MazeShapeId;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (id: LevelId) => void;
}) {
  const language = useLanguage();
  const value = levelBarLabel(language, level.name);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          aria-label={t(language, "bar.choiceName", { label: t(language, "bar.level"), value })}
          className={cn("text-muted-foreground hover:text-foreground h-auto gap-1.5 px-2 py-1 text-base font-normal")}
        >
          <span>{t(language, "bar.choiceLabel", { label: t(language, "bar.level") })}</span>
          {value}
          <ChevronDown className={cn("size-4")} aria-hidden />
        </Button>
      </DialogTrigger>
      <DialogContent className={cn("max-h-[calc(100dvh-2rem)] print:hidden")} closeLabel={t(language, "dialog.close")}>
        <DialogTitle className={cn("sr-only")}>{t(language, "bar.chooseLevel")}</DialogTitle>
        <LevelChoiceRows
          selected={level.id}
          shape={shape}
          onSelect={(id) => {
            onSelect(id);
            onOpenChange(false);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}

function MazeSheet({
  maze,
  characterId,
  level,
  ownImageHref,
}: {
  maze: Maze;
  characterId: SheetCharacterId;
  level: Level;
  ownImageHref: string | null;
}) {
  const language = useLanguage();
  const characterSrc = characterId === OWN_IMAGE_ID ? ownImageHref : characterSheetSrc(characterId);
  const sheet = layoutSheet({
    pageWidth: MAZE_SHEET.pageWidth,
    pageHeight: MAZE_SHEET.pageHeight,
    inset: MAZE_SHEET.inset,
    columns: maze.width,
    rows: maze.height,
    entranceColumn: maze.entrance.col,
    exitColumn: maze.exit.col,
    markSize: MAZE_SHEET.markSize,
    characterSelected: level.showCharacter && characterSrc !== null,
    levelShowsCharacter: level.showCharacter,
    labelHeight: MAZE_SHEET.labelSize,
    startText: t(language, "sheet.label.start"),
    finishText: t(language, "sheet.label.finish"),
  });
  const cellSize = sheet.maze.width / maze.width;
  const walls = collectWalls(maze, sheet.maze.x, sheet.maze.y, cellSize);
  const mark = sheet.mark;
  const start = sheet.start;
  // The 30 mm box is already on the maze edge. Catalog files keep empty pixels on the left,
  // so a pinned mark shifts by that margin and the drawing starts on the wall.
  const contentLeft = mark !== null && mark.x === sheet.maze.x ? characterContentLeft(characterId) : 0;

  return (
    <svg
      viewBox={`0 0 ${sheet.page.width} ${sheet.page.height}`}
      className={cn(
        "aspect-[210/297] h-auto w-full ring-1 ring-[var(--foreground)] print:block print:h-[297mm] print:max-h-[297mm] print:w-[210mm] print:overflow-hidden print:ring-0",
      )}
      role="img"
      aria-label={cardTitle(language, "labirynt")}
    >
      <rect width={sheet.page.width} height={sheet.page.height} fill="var(--card)" />
      {mark !== null && characterSrc !== null ? (
        <image
          href={characterSrc}
          x={mark.x - contentLeft * mark.width}
          y={mark.y}
          width={mark.width}
          height={mark.height}
          preserveAspectRatio="xMidYMid meet"
        />
      ) : start !== null ? (
        <text
          x={start.x}
          y={start.y}
          fill="var(--foreground)"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
          fontSize={MAZE_SHEET.labelSize}
          textAnchor={start.textAnchor}
          dominantBaseline="middle"
        >
          {start.text}
        </text>
      ) : null}
      <text
        x={sheet.meta.x}
        y={sheet.meta.y}
        fill="var(--foreground)"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
        fontSize={MAZE_SHEET.labelSize}
        textAnchor={sheet.meta.textAnchor}
        dominantBaseline="middle"
      >
        {sheet.meta.text}
      </text>
      <g fill="none" stroke="var(--foreground)" strokeLinecap="square" strokeLinejoin="miter" strokeWidth={0.65}>
        {walls.map((wall) => (
          <line key={wall.id} x1={wall.x1} y1={wall.y1} x2={wall.x2} y2={wall.y2} />
        ))}
      </g>
    </svg>
  );
}
