import { LevelChoice } from "@/components/LevelChoice";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/i18n/t";
import type { LevelId } from "@/lib/maze/levels";
import { effectiveMazeShape, mazeShapesOf, type MazeShapeId } from "@/lib/maze/shapes";

/**
 * The "Kształt: …" button of the maze page and the dialog listing the shapes of the level. The row marked as chosen is
 * the shape the card is drawn in, which for a remembered shape the level does not offer is the squares. A thin wrapper
 * over `LevelChoice`, like `ClockModeChoice`.
 */
export function MazeShapeChoice({
  levelId,
  shapeId,
  open,
  onOpenChange,
  onSelect,
}: {
  levelId: LevelId;
  /** The remembered shape, offered on this level or not. */
  shapeId: MazeShapeId;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (id: MazeShapeId) => void;
}) {
  const language = useLanguage();
  const options = mazeShapesOf(levelId).map((shape) => ({
    id: shape.id,
    label: t(language, shape.labelKey),
    description: t(language, shape.descriptionKey),
  }));
  const effective = effectiveMazeShape(levelId, shapeId);
  const selected = options.find((option) => option.id === effective) ?? options[0];
  return (
    <LevelChoice
      label={t(language, "bar.shape")}
      dialogTitle={t(language, "bar.chooseShape")}
      level={selected}
      levels={options}
      open={open}
      onOpenChange={onOpenChange}
      onSelect={onSelect}
    />
  );
}
