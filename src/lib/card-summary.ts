import type { LanguageId } from "../i18n/languages.ts";
import { localizedPath } from "../i18n/paths.ts";
import { t } from "../i18n/t.ts";
import { cardSettingsOf, type CardSettingsId, type CardSettingsMap } from "./card-settings.ts";
import { cardTitle, cardsInCatalogOrder } from "./cards.ts";
import type { ChildProfile } from "./child-profiles.ts";
import { clockLevelById, clockModeById } from "./clock/levels.ts";
import { codingLevelById, codingModeById } from "./coding/levels.ts";
import { copyDrawingLevelById } from "./copy-drawing/levels.ts";
import { countAnswerModeById, countLevelById } from "./count/levels.ts";
import { dictationLevelById } from "./dictation/levels.ts";
import { levelLabel, type LevelName } from "./level-text.ts";
import { mathCrosswordLevelById } from "./math-crossword/levels.ts";
import { levelById } from "./maze/levels.ts";
import { DEFAULT_MAZE_SHAPE_ID, effectiveMazeShape, mazeShapesOf } from "./maze/shapes.ts";
import { defaultMoneyCurrency, moneyCurrencyById, type MoneyCurrencyId } from "./money/currencies.ts";
import { moneyLevelById } from "./money/levels.ts";
import { nonogramSizeById } from "./nonogram/sizes.ts";
import { numberMazeLevelById } from "./number-maze/levels.ts";
import { shadowsLevelById } from "./shadows/levels.ts";
import { shopLevelById } from "./shop/levels.ts";
import { sizeOrderLevelById } from "./size-order/levels.ts";
import { oddOneOutLevelById } from "./odd-one-out/levels.ts";
import { patternLinesHasGuides, patternLinesLevelById } from "./pattern-lines/levels.ts";
import { sequenceLevelById } from "./sequence/levels.ts";
import { SUDOKU_LEVELS, SUDOKU_SIZES, sudokuHasLevels, sudokuHasSymbolChoice } from "./sudoku/levels.ts";
import { symmetryLevelById } from "./symmetry/levels.ts";
import { objectCategoryName, visibleCategoryOn, type ObjectCategoryChoiceId } from "./symmetry/templates.ts";

/** What the profile window and the catalog show about one card of a profile. */
export interface CardSummary {
  id: string;
  title: string;
  href: string;
  /** The profile has chosen something on this card's bar. The maze always counts: a profile starts at the default level. */
  used: boolean;
  /** Level text for the catalog thumbnail; null while the card is not used. */
  badge: string | null;
  /** Everything the profile remembers for the card, for the profile window. */
  detail: string;
}

/**
 * Every card of a profile, in catalog order. With `today` a remembered category outside its window reads as
 * "Wszystkie", as on the bar; without it the remembered one is shown. The links lead to the card in `language`.
 */
export function cardSummaries(language: LanguageId, profile: ChildProfile, today?: Date): CardSummary[] {
  return cardsInCatalogOrder(language).map((kind) => {
    const href = localizedPath(language, kind.href);
    const title = cardTitle(language, kind.id);
    const parts = summaryParts(language, kind.id, profile, today);
    if (parts === null) {
      return { id: kind.id, title, href, used: false, badge: null, detail: t(language, "summary.default") };
    }
    return {
      id: kind.id,
      title,
      href,
      used: true,
      badge: parts.badge,
      detail: [parts.level, ...parts.extras].join(" · "),
    };
  });
}

interface SummaryParts {
  badge: string;
  level: string;
  extras: string[];
}

function summaryParts(language: LanguageId, cardId: string, profile: ChildProfile, today?: Date): SummaryParts | null {
  const cards: CardSettingsMap = profile.cards ?? {};
  switch (cardId as CardSettingsId) {
    case "labirynt": {
      const settings = cardSettingsOf(language, cards, "labirynt");
      const level = levelById(settings.level);
      // The shape the card is really drawn in; the squares, the default, are not named.
      const shapeId = effectiveMazeShape(settings.level, settings.shape);
      const shape = mazeShapesOf(settings.level).find((offered) => offered.id === shapeId);
      return {
        badge: badgeOf(language, level),
        level: levelLabel(language, level.name),
        extras: shape === undefined || shape.id === DEFAULT_MAZE_SHAPE_ID ? [] : [t(language, shape.labelKey)],
      };
    }
    case "symetria": {
      const settings = cards.symetria;
      if (settings === undefined) {
        return null;
      }
      const level = symmetryLevelById(settings.level);
      return {
        badge: badgeOf(language, level),
        level: levelLabel(language, level.name),
        extras: [...colorsExtra(language, settings.colors), categoryLabel(language, settings.category, today)],
      };
    }
    case "sekwencje": {
      const settings = cards.sekwencje;
      if (settings === undefined) {
        return null;
      }
      const level = sequenceLevelById(settings.level);
      return {
        badge: badgeOf(language, level),
        level: levelLabel(language, level.name),
        extras: colorsExtra(language, settings.colors),
      };
    }
    case "sudoku":
      return sudokuParts(language, cards.sudoku);
    case "nonogram": {
      const settings = cards.nonogram;
      if (settings === undefined) {
        return null;
      }
      const level = nonogramSizeById(settings.level);
      return {
        badge: badgeOf(language, level),
        level: levelLabel(language, level.name),
        extras: [categoryLabel(language, settings.category, today)],
      };
    }
    case "dyktando": {
      const settings = cards.dyktando;
      if (settings === undefined) {
        return null;
      }
      const level = dictationLevelById(settings.level);
      return {
        badge: badgeOf(language, level),
        level: levelLabel(language, level.name),
        extras: [categoryLabel(language, settings.category, today)],
      };
    }
    case "pieniadze": {
      if (cards.pieniadze === undefined) {
        return null;
      }
      const settings = cardSettingsOf(language, cards, "pieniadze");
      const level = moneyLevelById(settings.level, settings.currency);
      return {
        badge: badgeOf(language, level),
        level: levelLabel(language, level.name),
        extras: [...currencyExtra(language, settings.currency), ...colorsExtra(language, settings.colors)],
      };
    }
    case "sklepik": {
      if (cards.sklepik === undefined) {
        return null;
      }
      const settings = cardSettingsOf(language, cards, "sklepik");
      const level = shopLevelById(settings.level);
      return {
        badge: badgeOf(language, level),
        level: levelLabel(language, level.name),
        extras: [...currencyExtra(language, settings.currency), ...colorsExtra(language, settings.colors)],
      };
    }
    case "niepasuje": {
      const settings = cards.niepasuje;
      if (settings === undefined) {
        return null;
      }
      const level = oddOneOutLevelById(settings.level);
      return {
        badge: badgeOf(language, level),
        level: levelLabel(language, level.name),
        extras: colorsExtra(language, settings.colors),
      };
    }
    case "kopiuj": {
      const settings = cards.kopiuj;
      if (settings === undefined) {
        return null;
      }
      const level = copyDrawingLevelById(settings.level);
      return {
        badge: badgeOf(language, level),
        level: levelLabel(language, level.name),
        extras: [...colorsExtra(language, settings.colors), categoryLabel(language, settings.category, today)],
      };
    }
    case "szlaczki": {
      const settings = cards.szlaczki;
      if (settings === undefined) {
        return null;
      }
      const level = patternLinesLevelById(settings.level);
      const noLines = patternLinesHasGuides(settings.level) && !settings.lines;
      return {
        badge: badgeOf(language, level),
        level: levelLabel(language, level.name),
        extras: noLines ? [t(language, "summary.noLines")] : [],
      };
    }
    case "krzyzowka": {
      const settings = cards.krzyzowka;
      if (settings === undefined) {
        return null;
      }
      const level = mathCrosswordLevelById(settings.level);
      return { badge: badgeOf(language, level), level: levelLabel(language, level.name), extras: [] };
    }
    case "zegar": {
      const settings = cards.zegar;
      if (settings === undefined) {
        return null;
      }
      const level = clockLevelById(settings.level);
      // The mode is always shown, also the default one; "24 h" only when it is on.
      const mode = clockModeById(settings.mode);
      return {
        badge: badgeOf(language, level),
        level: levelLabel(language, level.name),
        extras: [t(language, mode.labelKey), ...(settings.h24 ? [t(language, "bar.h24")] : [])],
      };
    }
    case "kodowanie": {
      const settings = cards.kodowanie;
      if (settings === undefined) {
        return null;
      }
      const level = codingLevelById(settings.level);
      // The mode is always shown, also the default one.
      return {
        badge: badgeOf(language, level),
        level: levelLabel(language, level.name),
        extras: [t(language, codingModeById(settings.mode).labelKey)],
      };
    }
    case "odnajmniejszego": {
      const settings = cards.odnajmniejszego;
      if (settings === undefined) {
        return null;
      }
      const level = sizeOrderLevelById(settings.level);
      return {
        badge: badgeOf(language, level),
        level: levelLabel(language, level.name),
        extras: colorsExtra(language, settings.colors),
      };
    }
    case "liczby": {
      const settings = cards.liczby;
      if (settings === undefined) {
        return null;
      }
      const level = numberMazeLevelById(settings.level);
      return { badge: badgeOf(language, level), level: levelLabel(language, level.name), extras: [] };
    }
    case "cienie": {
      const settings = cards.cienie;
      if (settings === undefined) {
        return null;
      }
      const level = shadowsLevelById(settings.level);
      return { badge: badgeOf(language, level), level: levelLabel(language, level.name), extras: [] };
    }
    case "policz": {
      const settings = cards.policz;
      if (settings === undefined) {
        return null;
      }
      const level = countLevelById(settings.level);
      // "Odpowiedź" is listed only where the child has the choice (the row levels), also the default one.
      const answer = level.mixed ? [] : [t(language, countAnswerModeById(settings.answerMode).labelKey)];
      return {
        badge: badgeOf(language, level),
        level: levelLabel(language, level.name),
        extras: [...answer, ...colorsExtra(language, settings.colors)],
      };
    }
    default:
      return null;
  }
}

function sudokuParts(language: LanguageId, settings: CardSettingsMap["sudoku"]): SummaryParts | null {
  if (settings === undefined) {
    return null;
  }
  const size =
    SUDOKU_SIZES.find((candidate) => candidate.id === settings.size)?.label ?? `${settings.size}×${settings.size}`;
  const option = SUDOKU_LEVELS.find((candidate) => candidate.id === settings.level);
  const level = option === undefined ? settings.level : levelLabel(language, option.name);
  const head = sudokuHasLevels(settings.size) ? `${size} · ${level}` : size;
  const symbolsKey = settings.symbols === "digits" ? "summary.digits" : "summary.shapes";
  const symbols = sudokuHasSymbolChoice(settings.size) ? [t(language, symbolsKey)] : [];
  const colors = colorsExtra(language, settings.symbols === "shapes" && settings.colors);
  return { badge: head, level: head, extras: [...symbols, ...colors] };
}

/** The default currency of the page's language goes without a sign. */
function currencyExtra(language: LanguageId, currency: MoneyCurrencyId): string[] {
  return currency === defaultMoneyCurrency(language) ? [] : [moneyCurrencyById(currency).symbol];
}

function colorsExtra(language: LanguageId, colors: boolean): string[] {
  return colors ? [t(language, "summary.colors")] : [];
}

/** "poz. 4" for a numbered level, the level's own name ("średni") for a named one. */
function badgeOf(language: LanguageId, { name }: { name: LevelName }): string {
  return typeof name === "number" ? t(language, "summary.numberedBadge", { level: name }) : levelLabel(language, name);
}

function categoryLabel(language: LanguageId, category: ObjectCategoryChoiceId, today?: Date): string {
  return objectCategoryName(language, today === undefined ? category : visibleCategoryOn(category, today));
}

/** The cards the profile has chosen something on, and the rest, both in catalog order. */
export function splitCardSummaries(summaries: CardSummary[]): { used: CardSummary[]; defaults: CardSummary[] } {
  return {
    used: summaries.filter((summary) => summary.used),
    defaults: summaries.filter((summary) => !summary.used),
  };
}

/**
 * The profile window's two groups. The maze counts as chosen only once the profile has stored its level (a new profile
 * just starts at the default), so a fresh profile has no rows yet, like every other card.
 */
export function profileCardGroups(
  language: LanguageId,
  profile: ChildProfile,
  today?: Date,
): { used: CardSummary[]; defaults: CardSummary[] } {
  const mazeChosen = profile.cards?.labirynt !== undefined;
  return splitCardSummaries(
    cardSummaries(language, profile, today).map((summary) =>
      summary.id === "labirynt" && !mazeChosen
        ? { ...summary, used: false, badge: null, detail: t(language, "summary.default") }
        : summary,
    ),
  );
}
