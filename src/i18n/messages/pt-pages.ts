import { howItWorks } from "./pt/how-it-works.ts";
import { pages } from "./pt/pages.ts";
import type { PageMessages } from "./pl-pages.ts";

// Portuguese of Portugal (pt-PT): the same area modules as pl-pages.ts.
export const PT_PAGE_MODULES = { pages, howItWorks } as const;

export const ptPages = { ...pages, ...howItWorks } satisfies PageMessages;
