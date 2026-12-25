import { cardPage } from "./en/card-page.ts";
import { catalog } from "./en/catalog.ts";
import { characters } from "./en/characters.ts";
import { common } from "./en/common.ts";
import { levels } from "./en/levels.ts";
import { play } from "./en/play.ts";
import { profile } from "./en/profile.ts";
import { sheet } from "./en/sheet.ts";
import type { Messages } from "./pl.ts";

// British English (en-GB): the same area modules as pl.ts.
export const EN_MODULES = { common, catalog, cardPage, levels, characters, profile, play, sheet } as const;

export const en = {
  ...common,
  ...catalog,
  ...cardPage,
  ...levels,
  ...characters,
  ...profile,
  ...play,
  ...sheet,
} satisfies Messages;
