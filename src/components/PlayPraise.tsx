import type { CSSProperties } from "react";
import { sudokuShapePath } from "@/lib/sudoku/shapes";
import { cn } from "@/lib/utils";

/** Crayons the praise stars cycle through: the sudoku shape colors (`--symmetry-*`). */
const STAR_CRAYONS = ["red", "blue", "green", "orange", "purple", "yellow"];
const STAR_COUNT = 16;
const STAR_PATH = sudokuShapePath("star", 50, 50, 90);

/**
 * The praise on a solved card: the character jumps onto the board, hops and stays there; stars fly out from the
 * middle. With "Brak" only the stars. Nothing here catches taps. Reduced motion shows the character at rest and no stars.
 */
export function Praise({
  characterSrc,
  className,
}: {
  characterSrc: string | null;
  /** Another place than the whole board, for a board that is more than the picture. */
  className?: string;
}) {
  return (
    <div aria-hidden data-praise="" className={cn("pointer-events-none absolute inset-0", className)}>
      {characterSrc !== null ? (
        <img
          src={characterSrc}
          alt=""
          className={cn(
            "absolute top-1/2 left-1/2 size-[55cqmin] [transform-origin:50%_90%] -translate-x-1/2 -translate-y-1/2 object-contain drop-shadow-lg",
            "animate-[play-cheer_2.2s_ease-out_both] motion-reduce:animate-none",
          )}
        />
      ) : null}
      {Array.from({ length: STAR_COUNT }, (_, index) => {
        const angle = (2 * Math.PI * index) / STAR_COUNT + (index % 3) * 0.1;
        const reach = 30 + (index % 4) * 6;
        const style = {
          "--dx": `${Math.cos(angle) * reach}cqmin`,
          "--dy": `${Math.sin(angle) * reach}cqmin`,
          animationDelay: `${(index % 5) * 0.05}s`,
        } as CSSProperties;
        const crayon = STAR_CRAYONS[index % STAR_CRAYONS.length];
        return (
          <svg
            key={index}
            viewBox="0 0 100 100"
            style={style}
            className={cn(
              "absolute top-1/2 left-1/2 size-[9cqmin] -translate-x-1/2 -translate-y-1/2 opacity-0",
              "animate-[play-star_1.1s_ease-out_both] motion-reduce:hidden",
            )}
          >
            <path d={STAR_PATH} fill={`var(--symmetry-${crayon})`} />
          </svg>
        );
      })}
    </div>
  );
}
