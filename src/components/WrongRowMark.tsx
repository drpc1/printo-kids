import { cn } from "@/lib/utils";

/**
 * How the game view points at a wrong row of a card after a check (PRD US-44): a solid rounded outline around the whole
 * row in the theme's maroon (`--destructive`), without the right answer. This is the one place the frame lives, like
 * `WrongCellMark` for a cell. Coordinates are board units. The outline lies inside the given box (its outer edge is the
 * box edge), because the next row is drawn later in the SVG and its opaque background would cover any part of the
 * stroke that sticks out below.
 */
export function WrongRowMark({ x, y, width, height }: { x: number; y: number; width: number; height: number }) {
  const stroke = 1.4;
  return (
    <rect
      data-wrong-mark=""
      x={x + stroke / 2}
      y={y + stroke / 2}
      width={width - stroke}
      height={height - stroke}
      rx={5}
      fill="none"
      stroke="var(--destructive)"
      strokeWidth={stroke}
      pointerEvents="none"
      className={cn("animate-[play-fade-in_0.2s_ease-out] motion-reduce:animate-none")}
    />
  );
}
