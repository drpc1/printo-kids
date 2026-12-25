import { Volume2 } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/i18n/t";
import { cn } from "@/lib/utils";

/**
 * The speaker of the game view, next to the exit arrow (GitHub 683): one tap reads the card's instruction, a second one
 * while it is read stops it. It has no visible text (the view has none). It keeps Enter and Space to itself (they never
 * reach the game, as on the exit arrow), and a tap does not take the focus from the view, so Enter still checks the
 * board.
 */
export function PlaySpeakButton({ speaking, onToggle }: { speaking: boolean; onToggle: () => void }) {
  const language = useLanguage();
  return (
    <button
      type="button"
      data-speaker=""
      aria-label={t(language, "play.readInstruction")}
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
        "text-foreground focus-visible:ring-ring/50 flex size-11 items-center justify-center rounded-full outline-none [-webkit-tap-highlight-color:transparent] focus-visible:ring-[3px]",
        speaking && "bg-muted text-primary",
      )}
    >
      {/* A speaker with sound waves in the text colour and a thicker line, so a child spots it next to the paler arrow;
          while it reads, it stands on a round patch in the accent colour. */}
      <Volume2 aria-hidden strokeWidth={2.5} className={cn("size-8")} />
    </button>
  );
}
