/**
 * The band at the top of a card where the chosen character stands and says the instruction in a speech bubble.
 * Page units are mm on an A4 sheet. The cards other than the maze share it, so the characters and the bubble look
 * the same everywhere. Without a character a card keeps its plain instruction line and has no band.
 */
export const SPEECH_BAND = {
  /** Side of the square the character is drawn in; it is also the height of the band. */
  characterSize: 26,
  /** Gap between the drawn part of the character and the bubble; the tail crosses it. */
  tailLength: 4,
  /** Half of the tail's height where it meets the bubble. */
  tailHalfHeight: 3.5,
  /** The bubble is this much shorter than the band, split above and below. */
  bubbleInset: 2,
  bubbleRadius: 5,
  bubbleStroke: 0.6,
  /** Space between the bubble's edge and the text. */
  textPadding: 4,
  /** Font size of the text; a line that is too wide gets a smaller one (`bubbleLines`). */
  textSize: 6.2,
  /** A line that had to shrink keeps at least this much room to the text area, in mm: real fonts vary by system. */
  shrunkReserve: 3,
  /** Distance between two text lines as a multiple of the font size. */
  lineHeightRatio: 1.25,
  /**
   * The baseline sits this far below a line's middle, as a multiple of the font size: half the height of a capital, so
   * the room above and below the text looks equal. `dominant-baseline="middle"` centres the small letters instead.
   */
  baselineShift: 0.36,
  /** Average width of a letter as a multiple of the font size, used to check that a line fits the bubble. */
  letterWidthRatio: 0.52,
  /** Width of a digit, as in Arial: wider than the average letter, so a row of numbers needs more room. */
  digitWidthRatio: 0.556,
} as const;

export interface SpeechRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface SpeechBandInput {
  pageWidth: number;
  inset: number;
  /** Top of the band on the page; the card layout centers its block, so this is not always the inset. */
  top: number;
  /** The whole instruction; the layout cuts it into lines (`bubbleLines`). */
  text: string;
  /** Empty margin left and right of the drawing in the character file, as fractions of the file. */
  contentLeft: number;
  contentRight: number;
}

/** One line of the bubble: its text and font size in mm. */
export interface BubbleLine {
  text: string;
  size: number;
}

export interface SpeechBandLayout {
  height: number;
  /** The box of the character file. Its drawn part starts on the margin. */
  character: SpeechRect;
  bubble: SpeechRect & { radius: number };
  /** The tail points at the character: its tip, and where it meets the bubble's left edge. */
  tail: { tipX: number; tipY: number; baseX: number; baseTopY: number; baseBottomY: number };
  /** Every line centred on `x`, `y` its middle; `maxWidth` is the width a line may take. */
  text: { x: number; maxWidth: number; lines: (BubbleLine & { y: number })[] };
}

/** Splits an instruction into its sentences, only at ordinary spaces: a no-break space stays in its line. */
export function instructionLines(text: string): string[] {
  return text.split(/(?<=[.?!]) +/).filter((line) => line.length > 0);
}

/** The height the instruction takes: the band with a character, the plain line height without one. */
export function instructionBoxHeight(characterShown: boolean, plainHeight: number): number {
  return characterShown ? SPEECH_BAND.characterSize : plainHeight;
}

/** Rough width of a line of text, the same estimate the layout uses to check that it fits. */
export function estimatedTextWidth(line: string, size: number): number {
  return line.length * size * SPEECH_BAND.letterWidthRatio;
}

/** Whether a line fits `maxWidth` at `textSize`, with its digits counted at their own width. */
function fitsBubble(line: string, maxWidth: number): boolean {
  const digits = line.replace(/\D/g, "").length;
  const extra = digits * (SPEECH_BAND.digitWidthRatio - SPEECH_BAND.letterWidthRatio) * SPEECH_BAND.textSize;
  return estimatedTextWidth(line, SPEECH_BAND.textSize) + extra <= maxWidth;
}

/** The font size of a line: `textSize`, or when the line is too wide the largest 0.1 mm step that leaves the reserve. */
function bubbleLineSize(line: string, maxWidth: number): number {
  if (fitsBubble(line, maxWidth)) {
    return SPEECH_BAND.textSize;
  }
  return Math.floor(((maxWidth - SPEECH_BAND.shrunkReserve) / estimatedTextWidth(line, 1)) * 10 + 1e-9) / 10;
}

/**
 * Breaks one sentence in two where both parts fit. A break after a comma, colon or ellipsis reads best, but not inside
 * a row of numbers ("1, 2, 3…"); otherwise any space will do. Of those the most even pair wins. A sentence that no
 * break makes fit stays whole. A no-break space (French, before "?" and ":") is a part of its word.
 */
function breakSentence(sentence: string, maxWidth: number): string[] {
  const words = sentence.split(/ +/);
  const pairs = words.slice(1).map((next, index) => ({
    lines: [words.slice(0, index + 1).join(" "), words.slice(index + 1).join(" ")],
    afterClause: /[,;:…]$/.test(words[index]) && !/^\d/.test(next),
  }));
  const fitting = pairs.filter(({ lines }) => lines.every((line) => fitsBubble(line, maxWidth)));
  if (fitting.length === 0) {
    return [sentence];
  }
  const clauses = fitting.filter(({ afterClause }) => afterClause);
  const longer = (lines: readonly string[]): number => Math.max(...lines.map((line) => line.length));
  return (clauses.length > 0 ? clauses : fitting).reduce((best, pair) =>
    longer(pair.lines) < longer(best.lines) ? pair : best,
  ).lines;
}

/**
 * The lines of the bubble (decision 2026-12-24, S-72): one per sentence at `textSize`. A single sentence that is too
 * wide breaks into two lines. With more sentences a line that is too wide gets a smaller font instead, because a third
 * line would touch the frame of the bubble.
 */
export function bubbleLines(text: string, maxWidth: number): BubbleLine[] {
  const sentences = instructionLines(text);
  const [first] = sentences;
  const lines = sentences.length === 1 && !fitsBubble(first, maxWidth) ? breakSentence(first, maxWidth) : sentences;
  return lines.map((line) => ({ text: line, size: bubbleLineSize(line, maxWidth) }));
}

export function layoutSpeechBand(input: SpeechBandInput): SpeechBandLayout {
  const { pageWidth, inset, top, text, contentLeft, contentRight } = input;
  const size = SPEECH_BAND.characterSize;
  const drawnRight = inset + size * (1 - contentLeft - contentRight);
  const bubbleX = drawnRight + SPEECH_BAND.tailLength;
  const bubbleWidth = pageWidth - inset - bubbleX;
  const bubbleHeight = size - SPEECH_BAND.bubbleInset * 2;
  const centerY = top + size / 2;
  const maxWidth = bubbleWidth - SPEECH_BAND.textPadding * 2;
  const lines = bubbleLines(text, maxWidth);
  const pitch = SPEECH_BAND.textSize * SPEECH_BAND.lineHeightRatio;

  return {
    height: size,
    character: { x: inset - contentLeft * size, y: top, width: size, height: size },
    bubble: {
      x: bubbleX,
      y: top + SPEECH_BAND.bubbleInset,
      width: bubbleWidth,
      height: bubbleHeight,
      radius: SPEECH_BAND.bubbleRadius,
    },
    tail: {
      tipX: drawnRight,
      tipY: centerY + 1,
      baseX: bubbleX,
      baseTopY: centerY - SPEECH_BAND.tailHalfHeight,
      baseBottomY: centerY + SPEECH_BAND.tailHalfHeight,
    },
    text: {
      x: bubbleX + bubbleWidth / 2,
      maxWidth,
      lines: lines.map((line, index) => ({ ...line, y: centerY + (index - (lines.length - 1) / 2) * pitch })),
    },
  };
}

export interface FitCellSizeInput {
  /** The cell size without a character. It is never exceeded. */
  nominal: number;
  /** Cells the grid has down the page. */
  rows: number;
  /** Height of everything else in the block: the band, the gaps and the lists. */
  fixedHeight: number;
  /** Height inside the page margins. */
  innerHeight: number;
}

/** The largest cell size, in steps of 0.1 mm, at which the block still fits inside the margins. */
export function fitCellSize(input: FitCellSizeInput): number {
  const { nominal, rows, fixedHeight, innerHeight } = input;
  const room = (innerHeight - fixedHeight) / rows;
  const fitted = Math.floor(room * 10 + 1e-9) / 10;
  return Math.max(0, Math.min(nominal, fitted));
}
