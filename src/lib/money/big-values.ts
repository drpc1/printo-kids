import { pieceKind, type MoneyCurrencyId } from "./currencies.ts";

/**
 * The plain fields that carry a big value on the colored pictures when a piece is small on the screen (the "Sklepik"
 * game on a phone, PRD US-62). The printed values of `public/money/` are too small to read there, so a field in the
 * color of the picture covers the old digit and the new one stands on it. Colors are read from the pictures.
 */
export interface BigCoinField {
  kind: "coin";
  /** Radius of the plain disc, as a part of the coin's diameter; it stays inside the rim. */
  radius: number;
  color: string;
  /** Covers what the old value leaves on the rim: the end of "EURO" on the euro coins. */
  rim?: { color: string };
}

export interface BigNoteField {
  kind: "note";
  color: string;
}

export type BigValueField = BigCoinField | BigNoteField;

const SILVER = "rgb(200 201 205)";
const GOLD = "rgb(247 195 49)";
const POUND_SILVER = "rgb(197 197 199)";
const DOLLAR = "rgb(234 239 226)";

const coin = (radius: number, color: string, rim?: string): BigCoinField => ({
  kind: "coin",
  radius,
  color,
  ...(rim === undefined ? {} : { rim: { color: rim } }),
});
const note = (color: string): BigNoteField => ({ kind: "note", color });

/** Every value "Sklepik" pays with, on any level. */
const FIELDS: Record<MoneyCurrencyId, Partial<Record<number, BigValueField>>> = {
  pln: {
    1: coin(0.33, SILVER),
    2: coin(0.3, SILVER),
    5: coin(0.315, GOLD),
    10: note("rgb(244 226 210)"),
    20: note("rgb(247 228 240)"),
  },
  eur: {
    1: coin(0.305, SILVER, GOLD),
    2: coin(0.305, GOLD, SILVER),
    5: note("rgb(238 240 244)"),
    10: note("rgb(251 228 232)"),
    20: note("rgb(226 237 247)"),
  },
  usd: { 1: note(DOLLAR), 5: note(DOLLAR), 10: note(DOLLAR), 20: note(DOLLAR) },
  gbp: {
    1: coin(0.3, POUND_SILVER),
    2: coin(0.305, POUND_SILVER),
    5: note("rgb(224 243 240)"),
    10: note("rgb(254 236 212)"),
    20: note("rgb(238 230 243)"),
  },
};

/** The field of a piece. Throws for a value without one, so a new nominal cannot lose its digit unnoticed. */
export function bigValueField(value: number, currency: MoneyCurrencyId): BigValueField {
  const field = FIELDS[currency][value];
  if (field?.kind !== pieceKind(value, currency)) {
    throw new Error(`no big value field for ${value} ${currency}`);
  }
  return field;
}

/** Sizes in pile units (a coin is 11 across, a note 18 × 9). */
export const BIG_VALUE = {
  coinFontSize: 7.4,
  noteFontSize: 7,
  fontWeight: 900,
  /** Half the height of a digit as a part of the font size: puts the digit, not the line of text, in the middle. */
  baseline: 0.355,
  /** The window of a note: part of its width, and the picture left above and below. */
  noteWindowWidth: 0.5,
  noteWindowInset: 1,
  noteWindowCorner: 1.4,
  /** The widest a two-digit value may get, whatever the font of the device. */
  noteValueWidth: 8,
  /** The patch on the rim: its middle radius and width (parts of the diameter) and half its angle in degrees. */
  rimRadius: 0.37,
  rimWidth: 0.082,
  rimAngle: 14,
} as const;
