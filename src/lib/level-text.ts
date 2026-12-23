import type { LanguageId } from "../i18n/languages.ts";
import { t, type PlainMessageKey } from "../i18n/t.ts";

/** A level is named by its number ("Poziom 3") or by a word ("łatwy"). */
export type LevelName = number | "level.easy" | "level.medium" | "level.hard";

/** The texts of one level as data: the name and the dictionary keys of what the level list says about it. */
export interface LevelTextSource {
  name: LevelName;
  /** Half a sentence about what changes. */
  descriptionKey: PlainMessageKey;
  typicalAgeKey?: PlainMessageKey;
}

/** One level in one language, as the level list of the bar and "Jak to działa" show it. */
export interface LevelOption<Id> {
  id: Id;
  /** Name in the level list. */
  label: string;
  /** Text after "Poziom:" on the bar. */
  barLabel: string;
  description: string;
  typicalAge?: string;
}

export function levelLabel(language: LanguageId, name: LevelName): string {
  return typeof name === "number" ? t(language, "level.numbered", { n: name }) : t(language, name);
}

export function levelBarLabel(language: LanguageId, name: LevelName): string {
  return typeof name === "number" ? String(name) : t(language, name);
}

export function levelOption<Id>(language: LanguageId, level: LevelTextSource & { id: Id }): LevelOption<Id> {
  return {
    id: level.id,
    label: levelLabel(language, level.name),
    barLabel: levelBarLabel(language, level.name),
    description: t(language, level.descriptionKey),
    ...(level.typicalAgeKey === undefined ? {} : { typicalAge: t(language, level.typicalAgeKey) }),
  };
}

export function levelOptions<Id>(
  language: LanguageId,
  levels: readonly (LevelTextSource & { id: Id })[],
): LevelOption<Id>[] {
  return levels.map((level) => levelOption(language, level));
}
