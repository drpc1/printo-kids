import type { Dictionary, Translation } from "../message.ts";
import { cardPage } from "./pl/card-page.ts";
import { catalog } from "./pl/catalog.ts";
import { characters } from "./pl/characters.ts";
import { common } from "./pl/common.ts";
import { levels } from "./pl/levels.ts";
import { play } from "./pl/play.ts";
import { profile } from "./pl/profile.ts";
import { sheet } from "./pl/sheet.ts";

// Polish is the source of keys: every other dictionary has exactly these keys (type Messages).
// Values are the texts the pages show today; e2e tests look for them.
// The dictionary is composed of area modules; a key lives in exactly one of them (messages.test.ts checks it).
// The prefix of a key says where the text appears: `sheet.<card>.<field>` is printed on the sheet,
// `speech.<card>.<field>` is only spoken, any other prefix is only on the screen.
// This dictionary is written into every page of its language (Layout.astro), so a text only `.astro` markup reads goes
// into the page dictionary (`pl-pages.ts`, read with pageText()) and stays on the server.
export const PL_MODULES = { common, catalog, cardPage, levels, characters, profile, play, sheet } as const;

export const pl = {
  ...common,
  ...catalog,
  ...cardPage,
  ...levels,
  ...characters,
  ...profile,
  ...play,
  ...sheet,
} as const satisfies Dictionary;

export type Messages = Translation<typeof pl>;

export type MessageKey = keyof Messages;
