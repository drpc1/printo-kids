import { cardPage } from "./es/card-page.ts";
import { catalog } from "./es/catalog.ts";
import { characters } from "./es/characters.ts";
import { common } from "./es/common.ts";
import { levels } from "./es/levels.ts";
import { play } from "./es/play.ts";
import { profile } from "./es/profile.ts";
import { sheet } from "./es/sheet.ts";
import type { Messages } from "./pl.ts";

// Spanish of Spain (es-ES): the same area modules as pl.ts.
export const ES_MODULES = { common, catalog, cardPage, levels, characters, profile, play, sheet } as const;

export const es = {
  ...common,
  ...catalog,
  ...cardPage,
  ...levels,
  ...characters,
  ...profile,
  ...play,
  ...sheet,
} satisfies Messages;
