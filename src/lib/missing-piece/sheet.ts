/**
 * How "Brakujący element" is drawn, in page units (mm on an A4 sheet). The page component, the thumbnail script, the
 * preview script and the tests read these and nothing else. Values from the mockup the user printed and accepted
 * (context/changes/missing-piece/kartka.mts and makieta.mts).
 */
export const MISSING_PIECE_SHEET = {
  /** A4 portrait. */
  pageWidth: 210,
  pageHeight: 297,
  /** Page margin: nothing of the task leaves the area inside it. */
  inset: 10,
  /** Height of the band for the character and the speech bubble; equals the character size of the shared band. */
  bandHeight: 26,
  /** Space between the band (or the plain instruction) and the first puzzle. */
  bandGap: 8,
  /** Side of the picture; a field of its grid gives the size of the hole and of every piece. */
  pictureSize: 70,
  /** Space between the page margin and the picture, so that the frame stays inside the margin. */
  pictureInset: 1,
  /** Largest space between two pieces, where the child's circle goes; a low row makes it smaller. */
  pieceGap: 12,
  /** Frame of the picture and of a piece. */
  frameWidth: 0.5,
  /** The hole is white, with a dashed frame and a question mark: font size and baseline as a share of its side. */
  holeDash: "1.5 1.2",
  questionSize: 0.48,
  questionBaseline: 0.67,
  /** The light line between two puzzles. */
  dividerWidth: 0.25,
  dividerDash: "1.5 1.5",
} as const;
