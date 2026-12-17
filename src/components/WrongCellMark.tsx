import { cn } from "@/lib/utils";

/** How a wrong cell's symbol moves after a check; goes with the frame below. */
export const WRONG_SYMBOL_MOTION = "animate-[play-wiggle_0.45s_ease-in-out_2]";

/**
 * How the game view points at a wrong cell after a check (PRD US-43): a solid rounded frame in the theme's maroon
 * (`--destructive`), without the right answer. This is the one place the frame lives; `WrongRowMark` draws the same
 * frame around a row. Coordinates are board units (one cell is `side` wide). A cell wider than high (the "3 →" field
 * of a coding card) passes its `width`; `side` is then its height, which sizes the inset, corner and line.
 */
export function WrongCellMark({ x, y, side, width = side }: { x: number; y: number; side: number; width?: number }) {
  const inset = side * 0.09;
  return (
    <rect
      data-wrong-mark=""
      x={x + inset}
      y={y + inset}
      width={width - inset * 2}
      height={side - inset * 2}
      rx={side * 0.16}
      fill="none"
      stroke="var(--destructive)"
      strokeWidth={side * 0.07}
      pointerEvents="none"
      className={cn("animate-[play-fade-in_0.2s_ease-out] motion-reduce:animate-none")}
    />
  );
}
