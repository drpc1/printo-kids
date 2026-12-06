import { cn } from "@/lib/utils";

/** How a wrong cell's symbol moves after a check; goes with the frame below. */
export const WRONG_SYMBOL_MOTION = "animate-[play-wiggle_0.45s_ease-in-out_2]";

/**
 * How the game view points at a wrong cell after a check (PRD US-43): a solid rounded frame in the theme's maroon
 * (`--destructive`), without the right answer. This is the one place the frame lives; `WrongRowMark` draws the same
 * frame around a row. Coordinates are board units (one cell is `side` wide).
 */
export function WrongCellMark({ x, y, side }: { x: number; y: number; side: number }) {
  const inset = side * 0.09;
  return (
    <rect
      data-wrong-mark=""
      x={x + inset}
      y={y + inset}
      width={side - inset * 2}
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
