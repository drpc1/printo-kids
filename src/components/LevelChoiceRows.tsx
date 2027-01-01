import { LevelRow, levelRowClass } from "@/components/LevelRow";
import { DIALOG_ROW_CLASS } from "@/components/dialog-row";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/i18n/t";
import { levelOptions } from "@/lib/level-text";
import { LEVELS, type LevelId } from "@/lib/maze/levels";
import { DEFAULT_MAZE_SHAPE_ID, effectiveMazeShape, type MazeShapeId } from "@/lib/maze/shapes";
import { cn } from "@/lib/utils";

/**
 * The maze's level rows: name, what changes and the typical age. Only the maze page lists these levels. The shape
 * matters for one row: only the squares have the start and the finish of the highest level in the corners.
 */
export function LevelChoiceRows({
  selected,
  shape,
  onSelect,
}: {
  selected: LevelId;
  /** The remembered shape; a row shows what the card of that level would be drawn in. */
  shape: MazeShapeId;
  onSelect: (id: LevelId) => void;
}) {
  const language = useLanguage();
  const options = levelOptions(language, LEVELS).map((option) =>
    option.id === "nastolatek" && effectiveMazeShape(option.id, shape) !== DEFAULT_MAZE_SHAPE_ID
      ? { ...option, description: t(language, "levels.labirynt.nastolatekShaped") }
      : option,
  );
  return (
    <div className={cn("flex flex-col gap-2")}>
      {options.map((option) => (
        <Button
          key={option.id}
          type="button"
          variant="ghost"
          aria-pressed={selected === option.id}
          className={cn(
            DIALOG_ROW_CLASS,
            "w-full",
            levelRowClass(option.description),
            selected === option.id && "bg-muted",
          )}
          onClick={() => {
            onSelect(option.id);
          }}
        >
          <LevelRow label={option.label} description={option.description} typicalAge={option.typicalAge} />
        </Button>
      ))}
    </div>
  );
}
