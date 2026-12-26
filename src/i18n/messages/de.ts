import { cardPage } from "./de/card-page.ts";
import { catalog } from "./de/catalog.ts";
import { characters } from "./de/characters.ts";
import { common } from "./de/common.ts";
import { levels } from "./de/levels.ts";
import { play } from "./de/play.ts";
import { profile } from "./de/profile.ts";
import { sheet } from "./de/sheet.ts";
import type { Messages } from "./pl.ts";

// German of Germany (de-DE): the same area modules as pl.ts.
export const DE_MODULES = { common, catalog, cardPage, levels, characters, profile, play, sheet } as const;

export const de = {
  ...common,
  ...catalog,
  ...cardPage,
  ...levels,
  ...characters,
  ...profile,
  ...play,
  ...sheet,
} satisfies Messages;
