import { howItWorks } from "./es/how-it-works.ts";
import { pages } from "./es/pages.ts";
import type { PageMessages } from "./pl-pages.ts";

// Spanish of Spain (es-ES): the same area modules as pl-pages.ts.
export const ES_PAGE_MODULES = { pages, howItWorks } as const;

export const esPages = { ...pages, ...howItWorks } satisfies PageMessages;
