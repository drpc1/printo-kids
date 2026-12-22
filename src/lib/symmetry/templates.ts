import { BOZE_NARODZENIE } from "./objects/boze-narodzenie.ts";
import { BUDOWLE } from "./objects/budowle.ts";
import { JEDZENIE } from "./objects/jedzenie.ts";
import { KOSMOS } from "./objects/kosmos.ts";
import { KSZTALTY } from "./objects/ksztalty.ts";
import { LATO } from "./objects/lato.ts";
import { PRZYRODA } from "./objects/przyroda.ts";
import { WIOSNA } from "./objects/wiosna.ts";
import { ZIMA } from "./objects/zima.ts";
import { ZWIERZETA } from "./objects/zwierzeta.ts";
import { languageTag, type LanguageId } from "../../i18n/languages.ts";
import { t } from "../../i18n/t.ts";
import { inWindow } from "../date-window.ts";
import type { SymmetryLevelId } from "./levels.ts";
import { OBJECT_CATEGORIES } from "./template-format.ts";
import type {
  CategoryWindow,
  ObjectCategory,
  ObjectCategoryId,
  SymmetryObjectSizes,
  SymmetryTemplate,
} from "./template-format.ts";

export type ObjectCategoryChoiceId = "wszystkie" | ObjectCategoryId;

export {
  OBJECT_CATEGORIES,
  SYMMETRY_COLORS,
  type ObjectCategoryId,
  type SymmetryCell,
  type SymmetryColor,
  type SymmetryPart,
  type SymmetryTemplate,
} from "./template-format.ts";

/** Rakieta, robot and truskawka stay first, in that order; the other objects follow in the category order of the PRD. */
function byOrder(templates: readonly SymmetryTemplate[]): readonly SymmetryTemplate[] {
  const first = ["rakieta", "robot", "truskawka"];
  return [
    ...first.flatMap((id) => templates.filter((template) => template.id === id)),
    ...templates.filter((template) => !first.includes(template.id)),
  ];
}

const CATALOG: readonly SymmetryObjectSizes[] = [
  ZWIERZETA,
  JEDZENIE,
  PRZYRODA,
  KOSMOS,
  BUDOWLE,
  KSZTALTY,
  BOZE_NARODZENIE,
  ZIMA,
  WIOSNA,
  LATO,
];

/** Drawn as the left half of a 12-column grid: 6 columns, and column 5 touches the axis. Used by 5 and 6 lat. */
const TEMPLATES_6_BY_15 = byOrder(CATALOG.flatMap((sizes) => sizes.half6));

const TEMPLATES_BY_LEVEL: Readonly<Record<SymmetryLevelId, readonly SymmetryTemplate[]>> = {
  lat4: byOrder(CATALOG.flatMap((sizes) => sizes.half4)),
  lat5: TEMPLATES_6_BY_15,
  lat6: TEMPLATES_6_BY_15,
  lat7: byOrder(CATALOG.flatMap((sizes) => sizes.half9)),
};

function windowOf(category: ObjectCategory): CategoryWindow | undefined {
  return category.window;
}

/** Every id the "Kategoria" bar may hold; which of them it shows on a day is `objectCategoryChoicesOn`. */
export const OBJECT_CATEGORY_CHOICE_IDS: readonly ObjectCategoryChoiceId[] = [
  "wszystkie",
  ...OBJECT_CATEGORIES.map((category) => category.id),
];

export interface ObjectCategoryChoice {
  id: ObjectCategoryChoiceId;
  label: string;
}

/**
 * Every choice of the "Kategoria" bar in `language`: all objects first, then the categories with a window, then the
 * always-on ones, alphabetically in that language. The bar itself shows `objectCategoryChoicesOn(language, today)`.
 */
export function objectCategoryChoices(language: LanguageId): readonly ObjectCategoryChoice[] {
  const tag = languageTag(language);
  return [
    { id: "wszystkie", label: t(language, "category.wszystkie") },
    ...OBJECT_CATEGORIES.map((category) => ({
      id: category.id,
      label: t(language, category.labelKey),
      seasonal: windowOf(category) !== undefined,
    }))
      .sort((a, b) => Number(b.seasonal) - Number(a.seasonal) || a.label.localeCompare(b.label, tag))
      .map(({ id, label }) => ({ id, label })),
  ];
}

/** The name of one choice, whether or not the bar shows it today. */
export function objectCategoryName(language: LanguageId, id: ObjectCategoryChoiceId): string {
  return objectCategoryChoices(language).find((choice) => choice.id === id)?.label ?? id;
}

function categoryOpenOn(id: ObjectCategoryId, today: Date): boolean {
  const category: ObjectCategory | undefined = OBJECT_CATEGORIES.find((candidate) => candidate.id === id);
  const window = category === undefined ? undefined : windowOf(category);
  return window === undefined || inWindow(window, today);
}

/** The choices of the bar on `today`: every category except those whose window does not include the day. */
export function objectCategoryChoicesOn(language: LanguageId, today: Date): readonly ObjectCategoryChoice[] {
  return objectCategoryChoices(language).filter(
    (choice) => choice.id === "wszystkie" || categoryOpenOn(choice.id, today),
  );
}

/**
 * The id of the last seasonal category (one with a date window) on the bar of `today`, where the list draws a line
 * under it, or null when no seasonal category is shown. Like `separatorAfter` of the character list.
 */
export function objectCategorySeparatorAfterOn(language: LanguageId, today: Date): ObjectCategoryChoiceId | null {
  const seasonal = objectCategoryChoicesOn(language, today).filter((choice) =>
    OBJECT_CATEGORIES.some((category) => category.id === choice.id && windowOf(category) !== undefined),
  );
  return seasonal.length === 0 ? null : seasonal[seasonal.length - 1].id;
}

/** The category the bar shows for a remembered one: "wszystkie" when its window does not include `today`. */
export function visibleCategoryOn(category: ObjectCategoryChoiceId, today: Date): ObjectCategoryChoiceId {
  return category === "wszystkie" || categoryOpenOn(category, today) ? category : "wszystkie";
}

export const DEFAULT_OBJECT_CATEGORY_ID: ObjectCategoryChoiceId = "wszystkie";

/** The templates of the level, only those in `category` (all of them for "wszystkie"). Empty for a category without objects. */
export function symmetryTemplatesFor(
  levelId: SymmetryLevelId,
  category: ObjectCategoryChoiceId = DEFAULT_OBJECT_CATEGORY_ID,
): readonly SymmetryTemplate[] {
  const all = TEMPLATES_BY_LEVEL[levelId];
  if (category === "wszystkie") {
    return all;
  }
  return all.filter((template) => template.categories.includes(category));
}
