import { cn } from "@/lib/utils";

/**
 * How the game view points at a wrong row of the "Kto ma więcej" card after a check (PRD US-44). The starting variant
 * is a dashed rounded outline around the whole row in the accent color, without the right answer. This is the one place
 * the variant lives, like `WrongCellMark` for sudoku. Coordinates are board units.
 */
export function WrongRowMark({ x, y, width, height }: { x: number; y: number; width: number; height: number }) {
  const stroke = 1.4;
  return (
    <rect
      data-wrong-mark=""
      x={x - stroke}
      y={y - stroke}
      width={width + stroke * 2}
      height={height + stroke * 2}
      rx={5}
      fill="none"
      stroke="var(--primary)"
      strokeWidth={stroke}
      strokeDasharray="4 3"
      strokeLinecap="round"
      pointerEvents="none"
      className={cn("animate-[play-fade-in_0.2s_ease-out] motion-reduce:animate-none")}
    />
  );
}
