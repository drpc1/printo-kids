import { howItWorks } from "./de/how-it-works.ts";
import { pages } from "./de/pages.ts";
import type { PageMessages } from "./pl-pages.ts";

// German of Germany (de-DE): the same area modules as pl-pages.ts.
export const DE_PAGE_MODULES = { pages, howItWorks } as const;

export const dePages = { ...pages, ...howItWorks } satisfies PageMessages;
