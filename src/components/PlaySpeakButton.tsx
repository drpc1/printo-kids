import { Volume, Volume2 } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * The speaker of the game view, next to the exit arrow (GitHub 683): one tap reads the card's instruction, a second one
 * while it is read stops it. It has no visible text (the view has none). It keeps Enter and Space to itself (they never
 * reach the game, as on the exit arrow), and a tap does not take the focus from the view, so Enter still checks the
 * board.
 */
export function PlaySpeakButton({ speaking, onToggle }: { speaking: boolean; onToggle: () => void }) {
  const Icon = speaking ? Volume2 : Volume;
  return (
    <button
      type="button"
      aria-label="Przeczytaj polecenie"
      aria-pressed={speaking}
      onClick={onToggle}
      onPointerDown={(event) => {
        event.preventDefault();
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.stopPropagation();
        }
      }}
      className={cn(
        "text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 flex size-11 items-center justify-center rounded-full outline-none [-webkit-tap-highlight-color:transparent] focus-visible:ring-[3px]",
      )}
    >
      <Icon aria-hidden className={cn("size-8")} />
    </button>
  );
}
