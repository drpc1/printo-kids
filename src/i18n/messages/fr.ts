import { cardPage } from "./fr/card-page.ts";
import { catalog } from "./fr/catalog.ts";
import { characters } from "./fr/characters.ts";
import { common } from "./fr/common.ts";
import { levels } from "./fr/levels.ts";
import { play } from "./fr/play.ts";
import { profile } from "./fr/profile.ts";
import { sheet } from "./fr/sheet.ts";
import type { Messages } from "./pl.ts";

// French of France (fr-FR): the same area modules as pl.ts.
export const FR_MODULES = { common, catalog, cardPage, levels, characters, profile, play, sheet } as const;

export const fr = {
  ...common,
  ...catalog,
  ...cardPage,
  ...levels,
  ...characters,
  ...profile,
  ...play,
  ...sheet,
} satisfies Messages;
