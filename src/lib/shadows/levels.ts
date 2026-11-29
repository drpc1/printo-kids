import { MIN_SHADOW_DIFFERENCE } from "./raster.ts";

/** The levels of the shadows card ("Cienie"): the pictures get more alike, not smaller (PRD US-42). Named by numbers; ids keep the old names so saved profiles load. */
export type ShadowsLevelId = "latwy" | "sredni" | "trudny" | "pozy";

/** Which families a level draws from: one picture from each of several different families, or several pictures of one family whose level is this one. */
export type ShadowsFamilyRule = "dowolne" | "poziom";

export interface ShadowsLevel {
  id: ShadowsLevelId;
  /** Name in the level list. */
  label: string;
  /** Text after "Poziom:" on the bar. */
  barLabel: string;
  /** Half a sentence about what changes. */
  description: string;
  pairCount: number;
  familyRule: ShadowsFamilyRule;
  /** Largest side of a picture field, mm; a row too low for it shrinks the field. */
  pictureSize: number;
  /** Smallest share of cells in which two shadows of a card may differ (see raster.ts). */
  minShadowDifference: number;
}

/**
 * Poziom 4 draws the families whose shadows are closest (poses of one thing differ in a small part of the outline, the
 * closest pair of the mockup, a bird's beak open or shut, is about 0.03), so it has a lower floor; the print decides
 * whether it is enough (PRD Open Questions 22).
 */
const HARD_MIN_SHADOW_DIFFERENCE = 0.025;

/**
 * Where a family goes follows from `familyDifficulty` (difficulty.ts: the mean closest pair on a card of six
 * pictures): below `pozy` it is Poziom 4, below `trudny` Poziom 3, otherwise Poziom 2. The cuts sit in the gaps of the
 * measured catalog (PRD "Karta „Cienie””, decision 2026-11-28).
 */
export const FAMILY_LEVEL_CUTS = { pozy: 0.15, trudny: 0.26 } as const;

/** The level a family with this `familyDifficulty` belongs to. */
export function levelOfDifficulty(difficulty: number): "sredni" | "trudny" | "pozy" {
  if (difficulty < FAMILY_LEVEL_CUTS.pozy) return "pozy";
  return difficulty < FAMILY_LEVEL_CUTS.trudny ? "trudny" : "sredni";
}

/**
 * Where a family goes by its look (look.ts: shape measure × color measure): below `pozy` it is Poziom 4, below
 * `trudny` Poziom 3, otherwise Poziom 2. The cuts sit in the gaps of the measured catalog: the nearest families are
 * pilkarze 0.0504 / balwanki 0.0547 at `pozy` and czapki 0.2467 / lampki 0.2578 at `trudny` (GitHub 503).
 */
export const FAMILY_LOOK_CUTS = { pozy: 0.052, trudny: 0.25 } as const;

/** The level a family with this `familyLook` belongs to. */
export function levelOfLook(look: number): "sredni" | "trudny" | "pozy" {
  if (look < FAMILY_LOOK_CUTS.pozy) return "pozy";
  return look < FAMILY_LOOK_CUTS.trudny ? "trudny" : "sredni";
}

const FAMILY_LEVEL_ORDER = ["sredni", "trudny", "pozy"] as const;

/** The harder of the levels given by the shadow measure (`familyDifficulty`) and by the look (`familyLook`); no hand-made exceptions. */
export function familyLevelOf(difficulty: number, look: number): "sredni" | "trudny" | "pozy" {
  const byShadow = levelOfDifficulty(difficulty);
  const byLook = levelOfLook(look);
  return FAMILY_LEVEL_ORDER.indexOf(byShadow) >= FAMILY_LEVEL_ORDER.indexOf(byLook) ? byShadow : byLook;
}

export const DEFAULT_SHADOWS_LEVEL_ID: ShadowsLevelId = "latwy";

export const SHADOWS_LEVELS: readonly ShadowsLevel[] = [
  {
    id: "latwy",
    label: "Poziom 1",
    barLabel: "1",
    description: "4 pary, różne rzeczy",
    pairCount: 4,
    familyRule: "dowolne",
    pictureSize: 52,
    minShadowDifference: MIN_SHADOW_DIFFERENCE,
  },
  {
    id: "sredni",
    label: "Poziom 2",
    barLabel: "2",
    description: "5 par, wyraźnie różne cienie",
    pairCount: 5,
    familyRule: "poziom",
    pictureSize: 43,
    minShadowDifference: MIN_SHADOW_DIFFERENCE,
  },
  {
    id: "trudny",
    label: "Poziom 3",
    barLabel: "3",
    description: "6 par, podobne cienie",
    pairCount: 6,
    familyRule: "poziom",
    pictureSize: 35,
    minShadowDifference: MIN_SHADOW_DIFFERENCE,
  },
  {
    id: "pozy",
    label: "Poziom 4",
    barLabel: "4",
    description: "6 par, bardzo podobne cienie",
    pairCount: 6,
    familyRule: "poziom",
    pictureSize: 35,
    minShadowDifference: HARD_MIN_SHADOW_DIFFERENCE,
  },
];

export function shadowsLevelById(id: ShadowsLevelId): ShadowsLevel {
  const level = SHADOWS_LEVELS.find((candidate) => candidate.id === id);
  if (level === undefined) {
    throw new Error(`Unknown shadows level ${id}`);
  }
  return level;
}
