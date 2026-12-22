import type { Dictionary, Translation } from "../message.ts";
import { catalog } from "./pl/catalog.ts";
import { common } from "./pl/common.ts";
import { howItWorks } from "./pl/how-it-works.ts";

// Polish is the source of keys: every other dictionary has exactly these keys (type Messages).
// Values are the texts the pages show today; e2e tests look for them.
// The dictionary is composed of area modules; a key lives in exactly one of them (messages.test.ts checks it).
// The prefix of a key says where the text appears: `sheet.<card>.<field>` is printed on the sheet,
// `speech.<card>.<field>` is only spoken, any other prefix is only on the screen.
export const PL_MODULES = { common, catalog, howItWorks } as const;

export const pl = { ...common, ...catalog, ...howItWorks } as const satisfies Dictionary;

export type Messages = Translation<typeof pl>;

export type MessageKey = keyof Messages;
