/**
 * The object icons of the "Który nie pasuje" category rule: simple vector pictures in a 100 × 100 box, kept as data
 * (a list of plain figures) so the page and the thumbnail script draw them without any SVG text. A figure has a tone:
 * `ink` is the silhouette, `paper` is a detail cut out of it (a window, an eye). The page maps the tones to theme
 * colors, the thumbnail script to black and white.
 */
import { BUDOWLE_ICONS } from "./icons/budowle.ts";
import { JEDZENIE_ICONS } from "./icons/jedzenie.ts";
import { KOSMOS_ICONS } from "./icons/kosmos.ts";
import { PRZYRODA_ICONS } from "./icons/przyroda.ts";
import { UBRANIA_ICONS } from "./icons/ubrania.ts";
import { ZWIERZETA_ICONS } from "./icons/zwierzeta.ts";
import type { Icon, IconCategory } from "./icons/types.ts";

export { ICON_BOX, ICON_CRAYONS } from "./icons/types.ts";
export type { Icon, IconCategory, IconCrayon, IconFigure, IconPoint, IconShape, IconTone } from "./icons/types.ts";

export const ICON_CATEGORIES: readonly IconCategory[] = [
  "zwierzeta",
  "jedzenie",
  "przyroda",
  "kosmos",
  "budowle",
  "ubrania",
];

export const ICON_CATEGORY_NAMES: Record<IconCategory, string> = {
  zwierzeta: "Zwierzęta",
  jedzenie: "Jedzenie",
  przyroda: "Przyroda",
  kosmos: "Kosmos i maszyny",
  budowle: "Domy i budowle",
  ubrania: "Ubrania",
};

/** Every icon, category by category in `ICON_CATEGORIES` order (the hand-drawn ones of a category before the traced ones). */
export const ICONS: readonly Icon[] = [
  ...ZWIERZETA_ICONS,
  ...JEDZENIE_ICONS,
  ...PRZYRODA_ICONS,
  ...KOSMOS_ICONS,
  ...BUDOWLE_ICONS,
  ...UBRANIA_ICONS,
];

export function iconById(id: string): Icon | undefined {
  return ICONS.find((icon) => icon.id === id);
}

export function iconsOfCategory(category: IconCategory): readonly Icon[] {
  return ICONS.filter((icon) => icon.category === category);
}
