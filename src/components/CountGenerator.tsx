import { useEffect, useState } from "react";
import { CardPage } from "@/components/CardPage";
import { CharacterChoiceControl } from "@/components/CharacterChoiceControl";
import { CountAnswerChoice } from "@/components/CountAnswerChoice";
import { CountPlay } from "@/components/CountPlay";
import { CountSheet } from "@/components/CountSheet";
import { LevelChoice } from "@/components/LevelChoice";
import { SettingToggle } from "@/components/SettingToggle";
import { useCardPage } from "@/hooks/useCardPage";
import { useCardSettings } from "@/hooks/useCardSettings";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/i18n/t";
import type { CountSettings } from "@/lib/card-settings";
import type { CountCard } from "@/lib/count/card";
import { countEngine, countSpec } from "@/lib/count/engine";
import { COUNT_LEVELS, countLevelById, type CountAnswerMode, type CountLevelId } from "@/lib/count/levels";
import { levelLabel, levelOption, levelOptions } from "@/lib/level-text";
import {
  applySettings,
  failureReason,
  generateSheet,
  markPrinted,
  sheetView,
  type SheetState,
} from "@/lib/sheet-state";
import { cardDrawingById } from "@/lib/drawings/catalog";
import { grayImage } from "@/lib/drawings/gray";

/**
 * The "Policz" card page: Generuj, the character, level, "Odpowiedź" (row levels only) and Kolory controls, the card,
 * Drukuj, and the shared profile corner. Only the level lays out a new card; "Odpowiedź" and the colors keep the same
 * pictures in the same places, so they are only remembered. The card has no "Pokaż rozwiązanie": the parent counts.
 * "Rozwiąż na ekranie" opens the card on the page as a game, with the same "Odpowiedź" and colors.
 */
export default function CountGenerator() {
  const language = useLanguage();
  const { visit, bar, favorite } = useCardPage();
  const { profiles, activeId, ask, waitingForChild } = visit;
  const [levelOpen, setLevelOpen] = useState(false);
  const [answerOpen, setAnswerOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [sheet, setSheet] = useState<SheetState<CountCard>>({ kind: "idle", failure: null });
  const memory = useCardSettings("policz", visit, handleProfileSwitch);
  const { level: levelId, answerMode, colors } = memory.settings;
  const view = sheetView(sheet, countSpec.contentKey(memory.settings));

  // A drawing may be an image (the colored one and its gray copy, which the Kolory switch swaps), so both are loaded
  // ahead of Drukuj and of the game view for the drawings of the card on the sheet.
  const shownCard = view.verified?.card;
  useEffect(() => {
    for (const { pictureId } of shownCard?.groups ?? []) {
      const raster = cardDrawingById(pictureId)?.raster;
      if (raster !== undefined) {
        new Image().src = raster.image;
        new Image().src = grayImage(raster);
      }
    }
  }, [shownCard]);

  function handleGenerate(): void {
    setSheet(generateSheet(sheet, countEngine, memory.settings, Math.random));
  }

  function handleLevelSelect(id: CountLevelId): void {
    const next = memory.remember({ level: id });
    if (!waitingForChild) {
      setSheet(applySettings(sheet, countEngine, next, Math.random));
    }
  }

  function handleAnswerSelect(value: CountAnswerMode): void {
    // The content key has no "Odpowiedź" and no colors: the card stays, remembering is all there is to do.
    memory.remember({ answerMode: value });
  }

  function handleColorsChange(value: boolean): void {
    memory.remember({ colors: value });
  }

  function handleProfileSwitch(next: CountSettings): void {
    setSheet(applySettings(sheet, countEngine, next, Math.random));
  }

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
  const levelControl = (
    <LevelChoice
      level={levelOption(language, countLevelById(levelId))}
      levels={levelOptions(language, COUNT_LEVELS)}
      open={levelOpen}
      onOpenChange={setLevelOpen}
      onSelect={handleLevelSelect}
      disabled={waitingForChild}
    />
  );
  const answerControl = countLevelById(levelId).mixed ? null : (
    <CountAnswerChoice
      answerMode={answerMode}
      open={answerOpen}
      onOpenChange={setAnswerOpen}
      onSelect={handleAnswerSelect}
      disabled={waitingForChild}
    />
  );
  const colorsControl = (
    <SettingToggle label={t(language, "bar.colors")} checked={colors} onCheckedChange={handleColorsChange} />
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
                levelLabel: levelLabel(language, countLevelById(levelId).name),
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
        controls={
          <>
            {characterControl}
            {levelControl}
            {answerControl}
            {colorsControl}
          </>
        }
        sheet={
          <>
            {view.verified !== null ? (
              <CountSheet
                card={view.verified.card}
                cardKey={view.verified.key}
                answerMode={answerMode}
                colors={colors}
                characterId={bar.character}
                characterSrc={bar.characterSrc}
              />
            ) : null}
          </>
        }
      />
      {playing ? (
        <CountPlay
          card={view.kind === "showing" && view.verified !== null ? view.verified.card : null}
          answerMode={answerMode}
          colors={colors}
          characterSrc={bar.characterSrc}
          onNewCard={handleGenerate}
          onClose={() => {
            setPlaying(false);
          }}
        />
      ) : null}
    </>
  );
}
