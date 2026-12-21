import type { LanguageId } from "./languages.ts";

// The same page in `language`: "/maze" → "/pl/maze". The home page always keeps its slash ("/pl/"),
// every other page drops a trailing one, so a link and a canonical address never differ by a slash.
export function localizedPath(language: LanguageId, path: string): string {
  const trimmed = path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path;
  return trimmed === "/" ? `/${language}/` : `/${language}${trimmed}`;
}
