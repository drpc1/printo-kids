import { useEffect, useState } from "react";
import { CardPage } from "@/components/CardPage";
import { CharacterChoiceControl } from "@/components/CharacterChoiceControl";
import { LevelChoice } from "@/components/LevelChoice";
import { SettingToggle } from "@/components/SettingToggle";
import { ShopPlay } from "@/components/ShopPlay";
import { ShopSheet } from "@/components/ShopSheet";
import { SudokuChoice } from "@/components/SudokuChoice";
import { useCardPage } from "@/hooks/useCardPage";
import { useCardSettings } from "@/hooks/useCardSettings";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/i18n/t";
import { grayImage } from "@/lib/drawings/gray";
import type { CardSettingsOf } from "@/lib/card-settings";
import { levelLabel, levelOption, levelOptions } from "@/lib/level-text";
import { moneyImagePaths } from "@/lib/money/colors";
import { moneyCurrenciesOf, type MoneyCurrencyId } from "@/lib/money/currencies";
import {
  applySettings,
  failureReason,
  generateSheet,
  markPrinted,
  sheetView,
  type SheetState,
} from "@/lib/sheet-state";
import { shopEngine, shopSpec } from "@/lib/shop/engine";
import { SHOP_LEVELS, shopLevelById, type ShopLevelId } from "@/lib/shop/levels";
import { shopDrawingById } from "@/lib/shop/pictures";
import type { ShopCard } from "@/lib/shop/types";

/**
 * The "Sklepik" card page: the character, the currency, the level and "Kolory", then the card. Level and currency lay
 * out a new card (remembered at once, drawn right away when one is shown); colors only change how the same card is
 * drawn. The currency is this card's own: choosing it does not change the one of "Kto ma więcej".
 * "Rozwiąż na ekranie" opens the game view over the page with the card shown.
 */
export default function ShopGenerator() {
  const language = useLanguage();
  const { visit, bar, favorite } = useCardPage();
  const { profiles, activeId, ask, waitingForChild } = visit;
  const [levelOpen, setLevelOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [sheet, setSheet] = useState<SheetState<ShopCard>>({ kind: "idle", failure: null });
  const memory = useCardSettings("sklepik", visit, handleProfileSwitch);
  const { level: levelId, currency, colors } = memory.settings;
  const view = sheetView(sheet, shopSpec.contentKey(memory.settings));
  const shownCard = view.verified?.card ?? null;

  // The pictures of the goods are fetched when a card is drawn, both versions, so Drukuj never waits for them.
  useEffect(() => {
    for (const { pictureId } of shownCard?.goods ?? []) {
      const raster = shopDrawingById(pictureId)?.raster;
      if (raster !== undefined) {
        new Image().src = raster.image;
        new Image().src = grayImage(raster);
      }
    }
  }, [shownCard]);

  // Colored money is loaded as soon as colors are on, also before the first card.
  useEffect(() => {
    if (colors) {
      for (const path of moneyImagePaths(currency)) {
        new Image().src = path;
      }
    }
  }, [colors, currency]);

  function handleGenerate(): void {
    setSheet(generateSheet(sheet, shopEngine, memory.settings, Math.random));
  }

  function handleLevelSelect(id: ShopLevelId): void {
    const next = memory.remember({ level: id });
    if (!waitingForChild) {
      setSheet(applySettings(sheet, shopEngine, next, Math.random));
    }
  }

  // The currency changes the prices and the nominals, so like a level change it draws a new card when one is shown.
  function handleCurrencySelect(id: MoneyCurrencyId): void {
    const next = memory.remember({ currency: id });
    if (!waitingForChild) {
      setSheet(applySettings(sheet, shopEngine, next, Math.random));
    }
  }

  function handleProfileSwitch(next: CardSettingsOf<"sklepik">): void {
    setSheet(applySettings(sheet, shopEngine, next, Math.random));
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
      level={levelOption(language, shopLevelById(levelId))}
      levels={levelOptions(language, SHOP_LEVELS)}
      open={levelOpen}
      onOpenChange={setLevelOpen}
      onSelect={handleLevelSelect}
      disabled={waitingForChild}
    />
  );

  const currencyControl = (
    <SudokuChoice
      label={t(language, "bar.currency")}
      dialogTitle={t(language, "bar.currency")}
      options={moneyCurrenciesOf(language).map((option) => ({
        id: option.id,
        label: t(language, option.labelKey),
        barLabel: option.barLabel,
        description: t(language, option.descriptionKey),
      }))}
      value={currency}
      open={currencyOpen}
      onOpenChange={setCurrencyOpen}
      onSelect={handleCurrencySelect}
      disabled={waitingForChild}
    />
  );

  const colorsControl = (
    <SettingToggle
      label={t(language, "bar.colors")}
      checked={colors}
      onCheckedChange={(next) => {
        memory.remember({ colors: next });
      }}
    />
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
                levelLabel: levelLabel(language, shopLevelById(levelId).name),
              })
        }
        onGenerate={handleGenerate}
        printDisabled={view.kind !== "showing"}
        printedBefore={view.printed}
        onRegenerate={handleGenerate}
        onPlay={() => {
          setPlaying(true);
        }}
        playDisabled={view.kind !== "showing" || waitingForChild}
        onPrinted={() => {
          setSheet(markPrinted);
        }}
        controls={
          <>
            {characterControl}
            {currencyControl}
            {levelControl}
            {colorsControl}
          </>
        }
        sheet={
          <>
            {view.verified !== null ? (
              <ShopSheet
                card={view.verified.card}
                cardKey={view.verified.key}
                characterId={bar.character}
                characterSrc={bar.characterSrc}
                colors={colors}
              />
            ) : null}
          </>
        }
      />
      {playing ? (
        <ShopPlay
          card={view.kind === "showing" && view.verified !== null ? view.verified.card : null}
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
