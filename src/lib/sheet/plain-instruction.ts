import { instructionLines } from "./speech.ts";

/**
 * The instruction of a card without a character: plain text at the top of the sheet, with no band and no bubble.
 * Page units are mm on an A4 sheet. The order is that of the speech bubble (`bubbleLines`): it is one line when it fits
 * between the margins and one line per sentence when it does not, and a sentence still too wide gets a smaller font,
 * down to `minSize`. The card's layout gets the height it takes through `PlainInstructionLayout.height`
 * (the same number every card already passes on as `instructionBoxHeight`).
 */
export const PLAIN_INSTRUCTION = {
  /** Distance between two text lines as a multiple of the font size, the same as in the speech bubble. */
  lineHeightRatio: 1.25,
  /** How far below a line's centre its baseline lies, in font sizes; no `dominant-baseline` (GitHub 371). */
  baselineShift: 0.36,
  /**
   * Width of a letter as a multiple of the font size, used to decide whether a line fits. Set for the widest system font
   * we know, DejaVu Sans on Linux: with 0.58 every line that is too wide in it is split or made smaller (GitHub 701).
   * The width counts the letter spacing of the page, which the sheet inherits: 0.24 mm for every letter. The fonts of
   * Windows and Android come to at most 0.53. The speech bubble keeps the 0.52 of `estimatedTextWidth`, whose padding
   * takes the difference.
   */
  widthRatio: 0.58,
  /** The smallest font size of a line that had to shrink, the same as in the speech bubble. */
  minSize: 5.5,
} as const;

/** Rough width of a plain instruction line in mm. */
export function plainTextWidth(line: string, size: number): number {
  return line.length * size * PLAIN_INSTRUCTION.widthRatio;
}

export interface PlainInstructionInput {
  /** The whole instruction. It is cut into sentences only when it does not fit on one line. */
  text?: string;
  /** Lines that are already decided (the sudoku has two); they are used as they are. Wins over `text`. */
  lines?: readonly string[];
  size: number;
  pageWidth: number;
  inset: number;
  /** Space between two lines in mm; by default `size × (lineHeightRatio − 1)`. */
  lineGap?: number;
}

export interface PlainInstructionLayout {
  lines: string[];
  /** The font size of the card's instruction; a line that is too wide has a smaller one in `sizes`. */
  size: number;
  /** The font size of each line. */
  sizes: number[];
  /** The height the instruction takes: `size` for one line, so a card that fits keeps its layout. */
  height: number;
  /** Where each line's baseline lies, measured from the top of the instruction. */
  baselines: number[];
}

/** The font size a line is drawn in: `size`, or the largest 0.1 mm step that fits it into `width`. */
function plainLineSize(line: string, size: number, width: number): number {
  if (plainTextWidth(line, size) <= width) {
    return size;
  }
  return Math.floor((width / plainTextWidth(line, 1)) * 10 + 1e-9) / 10;
}

/** Breaks the instruction into the lines it is drawn in; throws when a line does not fit even at `minSize`. */
export function plainInstructionLines(input: PlainInstructionInput): string[] {
  const { text, lines, size, pageWidth, inset } = input;
  const width = pageWidth - 2 * inset;
  const fits = (line: string) => plainTextWidth(line, size) <= width;

  let result: string[];
  if (lines !== undefined) {
    result = [...lines];
  } else if (text !== undefined) {
    result = fits(text) ? [text] : instructionLines(text);
  } else {
    throw new Error("A plain instruction needs `text` or `lines`");
  }
  const tooWide = result.find((line) => plainLineSize(line, size, width) < Math.min(size, PLAIN_INSTRUCTION.minSize));
  if (tooWide !== undefined) {
    throw new Error(
      `The instruction line "${tooWide}" is wider than the ${width} mm between the margins at ${PLAIN_INSTRUCTION.minSize} mm`,
    );
  }
  return result;
}

export function layoutPlainInstruction(input: PlainInstructionInput): PlainInstructionLayout {
  const lines = plainInstructionLines(input);
  const { size, pageWidth, inset } = input;
  const sizes = lines.map((line) => plainLineSize(line, size, pageWidth - 2 * inset));
  const gap = input.lineGap ?? size * (PLAIN_INSTRUCTION.lineHeightRatio - 1);
  const pitch = size + gap;
  return {
    lines,
    size,
    sizes,
    height: lines.length * size + (lines.length - 1) * gap,
    baselines: sizes.map((own, index) => size / 2 + index * pitch + own * PLAIN_INSTRUCTION.baselineShift),
  };
}
