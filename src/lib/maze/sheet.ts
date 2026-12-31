// How the maze card is drawn, in page units (mm on an A4 sheet). The squares and the shapes both read these.
export const MAZE_SHEET = {
  /** A4 portrait. */
  pageWidth: 210,
  pageHeight: 297,
  /** Page margin. */
  inset: 10,
  /** The square of the character above the start. */
  markSize: 30,
  /** Font size of "Start" and "Meta". */
  labelSize: 7,
} as const;
