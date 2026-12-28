import { cardPage } from "./pt/card-page.ts";
import { catalog } from "./pt/catalog.ts";
import { characters } from "./pt/characters.ts";
import { common } from "./pt/common.ts";
import { levels } from "./pt/levels.ts";
import { play } from "./pt/play.ts";
import { profile } from "./pt/profile.ts";
import { sheet } from "./pt/sheet.ts";
import type { Messages } from "./pl.ts";

// Portuguese of Portugal (pt-PT): the same area modules as pl.ts.
export const PT_MODULES = { common, catalog, cardPage, levels, characters, profile, play, sheet } as const;

export const pt = {
  ...common,
  ...catalog,
  ...cardPage,
  ...levels,
  ...characters,
  ...profile,
  ...play,
  ...sheet,
} satisfies Messages;
