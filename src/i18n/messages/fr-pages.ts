import { howItWorks } from "./fr/how-it-works.ts";
import { pages } from "./fr/pages.ts";
import type { PageMessages } from "./pl-pages.ts";

// French of France (fr-FR): the same area modules as pl-pages.ts.
export const FR_PAGE_MODULES = { pages, howItWorks } as const;

export const frPages = { ...pages, ...howItWorks } satisfies PageMessages;
