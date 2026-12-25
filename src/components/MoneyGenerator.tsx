import { useEffect, useState } from "react";
import { CharacterChoiceControl } from "@/components/CharacterChoiceControl";
import { LevelChoice } from "@/components/LevelChoice";
import { SudokuChoice } from "@/components/SudokuChoice";
import { SettingToggle } from "@/components/SettingToggle";
import { PlainInstruction } from "@/components/PlainInstruction";
import { CharacterInstruction } from "@/components/SpeechBand";
import { CardPage } from "@/components/CardPage";
import { MoneyPile } from "@/components/MoneyPile";
import { MoneyPlay } from "@/components/MoneyPlay";
import { useCardPage } from "@/hooks/useCardPage";
import { useCardSettings } from "@/hooks/useCardSettings";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/i18n/t";
import type { MoneySettings } from "@/lib/card-settings";
import { cardTitle } from "@/lib/cards";
import { levelLabel } from "@/lib/level-text";
import { moneyImagePaths } from "@/lib/money/colors";
import { moneyCurrenciesOf, type MoneyCurrencyId } from "@/lib/money/currencies";
import { moneyEngine, moneySpec } from "@/lib/money/engine";
import type { MoneyCard } from "@/lib/money/generate";
import { layoutMoneySheet } from "@/lib/money/layout";
import { moneyLevelById, moneyLevelOption, moneyLevels, type MoneyLevelId } from "@/lib/money/levels";
import { MONEY_SHEET } from "@/lib/money/sheet";
import { moneyPlainInstruction } from "@/lib/sheet/card-instructions";
import { layoutPlainInstruction } from "@/lib/sheet/plain-instruction";
import {
  applySettings,
  failureReason,
  generateSheet,
  markPrinted,
  sheetView,
  type SheetState,
} from "@/lib/sheet-state";
import { cn } from "@/lib/utils";

/**
 * The "Kto ma więcej" card page: Generuj, the character and level buttons, the card, Drukuj, and the shared profile
 * corner. The chosen character stands by the instruction on the card and says it. The level comes from
 * `useCardSettings` (the active profile's, or the device's) and every change is remembered at once; the page never
 * touches the maze's last-used parameters, it only keeps the bar values the profile corner shows. The card is black
 * by default; the Kolory switch draws the pieces as coloured pictures instead (same card, same layout, so it never draws
 * a new one). The card has no answer on it: between the two piles of a row there is an empty square for the child's "<", ">" or "=".
 * The page keeps one `SheetState`: a level change (bar or profile switch) with a card shown draws a new card, a failed
 * draw switches the card off with its reason, and Drukuj on a card that was already printed asks first.
 */
export default function MoneyGenerator() {
  const language = useLanguage();
  const { visit, bar, favorite } = useCardPage();
  const { profiles, activeId, ask, waitingForChild } = visit;
  const [levelOpen, setLevelOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [sheet, setSheet] = useState<SheetState<MoneyCard>>({ kind: "idle", failure: null });
  const memory = useCardSettings("pieniadze", visit, handleProfileSwitch);
  const { level: levelId, currency, colors } = memory.settings;
  const view = sheetView(sheet, moneySpec.contentKey(memory.settings));

  // Load the pictures as soon as colors are on (also on a visit that starts with them on), so Generuj and Drukuj never wait.
  useEffect(() => {
    if (colors) {
      for (const path of moneyImagePaths(currency)) {
        new Image().src = path;
      }
    }
  }, [colors, currency]);

  function handleGenerate(): void {
    setSheet(generateSheet(sheet, moneyEngine, memory.settings, Math.random));
  }

  function handleLevelSelect(id: MoneyLevelId): void {
    const next = memory.remember({ level: id });
    if (!waitingForChild) {
      setSheet(applySettings(sheet, moneyEngine, next, Math.random));
    }
  }

  // The currency changes the nominals, so like a level change it draws a new card when one is shown.
  function handleCurrencySelect(id: MoneyCurrencyId): void {
    const next = memory.remember({ currency: id });
    if (!waitingForChild) {
      setSheet(applySettings(sheet, moneyEngine, next, Math.random));
    }
  }

  function handleProfileSwitch(next: MoneySettings): void {
    setSheet(applySettings(sheet, moneyEngine, next, Math.random));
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
      level={moneyLevelOption(language, moneyLevelById(levelId, currency))}
      levels={moneyLevels(currency).map((level) => moneyLevelOption(language, level))}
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
                levelLabel: levelLabel(language, moneyLevelById(levelId, currency).name),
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
            {currencyControl}
            {levelControl}
            {colorsControl}
          </>
        }
        sheet={
          <>
            {view.verified !== null ? (
              <MoneySheet
                card={view.verified.card}
                characterId={bar.character}
                characterSrc={bar.characterSrc}
                colors={colors}
              />
            ) : null}
          </>
        }
      />
      {playing ? (
        <MoneyPlay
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

function MoneySheet({
  card,
  characterId,
  characterSrc,
  colors,
}: {
  card: MoneyCard;
  characterId: string;
  characterSrc: string | null;
  colors: boolean;
}) {
  const language = useLanguage();
  const sheet = layoutMoneySheet({
    pageWidth: MONEY_SHEET.pageWidth,
    pageHeight: MONEY_SHEET.pageHeight,
    inset: MONEY_SHEET.inset,
    rowCount: card.rows.length,
    bandHeight: MONEY_SHEET.bandHeight,
    bandGap: MONEY_SHEET.bandGap,
    rowGap: MONEY_SHEET.rowGap,
    signSize: MONEY_SHEET.signSize,
    signGap: MONEY_SHEET.signGap,
    pilePadding: MONEY_SHEET.pilePadding,
  });
  // The band keeps its height without a character; the plain lines stand centred in it.
  const plain = layoutPlainInstruction(moneyPlainInstruction(language));

  return (
    <svg
      viewBox={`0 0 ${sheet.page.width} ${sheet.page.height}`}
      className={cn(
        "aspect-[210/297] h-auto w-full ring-1 ring-[var(--foreground)] print:block print:h-[297mm] print:max-h-[297mm] print:w-[210mm] print:overflow-hidden print:ring-0",
      )}
      style={{ printColorAdjust: "exact", WebkitPrintColorAdjust: "exact" }}
      role="img"
      aria-label={cardTitle(language, "pieniadze")}
      data-card-key={card.key}
    >
      <rect width={sheet.page.width} height={sheet.page.height} fill="var(--card)" />
      {characterSrc !== null ? (
        <CharacterInstruction
          pageWidth={sheet.page.width}
          inset={MONEY_SHEET.inset}
          top={sheet.band.y}
          characterId={characterId}
          characterSrc={characterSrc}
          text={t(language, MONEY_SHEET.instructionKey)}
        />
      ) : (
        <PlainInstruction
          layout={plain}
          centerX={sheet.page.width / 2}
          top={sheet.band.y + (sheet.band.height - plain.height) / 2}
        />
      )}
      {card.rows.map((row, index) => {
        const rowLayout = sheet.rows[index];
        return (
          <g key={index}>
            <MoneyPile values={row.left} area={rowLayout.left} colors={colors} currency={card.currency} />
            <MoneyPile values={row.right} area={rowLayout.right} colors={colors} currency={card.currency} />
            <rect
              data-sign
              x={rowLayout.sign.x}
              y={rowLayout.sign.y}
              width={rowLayout.sign.size}
              height={rowLayout.sign.size}
              rx={2}
              fill="none"
              stroke="var(--foreground)"
              strokeWidth={MONEY_SHEET.signStroke}
            />
          </g>
        );
      })}
    </svg>
  );
}
