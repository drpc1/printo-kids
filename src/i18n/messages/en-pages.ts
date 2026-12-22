import { howItWorks } from "./en/how-it-works.ts";
import { pages } from "./en/pages.ts";
import type { PageMessages } from "./pl-pages.ts";

// British English (en-GB): the same area modules as pl-pages.ts.
export const EN_PAGE_MODULES = { pages, howItWorks } as const;

export const enPages = { ...pages, ...howItWorks } satisfies PageMessages;
