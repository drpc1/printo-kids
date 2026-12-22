import { catalog } from "./en/catalog.ts";
import { common } from "./en/common.ts";
import { howItWorks } from "./en/how-it-works.ts";
import type { Messages } from "./pl.ts";

// British English (en-GB): the same area modules as pl.ts.
export const EN_MODULES = { common, catalog, howItWorks } as const;

export const en = { ...common, ...catalog, ...howItWorks } satisfies Messages;
