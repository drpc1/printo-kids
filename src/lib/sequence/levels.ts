import type { PlainMessageKey } from "../../i18n/t.ts";
import type { LevelTextSource } from "../level-text.ts";
import type { SequenceRuleId } from "./rules.ts";

export const DEFAULT_SEQUENCE_LEVEL_ID = "lat5";

export type SequenceLevelId = "lat4" | "lat5" | "lat6" | "lat7";

export interface SequenceLevel extends LevelTextSource {
  typicalAgeKey: PlainMessageKey;
  id: SequenceLevelId;
  /** Fields in one row; the fields fill the width of the page. */
  fieldsPerRow: number;
  rowCount: number;
  /** Rules the card draws from. Each one appears in at least `minRows` rows; the other rows take any of them. */
  rules: readonly { rule: SequenceRuleId; minRows: number }[];
  /** Gaps in a row. */
  gaps: number;
  /** Rows of the card that have one gap more than `gaps`. */
  extraGapRows: number;
  /**
   * "end": the last field is a gap and a second gap lies in the second half of the row.
   * "free": the gaps lie anywhere after the fields that show the rule.
   */
  gapPlacement: "end" | "free";
}

export const SEQUENCE_LEVELS: readonly SequenceLevel[] = [
  {
    id: "lat4",
    name: 1,
    descriptionKey: "levels.sekwencje.lat4",
    typicalAgeKey: "age.about4",
    fieldsPerRow: 5,
    rowCount: 5,
    rules: [{ rule: "AB", minRows: 5 }],
    gaps: 1,
    extraGapRows: 0,
    gapPlacement: "end",
  },
  {
    id: "lat5",
    name: 2,
    descriptionKey: "levels.sekwencje.lat5",
    typicalAgeKey: "age.about5",
    fieldsPerRow: 7,
    rowCount: 6,
    rules: [
      { rule: "AB", minRows: 1 },
      { rule: "AAB", minRows: 1 },
      { rule: "ABC", minRows: 1 },
    ],
    gaps: 1,
    extraGapRows: 3,
    gapPlacement: "end",
  },
  {
    id: "lat6",
    name: 3,
    descriptionKey: "levels.sekwencje.lat6",
    typicalAgeKey: "age.about6",
    fieldsPerRow: 8,
    rowCount: 7,
    rules: [
      { rule: "AB", minRows: 2 },
      { rule: "AAB", minRows: 2 },
      { rule: "ABC", minRows: 2 },
    ],
    gaps: 2,
    extraGapRows: 0,
    gapPlacement: "free",
  },
  {
    id: "lat7",
    name: 4,
    descriptionKey: "levels.sekwencje.lat7",
    typicalAgeKey: "age.about7",
    fieldsPerRow: 8,
    rowCount: 7,
    rules: [
      { rule: "mixed", minRows: 2 },
      { rule: "down1", minRows: 2 },
      { rule: "ABB", minRows: 2 },
    ],
    gaps: 2,
    extraGapRows: 3,
    gapPlacement: "free",
  },
];

export function sequenceLevelById(id: SequenceLevelId): SequenceLevel {
  const level = SEQUENCE_LEVELS.find((candidate) => candidate.id === id);
  if (level === undefined) {
    throw new Error(`Unknown sequence level ${id}`);
  }
  return level;
}

/** The setting of the first sequence card; the catalog thumbnail is drawn at this level. */
export const SEQUENCE_LEVEL_LAT5: SequenceLevel = sequenceLevelById("lat5");
