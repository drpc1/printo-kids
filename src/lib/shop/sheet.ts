/**
 * How the "Sklepik" card is drawn, in page units (mm on an A4 sheet). Values from the mockup accepted on 2026-12-30
 * (context/changes/shop-card/makieta.mts), except the left column: on 2026-12-31 the picture got smaller and moved left
 * with the tag, so the dots stand 32.5 mm apart instead of 24. The trial print decides (phase 4). Horizontal positions
 * count from the left edge of the page.
 */
export const SHOP_SHEET = {
  /** The task, in the words of the PRD. */
  instructionKey: "sheet.sklepik.instruction",
  /** A4 portrait. */
  pageWidth: 210,
  pageHeight: 297,
  /** Page margin: nothing of the task leaves the area inside it. */
  inset: 10,
  /** Height of the band for the character and the speech bubble; equals the character size of the shared band. */
  bandHeight: 26,
  /** Space between the band (or the plain instruction) and the first row. */
  bandGap: 8,
  /** Font size of the plain instruction when no character stands in the band. */
  plainInstructionSize: 6.5,
  /** The picture of a good: centre, largest side, and the height a row keeps free around it. */
  pictureCx: 30,
  pictureMaxSize: 38,
  pictureRowSpace: 7,
  /** The price tag: a rectangle with a pointed left end, a hole and the price. */
  tagLeft: 50,
  tagRight: 82,
  tagPoint: 6,
  tagHeight: 16,
  tagCorner: 2,
  tagStroke: 0.6,
  tagHoleCx: 55.5,
  tagHoleRadius: 1.1,
  priceCx: 69.5,
  /** The baseline of the price, below the centre of the row. */
  priceBaseline: 3,
  priceFontSize: 8.5,
  /** The dot next to the tag, the dot next to the frame and the space between that dot and the frame. */
  dotLeftCx: 87,
  dotRadius: 1.8,
  frameDotGap: 4.5,
  /** The pile frame stands at the right margin. */
  frameWidth: 76,
  /** Space between two frames. */
  rowGap: 5,
} as const;
