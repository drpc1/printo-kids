import type { Dictionary, Translation } from "../message.ts";
import { howItWorks } from "./pl/how-it-works.ts";
import { pages } from "./pl/pages.ts";

// The page dictionary: texts that only `.astro` markup reads on the server, so they never reach the browser
// (page-text.ts, the depcruise rule `page-texts-only-on-server`). Polish is the source of its keys as in pl.ts, and
// the same test of completeness covers it. A key is in exactly one of the two dictionaries.
export const PL_PAGE_MODULES = { pages, howItWorks } as const;

export const plPages = { ...pages, ...howItWorks } as const satisfies Dictionary;

export type PageMessages = Translation<typeof plPages>;

export type PageMessageKey = keyof PageMessages;
