import { isLanguageId, type LanguageId } from "../i18n/languages.ts";

// Written only by the language switch; a visit to /en/… alone does not change it.
export const LANGUAGE_CHOICE_KEY = "printo-kids:language";

export interface LanguageChoiceStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function readLanguageChoice(storage: Pick<LanguageChoiceStorage, "getItem">): LanguageId | null {
  try {
    const raw = storage.getItem(LANGUAGE_CHOICE_KEY);
    return isLanguageId(raw) ? raw : null;
  } catch {
    return null;
  }
}

// False when the store is blocked (private mode, storage full).
export function writeLanguageChoice(storage: Pick<LanguageChoiceStorage, "setItem">, id: LanguageId): boolean {
  try {
    storage.setItem(LANGUAGE_CHOICE_KEY, id);
    return true;
  } catch {
    return false;
  }
}
