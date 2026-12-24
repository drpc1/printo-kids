import { languageTag, type LanguageId } from "../i18n/languages.ts";
import { NO_PROFILE } from "./active-profile.ts";
import { parseStoredCards, type CardSettingsMap } from "./card-settings.ts";
import { OWN_IMAGE_ID } from "./sheet/character.ts";
import { isOwnImageDataUrl } from "./sheet/own-image-store.ts";

const CHILD_PROFILES_KEY = "printo-kids:child-profiles";
const MAX_NAME_CODE_POINTS = 40;

export interface ChildProfileStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface ChildProfile {
  id: string;
  name: string;
  character: string;
  image?: string;
  /** Bar settings of every card, the maze level included. Absent until the profile used one. */
  cards?: CardSettingsMap;
}

export function readChildProfiles(storage: ChildProfileStorage, allowed: readonly string[]): ChildProfile[] {
  try {
    const raw = storage.getItem(CHILD_PROFILES_KEY);
    if (raw === null || raw === "") {
      return [];
    }

    const profiles = profilesField(parseStored(raw));
    if (profiles === null) {
      return [];
    }

    return keepProfiles(profiles, allowed);
  } catch {
    return [];
  }
}

export function profileNameError(
  name: string,
  existingNames: readonly string[],
): "empty" | "too-long" | "duplicate" | null {
  const trimmed = name.trim();
  if (trimmed === "") {
    return "empty";
  }

  if (codePointLength(trimmed) > MAX_NAME_CODE_POINTS) {
    return "too-long";
  }

  const folded = trimmed.toLocaleLowerCase("pl");
  if (existingNames.some((existing) => existing.toLocaleLowerCase("pl") === folded)) {
    return "duplicate";
  }

  return null;
}

export function writeChildProfiles(storage: ChildProfileStorage, profiles: readonly ChildProfile[]): boolean {
  try {
    storage.setItem(CHILD_PROFILES_KEY, JSON.stringify({ profiles }));
    return true;
  } catch {
    // A blocked store must not surface to the caller.
    return false;
  }
}

export type UpdateResult =
  | { ok: true; before: ChildProfile[]; profiles: ChildProfile[] }
  | { ok: false; reason: "unavailable" | "write-failed" };

/**
 * Reads the stored profiles afresh, applies `transform` and writes the result. `transform` returns null when the change
 * cannot be applied (the profile is gone, the name is taken). `before` is the list `transform` received. Never throws.
 */
export function updateProfiles(
  storage: ChildProfileStorage,
  allowed: readonly string[],
  transform: (stored: ChildProfile[]) => ChildProfile[] | null,
): UpdateResult {
  try {
    const before = readChildProfiles(storage, allowed);
    const profiles = transform(before);
    if (profiles === null) {
      return { ok: false, reason: "unavailable" };
    }

    return writeChildProfiles(storage, profiles)
      ? { ok: true, before, profiles }
      : { ok: false, reason: "write-failed" };
  } catch {
    return { ok: false, reason: "write-failed" };
  }
}

export interface BarChoice {
  character: string;
}

export interface OpeningVisit {
  activeId: string | null;
  character: string;
  ask: boolean;
}

export function withFavorite(
  profiles: readonly ChildProfile[],
  id: string,
  character: string,
  allowed: readonly string[],
  imageHref?: string | null,
): ChildProfile[] | null {
  if (!allowed.includes(character) || !profiles.some((profile) => profile.id === id)) {
    return null;
  }
  if (character === OWN_IMAGE_ID && !isOwnImageDataUrl(imageHref)) {
    return null;
  }

  return profiles.map((profile) => {
    if (profile.id !== id) {
      return profile;
    }
    const cards = cardsOf(profile);
    if (character === OWN_IMAGE_ID && isOwnImageDataUrl(imageHref)) {
      return { id: profile.id, name: profile.name, character, image: imageHref, ...cards };
    }
    return { id: profile.id, name: profile.name, character, ...cards };
  });
}

/** The profile with the settings of the cards replaced. Everything else stays. */
export function withProfileCards(
  profiles: readonly ChildProfile[],
  id: string,
  cards: CardSettingsMap,
): ChildProfile[] | null {
  if (!profiles.some((profile) => profile.id === id)) {
    return null;
  }

  return profiles.map((profile) => (profile.id === id ? { ...profile, cards } : profile));
}

function cardsOf(profile: ChildProfile): { cards?: CardSettingsMap } {
  return profile.cards === undefined ? {} : { cards: profile.cards };
}

/** A profile row for Utwórz. `wlasne` keeps the device href in `image`; the character field stays the id. */
export function profileToCreate(
  id: string,
  name: string,
  character: string,
  imageHref: string | null,
  cards?: CardSettingsMap,
): ChildProfile | null {
  const withCards = cards === undefined ? {} : { cards };
  if (character === OWN_IMAGE_ID) {
    if (!isOwnImageDataUrl(imageHref)) {
      return null;
    }
    return { id, name, character, image: imageHref, ...withCards };
  }
  if (character.startsWith("data:")) {
    return null;
  }
  return { id, name, character, ...withCards };
}

/**
 * Whether the bar's character differs from the profile's favorite, the way a visit shows it: a stored `wlasne` without
 * a drawable copy is "none" (see `drawnVisitCharacter`), so a broken favorite does not offer to be overwritten at once.
 */
export function favoriteDiffers(profile: ChildProfile, character: string, ownImageHref: string | null): boolean {
  const shown = profile.character === OWN_IMAGE_ID && !isOwnImageDataUrl(profile.image) ? "none" : profile.character;
  if (character !== shown) {
    return true;
  }
  return character === OWN_IMAGE_ID && ownImageHref !== (profile.image ?? null);
}

export function barAfterFavoriteSave<T extends string>(bar: T, previousFavorite: T, nextFavorite: T): T {
  return bar === previousFavorite ? nextFavorite : bar;
}

export function openingVisit(
  profiles: readonly ChildProfile[],
  lastUsed: BarChoice,
  stored: string | null,
): OpeningVisit {
  const remembered = stored === null ? undefined : profiles.find((profile) => profile.id === stored);
  if (remembered !== undefined) {
    return { activeId: remembered.id, character: remembered.character, ask: false };
  }

  if (stored === NO_PROFILE) {
    return { activeId: null, character: lastUsed.character, ask: false };
  }

  const only = profiles.length === 1 ? profiles[0] : undefined;
  if (only !== undefined) {
    return { activeId: only.id, character: only.character, ask: false };
  }

  return {
    activeId: null,
    character: lastUsed.character,
    ask: profiles.length >= 2,
  };
}

export interface VisitAfterDelete extends OpeningVisit {
  profiles: ChildProfile[];
}

export function visitAfterDelete(
  profiles: readonly ChildProfile[],
  deletedId: string,
  activeId: string | null,
  bar: BarChoice,
  lastUsed: BarChoice,
  stored: string | null = null,
): VisitAfterDelete {
  if (!profiles.some((profile) => profile.id === deletedId)) {
    return {
      profiles: [...profiles],
      activeId,
      character: bar.character,
      ask: activeId === null && profiles.length >= 2,
    };
  }

  const remaining = profiles.filter((profile) => profile.id !== deletedId);
  if (activeId !== null && activeId !== deletedId) {
    return {
      profiles: remaining,
      activeId,
      character: bar.character,
      ask: false,
    };
  }

  return { profiles: remaining, ...openingVisit(remaining, lastUsed, stored) };
}

/** The names in the alphabet of the page language: Ł is a letter after L in Polish and stands among the L in English. */
export function sortProfiles(language: LanguageId, profiles: readonly ChildProfile[]): ChildProfile[] {
  const tag = languageTag(language);
  return [...profiles].sort((left, right) => left.name.localeCompare(right.name, tag));
}

function parseStored(raw: string): unknown {
  return JSON.parse(raw) as unknown;
}

function profilesField(value: unknown): unknown[] | null {
  if (!isRecord(value)) {
    return null;
  }

  const profiles = value.profiles;
  return Array.isArray(profiles) ? profiles : null;
}

function keepProfiles(entries: unknown[], allowed: readonly string[]): ChildProfile[] {
  const kept: ChildProfile[] = [];
  for (const entry of entries) {
    const profile = acceptEntry(entry, allowed, kept);
    if (profile !== null) {
      kept.push(profile);
    }
  }

  return kept;
}

function acceptEntry(entry: unknown, allowed: readonly string[], kept: readonly ChildProfile[]): ChildProfile | null {
  if (!isRecord(entry)) {
    return null;
  }

  const id = entry.id;
  if (typeof id !== "string" || id === "") {
    return null;
  }
  if (kept.some((profile) => profile.id === id)) {
    return null;
  }

  const character = entry.character;
  if (typeof character !== "string" || !allowed.includes(character)) {
    return null;
  }

  const name = entry.name;
  if (
    typeof name !== "string" ||
    profileNameError(
      name,
      kept.map((profile) => profile.name),
    ) !== null
  ) {
    return null;
  }

  const image = isOwnImageDataUrl(entry.image) ? entry.image : undefined;
  const keptName = name.trim();
  const parsedCards = parseStoredCards(entry);
  const cards = entry.cards === undefined && Object.keys(parsedCards).length === 0 ? {} : { cards: parsedCards };

  if (character === OWN_IMAGE_ID && image === undefined) {
    return { id, name: keptName, character: "none", ...cards };
  }
  if (image === undefined) {
    return { id, name: keptName, character, ...cards };
  }
  return { id, name: keptName, character, image, ...cards };
}

function codePointLength(value: string): number {
  let length = 0;
  for (let index = 0; index < value.length;) {
    index += (value.codePointAt(index) ?? 0) > 0xffff ? 2 : 1;
    length += 1;
  }

  return length;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
