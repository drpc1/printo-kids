const INSTRUCTION_LINES = ["Gdzie jest więcej pieniędzy?", "Wskaż <, > lub =."] as const;

/**
 * How the "Kto ma więcej" card is drawn, in page units (mm on an A4 sheet). The page component, the catalog
 * thumbnail script and the mockup script all read these, so none of them can drift from the printed card.
 * Coins and notes are simplified drawings (a circle and a rectangle with the value as a bold number) or, with colors on,
 * stylised pictures of the same size (a note is 18 × 9 mm, like the pictures); they do not copy
 * the real ones, and every coin is the same size and every note the same size, so size never gives the value away.
 */
export const MONEY_SHEET = {
  pageWidth: 210,
  pageHeight: 297,
  inset: 10,
  rowCount: 5,
  /** Height of the band for the character and the speech bubble; equals the character size of the shared band. */
  bandHeight: 26,
  /** Space between the band and the first row. */
  bandGap: 6,
  /** Smallest space between two rows. */
  rowGap: 5,
  /** Side of the empty square between two piles, where the child writes <, > or =. */
  signSize: 20,
  /** Space between the empty square and each pile. */
  signGap: 4,
  signStroke: 0.5,
  /** Space between a pile frame and the pieces inside it. */
  pilePadding: 3,
  pileFrameStroke: 0.3,
  pileFrameRadius: 3,
  /** Space between two pieces of a pile, in a row and between rows. */
  pieceGap: 1.5,
  coinDiameter: 11,
  coinStroke: 0.8,
  coinFontSize: 5.6,
  noteWidth: 18,
  noteHeight: 9,
  noteStroke: 0.6,
  /** Space between a note's outer edge and its inner frame. */
  noteInnerInset: 1,
  noteInnerStroke: 0.3,
  noteFontSize: 6,
  /** Font size of the euro or dollar sign in the black drawing (złoty pieces carry no sign). */
  currencySymbolFontSize: 3.4,
  /** A coin's value moves up by this much to make room for the sign under it. */
  coinValueLift: 1.2,
  fontWeight: 700,
  /** Font size of the instruction when no character stands in the band (one line). */
  plainInstructionSize: 7,
  /** The instruction, one entry per line of the speech bubble. */
  instructionLines: INSTRUCTION_LINES,
  /** The instruction as one sentence, as the character says it in the speech bubble. */
  instructionText: INSTRUCTION_LINES.join(" "),
  /**
   * What the speaker of the game view reads (GitHub 683): on screen the child puts a sign from the palette, and the
   * signs are named in words, since a voice reads "<" badly.
   */
  screenInstruction: "Gdzie jest więcej pieniędzy? Wstaw znak: większe, mniejsze albo równe.",
} as const;

/** Most pieces one pile may have on each level; the generator keeps to it and the layout test draws it. */
export const MAX_PIECES = {
  latwy: 5,
  sredni: 8,
  trudny: 10,
} as const;

/**
 * Most notes one pile may hold: two rows of three, which with the coins of the fullest pile (six more) still fit
 * the pile frame. Coins are smaller, so the limit is on notes only.
 */
export const MAX_NOTES = 4;

/** Most notes of a pile when the currency has no coins (the dollar): three rows of three notes fill the pile frame. */
export const MAX_NOTES_WITHOUT_COINS = 9;
