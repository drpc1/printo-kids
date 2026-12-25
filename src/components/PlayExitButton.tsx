import { ArrowLeft } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/i18n/t";
import { cn } from "@/lib/utils";

/**
 * The way out of the game view: a back arrow in the top-left corner (PRD US-43, decision 2026-11-30). One tap leaves;
 * the game view asks the parent first while a game is in progress. It keeps Enter and Space to itself, so the game's
 * keyboard (Enter checks the board) never fires from it.
 */
export function PlayExitButton({ onExit }: { onExit: () => void }) {
  const language = useLanguage();
  return (
    <button
      type="button"
      aria-label={t(language, "play.exit")}
      onClick={onExit}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.stopPropagation();
        }
      }}
      className={cn(
        "text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 flex size-11 items-center justify-center rounded-full outline-none [-webkit-tap-highlight-color:transparent] focus-visible:ring-[3px]",
      )}
    >
      <ArrowLeft aria-hidden className={cn("size-9")} />
    </button>
  );
}
